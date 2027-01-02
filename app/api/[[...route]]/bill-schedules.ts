import { clerkMiddleware, getAuth } from "@hono/clerk-auth";
import { createId } from "@paralleldrive/cuid2";
import { and, asc, eq, inArray, isNull } from "drizzle-orm";
import { Hono, type Context, type MiddlewareHandler } from "hono";
import { z } from "zod";

import { accounts, billScheduleOccurrences, billSchedules, categories, transactions } from "@/db/schema";
import { db } from "@/db/drizzle";
import { apiValidator } from "@/lib/api-validation";
import { billExpenseAmount, dueBillDates, nextBillDate, type BillCadence } from "@/lib/bill-schedules";
import { validateTransactionReferences } from "@/lib/transaction-ownership";
import { safeApiErrorHandler } from "@/lib/api-response";

export type BillScheduleRecord = typeof billSchedules.$inferSelect;
export type BillOccurrenceRecord = typeof billScheduleOccurrences.$inferSelect;

export type BillScheduleValues = {
  payee: string;
  amount: number;
  accountId: string;
  categoryId: string | null;
  cadence: BillCadence;
  nextDueDate: Date;
};

export type BillOccurrenceEditValues = {
  payee: string;
  amount: number;
  accountId: string;
  categoryId: string | null;
  date: Date;
};

export type BillOccurrenceDraft = {
  id: string;
  scheduleId: string;
  occurrenceDate: Date;
  payee: string;
  amount: number;
  accountId: string;
  categoryId: string | null;
};

export type BillSchedulesRepository = {
  list: (userId: string) => Promise<BillScheduleRecord[]>;
  listPending: (userId: string) => Promise<BillOccurrenceDraft[]>;
  listDue: (userId: string) => Promise<BillScheduleRecord[]>;
  create: (userId: string, values: BillScheduleValues) => Promise<BillScheduleRecord>;
  update: (userId: string, id: string, values: BillScheduleValues) => Promise<BillScheduleRecord | undefined>;
  setPausedAt: (userId: string, id: string, pausedAt: Date | null) => Promise<BillScheduleRecord | undefined>;
  archive: (userId: string, id: string, deletedAt: Date) => Promise<{ id: string } | undefined>;
  insertOccurrenceIfMissing: (values: typeof billScheduleOccurrences.$inferInsert) => Promise<void>;
  advance: (userId: string, id: string, expected: Date, next: Date) => Promise<boolean>;
  findOccurrence: (userId: string, id: string) => Promise<BillOccurrenceRecord | undefined>;
  saveOccurrence: (userId: string, id: string, values: BillOccurrenceEditValues) => Promise<string | undefined>;
  skipOccurrence: (userId: string, id: string) => Promise<boolean>;
  ownedAccountIds: (userId: string, ids: string[]) => Promise<string[]>;
  ownedCategoryIds: (userId: string, ids: string[]) => Promise<string[]>;
};

export type BillSchedulesDependencies = {
  authMiddleware: MiddlewareHandler;
  getUserId: (context: Context) => string | null | undefined;
  repository: BillSchedulesRepository;
  now?: () => Date;
};

const idParamSchema = z.object({ id: z.string().trim().min(1) });
const referenceId = z.string().trim().min(1);
const requiredBillPayee = z.string().trim().min(1).max(120);
const scheduleValuesSchema = z.object({
  payee: requiredBillPayee,
  amount: z.number().int().positive(),
  accountId: referenceId,
  categoryId: referenceId.nullable(),
  cadence: z.enum(["weekly", "biweekly", "monthly", "yearly"]),
  nextDueDate: z.coerce.date(),
});
const occurrenceEditSchema = z.object({
  payee: requiredBillPayee,
  amount: z.number().int().positive(),
  accountId: referenceId,
  categoryId: referenceId.nullable(),
  date: z.coerce.date(),
});

function ownershipError(resource: "account" | "category") {
  return { error: `${resource === "account" ? "Account" : "Category"} not found` };
}

async function validateReferences(
  userId: string,
  values: { accountId: string; categoryId: string | null },
  repository: BillSchedulesRepository
) {
  const result = await validateTransactionReferences(
    {
      userId,
      accountIds: [values.accountId],
      categoryIds: [values.categoryId],
    },
    repository
  );
  return result.ok ? null : result.resource;
}

async function catchUpSchedules(
  userId: string,
  repository: BillSchedulesRepository,
  today: Date
) {
  const schedules = await repository.listDue(userId);
  for (const schedule of schedules) {
    const dueDates = dueBillDates(
      schedule.nextDueDate,
      schedule.cadence as BillCadence,
      today,
      schedule.anchorMonth,
      schedule.anchorDay
    );
    if (dueDates.length === 0) continue;

    for (const occurrenceDate of dueDates) {
      await repository.insertOccurrenceIfMissing({
        id: createId(),
        scheduleId: schedule.id,
        occurrenceDate,
        payee: schedule.payee,
        amount: schedule.amount,
        accountId: schedule.accountId,
        categoryId: schedule.categoryId,
        status: "pending",
      });
    }

    const lastDueDate = dueDates[dueDates.length - 1];
    const nextDate = nextBillDate(
      lastDueDate,
      schedule.cadence as BillCadence,
      schedule.anchorMonth,
      schedule.anchorDay
    );
    await repository.advance(userId, schedule.id, schedule.nextDueDate, nextDate);
  }
}

export function createBillSchedulesApp(dependencies: BillSchedulesDependencies) {
  const app = new Hono();
  const now = dependencies.now ?? (() => new Date());
  app.onError(safeApiErrorHandler);
  app.use("*", dependencies.authMiddleware);

  return app
    .get("/", async (context) => {
      const userId = dependencies.getUserId(context);
      if (!userId) return context.json({ error: "Unauthorized" }, 401);

      await catchUpSchedules(userId, dependencies.repository, now());
      const [schedules, drafts] = await Promise.all([
        dependencies.repository.list(userId),
        dependencies.repository.listPending(userId),
      ]);
      return context.json({ data: { schedules, drafts } });
    })
    .post("/", apiValidator("json", scheduleValuesSchema), async (context) => {
      const userId = dependencies.getUserId(context);
      if (!userId) return context.json({ error: "Unauthorized" }, 401);
      const values = context.req.valid("json");
      const invalidReference = await validateReferences(userId, values, dependencies.repository);
      if (invalidReference) return context.json(ownershipError(invalidReference), 403);

      const data = await dependencies.repository.create(userId, values);
      return context.json({ data });
    })
    .patch(
      "/:id",
      apiValidator("param", idParamSchema),
      apiValidator("json", scheduleValuesSchema),
      async (context) => {
        const userId = dependencies.getUserId(context);
        if (!userId) return context.json({ error: "Unauthorized" }, 401);
        const { id } = context.req.valid("param");
        const values = context.req.valid("json");
        const invalidReference = await validateReferences(userId, values, dependencies.repository);
        if (invalidReference) return context.json(ownershipError(invalidReference), 403);

        const data = await dependencies.repository.update(userId, id, values);
        if (!data) return context.json({ error: "Not found" }, 404);
        return context.json({ data });
      }
    )
    .post("/:id/pause", apiValidator("param", idParamSchema), async (context) => {
      const userId = dependencies.getUserId(context);
      if (!userId) return context.json({ error: "Unauthorized" }, 401);
      const { id } = context.req.valid("param");
      const data = await dependencies.repository.setPausedAt(userId, id, now());
      if (!data) return context.json({ error: "Not found" }, 404);
      return context.json({ data });
    })
    .post("/:id/resume", apiValidator("param", idParamSchema), async (context) => {
      const userId = dependencies.getUserId(context);
      if (!userId) return context.json({ error: "Unauthorized" }, 401);
      const { id } = context.req.valid("param");
      const data = await dependencies.repository.setPausedAt(userId, id, null);
      if (!data) return context.json({ error: "Not found" }, 404);
      return context.json({ data });
    })
    .delete("/:id", apiValidator("param", idParamSchema), async (context) => {
      const userId = dependencies.getUserId(context);
      if (!userId) return context.json({ error: "Unauthorized" }, 401);
      const { id } = context.req.valid("param");
      const data = await dependencies.repository.archive(userId, id, now());
      if (!data) return context.json({ error: "Not found" }, 404);
      return context.json({ data });
    })
    .post(
      "/occurrences/:id/save",
      apiValidator("param", idParamSchema),
      apiValidator("json", occurrenceEditSchema),
      async (context) => {
        const userId = dependencies.getUserId(context);
        if (!userId) return context.json({ error: "Unauthorized" }, 401);
        const { id } = context.req.valid("param");
        const values = context.req.valid("json");
        const invalidReference = await validateReferences(userId, values, dependencies.repository);
        if (invalidReference) return context.json(ownershipError(invalidReference), 403);

        const transactionId = await dependencies.repository.saveOccurrence(userId, id, values);
        if (!transactionId) return context.json({ error: "Pending draft not found" }, 404);
        return context.json({ data: { transactionId } });
      }
    )
    .post(
      "/occurrences/:id/skip",
      apiValidator("param", idParamSchema),
      async (context) => {
        const userId = dependencies.getUserId(context);
        if (!userId) return context.json({ error: "Unauthorized" }, 401);
        const { id } = context.req.valid("param");
        const skipped = await dependencies.repository.skipOccurrence(userId, id);
        if (!skipped) return context.json({ error: "Pending draft not found" }, 404);
        return context.json({ data: { id, status: "skipped" } });
      }
    );
}

const drizzleBillSchedulesRepository: BillSchedulesRepository = {
  async list(userId) {
    return db
      .select()
      .from(billSchedules)
      .where(and(eq(billSchedules.userId, userId), isNull(billSchedules.deletedAt)))
      .orderBy(asc(billSchedules.nextDueDate));
  },
  async listPending(userId) {
    return db
      .select({
        id: billScheduleOccurrences.id,
        scheduleId: billScheduleOccurrences.scheduleId,
        occurrenceDate: billScheduleOccurrences.occurrenceDate,
        payee: billScheduleOccurrences.payee,
        amount: billScheduleOccurrences.amount,
        accountId: billScheduleOccurrences.accountId,
        categoryId: billScheduleOccurrences.categoryId,
      })
      .from(billScheduleOccurrences)
      .innerJoin(billSchedules, eq(billScheduleOccurrences.scheduleId, billSchedules.id))
      .where(
        and(
          eq(billSchedules.userId, userId),
          eq(billScheduleOccurrences.status, "pending")
        )
      )
      .orderBy(asc(billScheduleOccurrences.occurrenceDate));
  },
  async listDue(userId) {
    return db
      .select()
      .from(billSchedules)
      .where(
        and(
          eq(billSchedules.userId, userId),
          isNull(billSchedules.deletedAt),
          isNull(billSchedules.pausedAt)
        )
      );
  },
  async create(userId, values) {
    const [data] = await db
      .insert(billSchedules)
      .values({
        id: createId(),
        userId,
        ...values,
        anchorMonth: values.nextDueDate.getMonth() + 1,
        anchorDay: values.nextDueDate.getDate(),
      })
      .returning();
    return data;
  },
  async update(userId, id, values) {
    const [data] = await db
      .update(billSchedules)
      .set({
        ...values,
        anchorMonth: values.nextDueDate.getMonth() + 1,
        anchorDay: values.nextDueDate.getDate(),
      })
      .where(and(eq(billSchedules.userId, userId), eq(billSchedules.id, id), isNull(billSchedules.deletedAt)))
      .returning();
    return data;
  },
  async setPausedAt(userId, id, pausedAt) {
    const [data] = await db
      .update(billSchedules)
      .set({ pausedAt })
      .where(and(eq(billSchedules.userId, userId), eq(billSchedules.id, id), isNull(billSchedules.deletedAt)))
      .returning();
    return data;
  },
  async archive(userId, id, deletedAt) {
    const [data] = await db
      .update(billSchedules)
      .set({ deletedAt })
      .where(and(eq(billSchedules.userId, userId), eq(billSchedules.id, id), isNull(billSchedules.deletedAt)))
      .returning({ id: billSchedules.id });
    return data;
  },
  async insertOccurrenceIfMissing(values) {
    await db.insert(billScheduleOccurrences).values(values).onConflictDoNothing();
  },
  async advance(userId, id, expected, next) {
    const [data] = await db
      .update(billSchedules)
      .set({ nextDueDate: next })
      .where(
        and(
          eq(billSchedules.userId, userId),
          eq(billSchedules.id, id),
          eq(billSchedules.nextDueDate, expected),
          isNull(billSchedules.deletedAt),
          isNull(billSchedules.pausedAt)
        )
      )
      .returning({ id: billSchedules.id });
    return Boolean(data);
  },
  async findOccurrence(userId, id) {
    const [data] = await db
      .select({ occurrence: billScheduleOccurrences })
      .from(billScheduleOccurrences)
      .innerJoin(billSchedules, eq(billScheduleOccurrences.scheduleId, billSchedules.id))
      .where(
        and(
          eq(billScheduleOccurrences.id, id),
          eq(billSchedules.userId, userId)
        )
      );
    return data?.occurrence;
  },
  async saveOccurrence(userId, id, values) {
    const occurrence = await this.findOccurrence(userId, id);
    if (!occurrence) return undefined;
    if (occurrence.status === "skipped") return undefined;
    if (occurrence.status === "saved") return occurrence.transactionId ?? undefined;
    const transactionId = `bill_${occurrence.id}`;
    await db
      .insert(transactions)
      .values({
        id: transactionId,
        amount: billExpenseAmount(values.amount),
        date: values.date,
        payee: values.payee,
        notes: null,
        accountId: values.accountId,
        categoryId: values.categoryId,
      })
      .onConflictDoNothing();
    const [updated] = await db
      .update(billScheduleOccurrences)
      .set({ status: "saved", transactionId })
      .where(
        and(
          eq(billScheduleOccurrences.id, id),
          eq(billScheduleOccurrences.status, "pending")
        )
      )
      .returning({ id: billScheduleOccurrences.id });
    if (!updated) {
      const latest = await this.findOccurrence(userId, id);
      return latest?.status === "saved" ? latest.transactionId ?? undefined : undefined;
    }
    return transactionId;
  },
  async skipOccurrence(userId, id) {
    const occurrence = await this.findOccurrence(userId, id);
    if (!occurrence || occurrence.status !== "pending") return false;
    const [data] = await db
      .update(billScheduleOccurrences)
      .set({ status: "skipped" })
      .where(and(eq(billScheduleOccurrences.id, id), eq(billScheduleOccurrences.status, "pending")))
      .returning({ id: billScheduleOccurrences.id });
    return Boolean(data);
  },
  async ownedAccountIds(userId, ids) {
    if (ids.length === 0) return [];
    const rows = await db
      .select({ id: accounts.id })
      .from(accounts)
      .where(and(eq(accounts.userId, userId), inArray(accounts.id, ids)));
    return rows.map(({ id }) => id);
  },
  async ownedCategoryIds(userId, ids) {
    if (ids.length === 0) return [];
    const rows = await db
      .select({ id: categories.id })
      .from(categories)
      .where(and(eq(categories.userId, userId), inArray(categories.id, ids)));
    return rows.map(({ id }) => id);
  },
};

const productionDependencies: BillSchedulesDependencies = {
  authMiddleware: clerkMiddleware(),
  getUserId: (context) => getAuth(context)?.userId,
  repository: drizzleBillSchedulesRepository,
};

export default createBillSchedulesApp(productionDependencies);
