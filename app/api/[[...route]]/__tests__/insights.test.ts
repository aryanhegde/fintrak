import type { MiddlewareHandler } from "hono";
import { describe, expect, it, vi } from "vitest";

import app from "@/app/api/[[...route]]/insights";

const database = vi.hoisted(() => ({ select: vi.fn() }));

vi.mock("@/db/drizzle", () => ({ db: database }));
vi.mock("@hono/clerk-auth", () => ({
  clerkMiddleware: () => ((async (_c, next) => next()) satisfies MiddlewareHandler),
  getAuth: () => ({ userId: "user-a" }),
}));

describe("insights database scheduling", () => {
  it("starts all four independent reads before waiting for any result", async () => {
    const reads: { kind: string; resolve: (rows: unknown[]) => void }[] = [];
    database.select.mockImplementation((selection) => {
      const kind = "payee" in selection ? "recurring" : "name" in selection ? "categories" : "totals";
      const query = {
        from: () => query,
        innerJoin: () => query,
        leftJoin: () => query,
        where: () => query,
        groupBy: () => query,
        orderBy: () => query,
        then: (resolve: (rows: unknown[]) => unknown) =>
          new Promise<unknown[]>((complete) => {
            reads.push({ kind, resolve: complete });
          }).then(resolve),
      };
      return query;
    });

    const responsePromise = app.request("/?from=2026-08-01&to=2026-08-31");
    await new Promise((resolve) => setImmediate(resolve));

    expect(reads.map((read) => read.kind)).toEqual([
      "totals", "totals", "categories", "recurring",
    ]);

    reads[0].resolve([{ income: 10000, expenses: -3000, remaining: 7000 }]);
    reads[1].resolve([{ income: 8000, expenses: -2000, remaining: 6000 }]);
    reads[2].resolve([{ name: "Food", value: 3000 }]);
    reads[3].resolve([]);

    const response = await responsePromise;
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ data: {
      healthScore: 70,
      insights: [
        "Income is up 25% vs last period",
        "Spending is up 50% vs last period",
        "Food makes up 100% of your spending",
      ],
      recurring: [],
      topCategories: [{ name: "Food", value: 3000 }],
    } });
    expect(response.headers.get("server-timing")).toMatch(/^insights-db;dur=/);
  });
});
