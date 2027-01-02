import { relations } from "drizzle-orm";
import {
  index,
  integer,
  pgTable,
  jsonb,
  type AnyPgColumn,
  check,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { sql } from "drizzle-orm";
import { z } from "zod";

import {
  accountNameSchema,
  categoryNameSchema,
  notesSchema,
  payeeSchema,
} from "@/lib/validation";

export const accounts = pgTable(
  "accounts",
  {
    id: text("id").primaryKey(),
    plaidId: text("plaid_id"),
    name: text("name").notNull(),
    userId: text("user_id").notNull(),
  },
  (table) => ({
    userIdIdx: index("accounts_user_id_idx").on(table.userId),
  })
);

export const accountsRelations = relations(accounts, ({ many }) => ({
  transactions: many(transactions),
}));

export const insertAccountSchema = createInsertSchema(accounts, {
  name: accountNameSchema,
});

export const categories = pgTable(
  "categories",
  {
    id: text("id").primaryKey(),
    plaidId: text("plaid_id"),
    name: text("name").notNull(),
    userId: text("user_id").notNull(),
    parentId: text("parent_id").references((): AnyPgColumn => categories.id, {
      onDelete: "set null",
    }),
  },
  (table) => ({
    userIdNameUnique: uniqueIndex("categories_user_id_name_unique").on(
      table.userId,
      table.name
    ),
  })
);

export const insertCategorySchema = createInsertSchema(categories, {
  name: categoryNameSchema,
});

export const transactions = pgTable(
  "transactions",
  {
    id: text("id").primaryKey(),
    amount: integer("amount").notNull(),
    payee: text("payee"),
    paymentMethod: text("payment_method").$type<"UPI" | "Cash">(),
    details:
      jsonb("details").$type<{ categoryId: string; amount: number | null }[]>(),
    notes: text("notes"),
    date: timestamp("date", { mode: "date" }).notNull(),
    accountId: text("account_id")
      .references(() => accounts.id, {
        onDelete: "cascade",
      })
      .notNull(),
    categoryId: text("category_id").references(() => categories.id, {
      onDelete: "set null",
    }),
  },
  (table) => ({
    accountIdDateIdx: index("transactions_account_id_date_idx").on(
      table.accountId,
      table.date
    ),
  })
);

export const billSchedules = pgTable(
  "bill_schedules",
  {
    id: text("id").primaryKey(),
    userId: text("user_id").notNull(),
    payee: text("payee").notNull(),
    amount: integer("amount").notNull(),
    accountId: text("account_id")
      .references(() => accounts.id, { onDelete: "cascade" })
      .notNull(),
    categoryId: text("category_id").references(() => categories.id, {
      onDelete: "set null",
    }),
    cadence: text("cadence").notNull(),
    nextDueDate: timestamp("next_due_date", { mode: "date" }).notNull(),
    anchorMonth: integer("anchor_month").notNull(),
    anchorDay: integer("anchor_day").notNull(),
    pausedAt: timestamp("paused_at", { mode: "date" }),
    deletedAt: timestamp("deleted_at", { mode: "date" }),
  },
  (table) => ({
    userActiveIdx: index("bill_schedules_user_active_idx").on(
      table.userId,
      table.deletedAt,
      table.pausedAt,
      table.nextDueDate
    ),
    positiveAmount: check(
      "bill_schedules_amount_positive",
      sql`${table.amount} > 0`
    ),
    validAnchorMonth: check(
      "bill_schedules_anchor_month_valid",
      sql`${table.anchorMonth} BETWEEN 1 AND 12`
    ),
    validAnchorDay: check(
      "bill_schedules_anchor_day_valid",
      sql`${table.anchorDay} BETWEEN 1 AND 31`
    ),
    validCadence: check(
      "bill_schedules_cadence_valid",
      sql`${table.cadence} IN ('weekly', 'biweekly', 'monthly', 'yearly')`
    ),
  })
);

export const billScheduleOccurrences = pgTable(
  "bill_schedule_occurrences",
  {
    id: text("id").primaryKey(),
    scheduleId: text("schedule_id")
      .references(() => billSchedules.id, { onDelete: "cascade" })
      .notNull(),
    occurrenceDate: timestamp("occurrence_date", { mode: "date" }).notNull(),
    payee: text("payee").notNull(),
    amount: integer("amount").notNull(),
    accountId: text("account_id")
      .references(() => accounts.id, { onDelete: "cascade" })
      .notNull(),
    categoryId: text("category_id").references(() => categories.id, {
      onDelete: "set null",
    }),
    status: text("status").notNull().default("pending"),
    transactionId: text("transaction_id").references(() => transactions.id, {
      onDelete: "set null",
    }),
  },
  (table) => ({
    scheduleDateUnique: uniqueIndex(
      "bill_schedule_occurrences_unique_schedule_date"
    ).on(table.scheduleId, table.occurrenceDate),
    pendingIdx: index("bill_schedule_occurrences_status_idx").on(
      table.status,
      table.occurrenceDate
    ),
    positiveAmount: check(
      "bill_schedule_occurrences_amount_positive",
      sql`${table.amount} > 0`
    ),
    validStatus: check(
      "bill_schedule_occurrences_status_valid",
      sql`${table.status} IN ('pending', 'saved', 'skipped')`
    ),
  })
);

export const billSchedulesRelations = relations(
  billSchedules,
  ({ one, many }) => ({
    account: one(accounts, {
      fields: [billSchedules.accountId],
      references: [accounts.id],
    }),
    category: one(categories, {
      fields: [billSchedules.categoryId],
      references: [categories.id],
    }),
    occurrences: many(billScheduleOccurrences),
  })
);

export const billScheduleOccurrencesRelations = relations(
  billScheduleOccurrences,
  ({ one }) => ({
    schedule: one(billSchedules, {
      fields: [billScheduleOccurrences.scheduleId],
      references: [billSchedules.id],
    }),
    account: one(accounts, {
      fields: [billScheduleOccurrences.accountId],
      references: [accounts.id],
    }),
    category: one(categories, {
      fields: [billScheduleOccurrences.categoryId],
      references: [categories.id],
    }),
    transaction: one(transactions, {
      fields: [billScheduleOccurrences.transactionId],
      references: [transactions.id],
    }),
  })
);

export const insertBillScheduleSchema = createInsertSchema(billSchedules, {
  payee: z.string().trim().min(1).max(120),
  amount: z.number().int().positive(),
  cadence: z.enum(["weekly", "biweekly", "monthly", "yearly"]),
  nextDueDate: z.coerce.date(),
  anchorMonth: z.number().int().min(1).max(12),
  anchorDay: z.number().int().min(1).max(31),
});

export const insertBillScheduleOccurrenceSchema = createInsertSchema(
  billScheduleOccurrences,
  {
    occurrenceDate: z.coerce.date(),
    payee: z.string().trim().min(1).max(120),
    amount: z.number().int().positive(),
    status: z.enum(["pending", "saved", "skipped"]),
  }
);

export const transactionsRelations = relations(transactions, ({ one }) => ({
  transactions: one(accounts, {
    fields: [transactions.accountId],
    references: [accounts.id],
  }),
}));

export const insertTransactionSchema = createInsertSchema(transactions, {
  date: z.coerce.date(),
  payee: payeeSchema,
  notes: notesSchema,
  paymentMethod: z.enum(["UPI", "Cash"]).nullable().optional(),
  details: z
    .array(
      z.object({
        categoryId: z.string().min(1),
        amount: z.number().int().positive().nullable(),
      })
    )
    .max(100)
    .nullable()
    .optional(),
});
