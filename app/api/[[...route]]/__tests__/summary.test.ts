import type { MiddlewareHandler } from "hono";
import { PgDialect } from "drizzle-orm/pg-core";
import { beforeEach, describe, expect, it, vi } from "vitest";

import app from "@/app/api/[[...route]]/summary";

const database = vi.hoisted(() => ({ select: vi.fn() }));

vi.mock("@/db/drizzle", () => ({ db: database }));
vi.mock("@hono/clerk-auth", () => ({
  clerkMiddleware: () => ((async (_c, next) => next()) satisfies MiddlewareHandler),
  getAuth: () => ({ userId: "user-a" }),
}));

type Day = { date: Date; income: number; expenses: number };

function mockSummaryReads(days: Day[]) {
  const executed: string[] = [];

  database.select.mockImplementation((selection) => {
    const kind = "date" in selection ? "days" : "name" in selection ? "categories" : "totals";
    let currentPeriod = true;
    const query = {
      from: () => query,
      innerJoin: () => query,
      leftJoin: () => query,
      where: (condition: Parameters<PgDialect["sqlToQuery"]>[0]) => {
        const { params } = new PgDialect().sqlToQuery(condition);
        currentPeriod = params.includes(new Date(2026, 7, 1).toISOString());
        return query;
      },
      groupBy: () => query,
      orderBy: () => query,
      then: (resolve: (rows: unknown[]) => unknown) => {
        executed.push(`${currentPeriod ? "current" : "previous"}-${kind}`);
        const rows = kind === "days"
          ? currentPeriod ? days : [{date:new Date(2026,6,2),income:8000,expenses:2000}]
          : kind === "categories"
            ? [{ name: "Food", value: currentPeriod ? 3000 : 2000 }]
            : [{
                income: currentPeriod ? (days.length ? 10000 : 0) : 8000,
                expenses: currentPeriod ? (days.length ? -3000 : 0) : -2000,
                remaining: currentPeriod ? (days.length ? 7000 : 0) : 6000,
              }];
        return Promise.resolve(rows).then(resolve);
      },
    };
    return query;
  });

  return executed;
}

describe("summary API aggregate reuse", () => {
  beforeEach(() => vi.clearAllMocks());

  it("reuses the chart aggregates for current totals with four database reads", async () => {
    const executed = mockSummaryReads([
      { date: new Date(2026, 7, 2), income: 10000, expenses: 1000 },
      { date: new Date(2026, 7, 12), income: 0, expenses: 2000 },
    ]);

    const response = await app.request("/?from=2026-08-01&to=2026-08-31");

    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({
      data: {
        incomeAmount: 10000,
        expensesAmount: -3000,
        remainingAmount: 7000,
        incomeChange: 25,
        expensesChange: 50,
        remainingChange: (1000 / 6000) * 100,
      },
    });
    expect(executed).toHaveLength(4);
    expect(executed).not.toContain("current-totals");
    expect(response.headers.get("server-timing")).toMatch(/^summary-db;dur=/);
  });

  it("returns zero current totals when the current period has no transactions", async () => {
    mockSummaryReads([]);

    const response = await app.request("/?from=2026-08-01&to=2026-08-31");

    expect(await response.json()).toMatchObject({
      data: {
        incomeAmount: 0,
        expensesAmount: 0,
        remainingAmount: 0,
        days: [],
      },
    });
  });
});
