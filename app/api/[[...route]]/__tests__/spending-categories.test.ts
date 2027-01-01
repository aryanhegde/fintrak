import type { MiddlewareHandler } from "hono";
import { beforeEach, describe, expect, it, vi } from "vitest";

import summary from "@/app/api/[[...route]]/summary";
import insights from "@/app/api/[[...route]]/insights";

const state = vi.hoisted(() => ({
  execute: vi.fn(),
  userId: "user-a" as string | null,
}));

vi.mock("@/db/drizzle", async () => {
  const { drizzle } = await import("drizzle-orm/pg-proxy");
  return { db: drizzle(state.execute) };
});
vi.mock("@hono/clerk-auth", () => ({
  clerkMiddleware: () => ((async (_c, next) => next()) satisfies MiddlewareHandler),
  getAuth: () => ({ userId: state.userId }),
}));

describe.each([
  ["summary", summary],
  ["insights", insights],
] as const)("%s category spending", (_name, app) => {
  beforeEach(() => {
    vi.clearAllMocks();
    state.userId = "user-a";
    state.execute.mockImplementation(async (query: string) => ({
      rows: query.includes('join "categories"')
        ? [["Uncategorized", 1200]]
        : query.includes("SUM(CASE") && !query.includes("group by")
          ? [[0, -1200, -1200]]
          : [],
    }));
  });

  it("keeps expenses with no category and labels their spending bucket", async () => {
    const response = await app.request("/?from=2026-08-01&to=2026-08-31&accountId=account-a");
    expect(response.status).toBe(200);

    const categoryReads = state.execute.mock.calls.filter(([query]) => query.includes('join "categories"'));
    expect(categoryReads.length).toBeGreaterThan(0);
    for (const [query, params] of categoryReads) {
      expect(query).toContain('left join "categories"');
      expect(query).toMatch(/coalesce\("categories"\."name", 'Uncategorized'\)/i);
      expect(query).toMatch(/group by coalesce\("categories"\."name", 'Uncategorized'\)/i);
      expect(query).toContain('"accounts"."user_id" =');
      expect(params).toContain("user-a");
      expect(params).toContain("account-a");
    }

    const { data } = await response.json();
    expect(data.allCategories ?? data.topCategories).toContainEqual({
      name: "Uncategorized", value: 1200,
    });
  });

  it("rejects unauthenticated requests before reading financial data", async () => {
    state.userId = null;
    const response = await app.request("/?from=2026-08-01&to=2026-08-31");

    expect(response.status).toBe(401);
    expect(state.execute).not.toHaveBeenCalled();
  });
});
