import { format, parseISO } from "date-fns";
import { localDays } from "@/lib/overview";
import { readSpending } from "@/lib/read-spending";
import { Hono } from "hono";
import { clerkMiddleware, getAuth } from "@hono/clerk-auth";
import { and, eq, gte, lte, sql } from "drizzle-orm";

import { db } from "@/db/drizzle";
import { accounts, transactions } from "@/db/schema";
import { calculatePercentageChange } from "@/lib/utils";
import { previousRange } from "@/lib/month";
import { runSummaryReads, topCategoryBuckets } from "@/lib/summary";
import { apiValidator, dateRangeQuerySchema } from "@/lib/api-validation";

const app = new Hono().get(
  "/",
  clerkMiddleware(),
  apiValidator("query", dateRangeQuerySchema),
  async (c) => {
    const auth = getAuth(c);
    const { accountId, startDate, endDate } = c.req.valid("query");

    if (!auth?.userId) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const userId = auth.userId;
    const query = c.req.valid("query");
    const from = query.from ?? format(startDate, "yyyy-MM-dd");
    const to = query.to ?? format(endDate, "yyyy-MM-dd");
    const prior = previousRange(parseISO(from), parseISO(to));
    const previous = dateRangeQuerySchema.parse({
      from: format(prior.start, "yyyy-MM-dd"),
      to: format(prior.end, "yyyy-MM-dd"),
      timeZone: query.timeZone,
    });

    async function fetchActiveDays(startDate: Date, endDate: Date) {
      return await db
        .select({
          date: transactions.date,
          income:
            sql`SUM(CASE WHEN ${transactions.amount} >= 0 THEN ${transactions.amount} ELSE 0 END)`.mapWith(
              Number
            ),
          expenses:
            sql`SUM(CASE WHEN ${transactions.amount} < 0 THEN ABS(${transactions.amount}) ELSE 0 END)`.mapWith(
              Number
            ),
        })
        .from(transactions)
        .innerJoin(accounts, eq(transactions.accountId, accounts.id))
        .where(
          and(
            accountId ? eq(transactions.accountId, accountId) : undefined,
            eq(accounts.userId, userId),
            gte(transactions.date, startDate),
            lte(transactions.date, endDate)
          )
        )
        .groupBy(transactions.date)
        .orderBy(transactions.date);
    }

    const databaseStartedAt = performance.now();
    const {
      previousTotals,
      currentCategories: report,
      previousCategories,
      activeDays,
    } = await runSummaryReads({
      previousTotals: () =>
        fetchActiveDays(previous.startDate, previous.endDate),
      currentCategories: () =>
        readSpending(userId, startDate, endDate, accountId),
      previousCategories: () =>
        readSpending(
          userId,
          previous.startDate,
          previous.endDate,
          accountId
        ).then((r) => r.allCategories),
      activeDays: () => fetchActiveDays(startDate, endDate),
    });
    c.header(
      "Server-Timing",
      `summary-db;dur=${(performance.now() - databaseStartedAt).toFixed(1)}`
    );

    const totalsFor = (rows: typeof activeDays) =>
      rows.reduce(
        (totals, day) => ({
          income: totals.income + day.income,
          expenses: totals.expenses - day.expenses,
          remaining: totals.remaining + day.income - day.expenses,
        }),
        { income: 0, expenses: 0, remaining: 0 }
      );
    const currentPeriod = totalsFor(activeDays);
    const lastPeriod = totalsFor(previousTotals);

    const incomeChange = calculatePercentageChange(
      currentPeriod.income,
      lastPeriod.income
    );
    const expensesChange = calculatePercentageChange(
      currentPeriod.expenses,
      lastPeriod.expenses
    );
    const remainingChange = calculatePercentageChange(
      currentPeriod.remaining,
      lastPeriod.remaining
    );

    const finalCategories = topCategoryBuckets(report.allCategories);
    const days = localDays(activeDays, from, to, query.timeZone);
    const previousDays = localDays(
      previousTotals,
      previous.from!,
      previous.to!,
      query.timeZone
    );

    return c.json({
      data: {
        remainingAmount: currentPeriod.remaining,
        remainingChange,
        incomeAmount: currentPeriod.income,
        incomeChange,
        expensesAmount: currentPeriod.expenses,
        expensesChange,
        categories: finalCategories,
        ...report,
        previousCategories,
        days,
        previousDays,
      },
    });
  }
);

export default app;
