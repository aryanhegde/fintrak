import { and, eq, gte, lt, lte, or, sql } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { accounts, categories, transactions as t } from "@/db/schema";
import { db } from "@/db/drizzle";
import { spendingReport, type Category } from "./spending";

export async function readSpending(
  userId: string,
  start: Date,
  end: Date,
  accountId?: string
) {
  const parent = alias(categories, "parent");
  const name = sql<string>`coalesce(${categories.name}, 'Uncategorized')`;
  const rows = await db
    .select({
      name,
      value: sql<number>`abs(${t.amount})`.mapWith(Number),
      id: t.id,
      categoryId: categories.id,
      parentId: parent.id,
      parentName: parent.name,
      details: t.details,
      paymentMethod: t.paymentMethod,
      merchant: t.payee,
    })
    .from(t)
    .innerJoin(accounts, eq(t.accountId, accounts.id))
    .leftJoin(
      categories,
      and(
        eq(categories.userId, userId),
        or(
          eq(t.categoryId, categories.id),
          sql`${t.details} @> jsonb_build_array(jsonb_build_object('categoryId',${categories.id}))`
        )
      )
    )
    .leftJoin(
      parent,
      and(eq(parent.id, categories.parentId), eq(parent.userId, userId))
    )
    .where(
      and(
        eq(accounts.userId, userId),
        accountId ? eq(t.accountId, accountId) : undefined,
        gte(t.date, start),
        lte(t.date, end),
        lt(t.amount, 0)
      )
    )
    .groupBy(name, t.id, categories.id, parent.id);
  // Each tag supplies a label, but its purchase contributes only once.
  const labels: Category[] = [];
  const seen = new Set<string>();
  const expenses = [];
  for (const row of rows) {
    if (row.parentId && row.parentName)
      labels.push({ id: row.parentId, name: row.parentName });
    const categoryId =
      row.categoryId ?? (row.name === "Uncategorized" ? null : row.name);
    if (categoryId)
      labels.push({ id: categoryId, name: row.name, parentId: row.parentId });
    if (row.details?.length && seen.has(row.id)) continue;
    seen.add(row.id);
    expenses.push({
      amount: -row.value,
      categoryId: row.details?.length ? null : categoryId,
      details: row.details,
      paymentMethod: row.paymentMethod,
      payee: row.merchant,
    });
  }
  return spendingReport(expenses, labels);
}
