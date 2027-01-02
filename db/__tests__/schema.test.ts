import { describe, expect, it, vi } from "vitest";
import { getTableConfig } from "drizzle-orm/pg-core";
import {
  accounts,
  billScheduleOccurrences,
  billSchedules,
  insertBillScheduleSchema,
  insertAccountSchema,
  insertCategorySchema,
  insertTransactionSchema,
  transactions,
} from "@/db/schema";

vi.mock("@hono/zod-validator", () => {
  throw new Error("db/schema.ts must not load the Hono validation adapter");
});

describe("insertTransactionSchema", () => {
  const base = {
    id: "txn_1",
    amount: -10000,
    date: new Date("2026-08-10"),
    accountId: "acc_1",
  };

  it("accepts a transaction without payee", () => {
    const result = insertTransactionSchema.safeParse(base);
    expect(result.success).toBe(true);
  });

  it("accepts an explicit null payee", () => {
    const result = insertTransactionSchema.safeParse({ ...base, payee: null });
    expect(result.success).toBe(true);
  });

  it("still accepts a payee string", () => {
    const result = insertTransactionSchema.safeParse({ ...base, payee: "Tea stall" });
    expect(result.success).toBe(true);
  });

  it("coerces ISO string dates", () => {
    const result = insertTransactionSchema.safeParse({
      ...base,
      date: "2026-08-10T00:00:00.000Z",
    });
    expect(result.success).toBe(true);
  });

  it("rejects an overlong payee", () => {
    const result = insertTransactionSchema.safeParse({
      ...base,
      payee: "x".repeat(121),
    });
    expect(result.success).toBe(false);
  });

  it("rejects overlong notes", () => {
    const result = insertTransactionSchema.safeParse({
      ...base,
      notes: "x".repeat(501),
    });
    expect(result.success).toBe(false);
  });
});

describe("account and category insert schemas", () => {
  it.each([
    ["account", insertAccountSchema, { id: "acc_1", userId: "user_1" }],
    ["category", insertCategorySchema, { id: "cat_1", userId: "user_1" }],
  ])("rejects blank and overlong %s names", (_label, schema, base) => {
    expect(schema.safeParse({ ...base, name: " " }).success).toBe(false);
    expect(schema.safeParse({ ...base, name: "x".repeat(81) }).success).toBe(
      false
    );
  });
});

describe("query indexes", () => {
  const indexMetadata = (
    table: Parameters<typeof getTableConfig>[0]
  ) =>
    getTableConfig(table).indexes.map(({ config }) => ({
      name: config.name,
      columns: config.columns.map((column) =>
        "name" in column ? column.name : undefined
      ),
    }));

  it("indexes accounts by user ID", () => {
    expect(indexMetadata(accounts)).toContainEqual({
      name: "accounts_user_id_idx",
      columns: ["user_id"],
    });
  });

  it("indexes transactions by account ID and date", () => {
    expect(indexMetadata(transactions)).toContainEqual({
      name: "transactions_account_id_date_idx",
      columns: ["account_id", "date"],
    });
  });

  it("indexes schedules for user lookup and occurrences for idempotent catch-up", () => {
    expect(indexMetadata(billSchedules)).toContainEqual({
      name: "bill_schedules_user_active_idx",
      columns: ["user_id", "deleted_at", "paused_at", "next_due_date"],
    });
    expect(indexMetadata(billScheduleOccurrences)).toContainEqual({
      name: "bill_schedule_occurrences_unique_schedule_date",
      columns: ["schedule_id", "occurrence_date"],
    });
  });
});

describe("bill schedule schema", () => {
  it("accepts a positive bill with a supported cadence", () => {
    expect(
      insertBillScheduleSchema.safeParse({
        id: "bill_1",
        userId: "user_1",
        payee: "Power",
        amount: 120000,
        accountId: "acc_1",
        categoryId: null,
        cadence: "monthly",
        nextDueDate: new Date("2027-01-31"),
        anchorMonth: 1,
        anchorDay: 31,
      }).success
    ).toBe(true);
  });

  it("rejects non-positive amounts and unsupported cadences", () => {
    const base = {
      id: "bill_1",
      userId: "user_1",
      payee: "Power",
      amount: 120000,
      accountId: "acc_1",
      cadence: "monthly",
      nextDueDate: new Date("2027-01-31"),
      anchorMonth: 1,
      anchorDay: 31,
    };

    expect(insertBillScheduleSchema.safeParse({ ...base, amount: 0 }).success).toBe(false);
    expect(insertBillScheduleSchema.safeParse({ ...base, cadence: "daily" }).success).toBe(false);
  });

  it("cascades schedules with account deletion and nulls deleted categories", () => {
    const foreignKeys = getTableConfig(billSchedules).foreignKeys.map((key) => ({
      onDelete: key.onDelete,
      columns: key.reference().columns.map((column) => column.name),
    }));
    expect(foreignKeys).toContainEqual({ onDelete: "cascade", columns: ["account_id"] });
    expect(foreignKeys).toContainEqual({ onDelete: "set null", columns: ["category_id"] });
  });
});
