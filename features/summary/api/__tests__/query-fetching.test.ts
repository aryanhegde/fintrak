import { QueryClient, useQuery, type FetchQueryOptions } from "@tanstack/react-query";
import { hc } from "hono/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { AppType } from "@/app/api/[[...route]]/route";
import { getUserSummary } from "@/features/summary/api/use-get-summary";
import { useGetInsights } from "@/features/summary/api/use-get-insights";
import { getUserTransactions } from "@/features/transactions/api/use-get-transactions";
import { dateRangeQuerySchema } from "@/lib/api-validation";

const state = vi.hoisted(() => ({
  params: new URLSearchParams(),
  summary: vi.fn(),
  insights: vi.fn(),
  transactions: vi.fn(),
}));

vi.mock("@tanstack/react-query", async (importOriginal) => ({
  ...await importOriginal<typeof import("@tanstack/react-query")>(),
  useQuery: vi.fn(() => ({ data: undefined })),
}));
vi.mock("next/navigation", () => ({ useSearchParams: () => state.params }));
vi.mock("@/lib/hono", () => ({
  client: { api: {
    summary: { $get: state.summary },
    insights: { $get: state.insights },
    transactions: { $get: state.transactions },
  } },
}));

function queryOptions(hook: () => unknown) {
  hook();
  return vi.mocked(useQuery).mock.lastCall![0] as FetchQueryOptions;
}

const api = hc<AppType>("http://localhost").api;

function requestUrl(
  name: "summary" | "insights" | "transactions",
  request: Parameters<typeof api.summary.$get>[0]
) {
  switch (name) {
    case "summary": return api.summary.$url(request);
    case "insights": return api.insights.$url(request);
    case "transactions": return api.transactions.$url(request);
  }
}

describe("financial query fetching", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 7, 12));
    state.params = new URLSearchParams();
    state.summary.mockResolvedValue({
      ok: true,
      json: async () => ({ data: {
        incomeAmount: 1000, expensesAmount: -500, remainingAmount: 500,
        categories: [], allCategories: [], previousCategories: [], days: [], previousDays: [],
      } }),
    });
    state.insights.mockResolvedValue({
      ok: true,
      json: async () => ({ data: { recurring: [], topCategories: [] } }),
    });
    state.transactions.mockResolvedValue({ ok: true, json: async () => ({ data: [] }) });
  });

  afterEach(() => vi.useRealTimers());

  it("reuses insights cached before the overview URL is canonicalized", async () => {
    const client = new QueryClient({ defaultOptions: { queries: { staleTime: 60_000 } } });
    const initial = queryOptions(useGetInsights);
    await client.fetchQuery(initial);

    state.params = new URLSearchParams("from=2026-08-01&to=2026-08-31");
    const canonical = queryOptions(useGetInsights);
    await client.fetchQuery(canonical);

    expect(initial.queryKey).toEqual(canonical.queryKey);
    expect(state.insights).toHaveBeenCalledTimes(1);
    expect(state.insights.mock.calls[0][0]).toEqual({
      query: {
        from: "2026-08-01",
        to: "2026-08-31",
        accountId: undefined,
        timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      },
    });
    client.clear();
  });

  it.each([
    ["summary", getUserSummary, state.summary],
    ["insights", useGetInsights, state.insights],
    ["transactions", getUserTransactions, state.transactions],
  ] as const)("passes %s cancellation to the HTTP request", async (_name, hook, fetch) => {
    const client = new QueryClient();
    await client.fetchQuery(queryOptions(hook));

    expect(fetch.mock.calls[0][1]).toEqual({
      init: { signal: expect.any(AbortSignal) },
    });
    client.clear();
  });

  it.each([
    ["summary", getUserSummary, state.summary],
    ["insights", useGetInsights, state.insights],
    ["transactions", getUserTransactions, state.transactions],
  ] as const)("sends a valid unfiltered %s request without an empty account ID", async (name, hook, fetch) => {
    const client = new QueryClient();
    await client.fetchQuery(queryOptions(hook));
    const url = requestUrl(name, fetch.mock.calls[0][0]);

    expect(dateRangeQuerySchema.safeParse(Object.fromEntries(url.searchParams)).success).toBe(true);
    expect(url.searchParams.has("accountId")).toBe(false);
    client.clear();
  });

  it.each([
    ["summary", getUserSummary, state.summary],
    ["insights", useGetInsights, state.insights],
    ["transactions", getUserTransactions, state.transactions],
  ] as const)("preserves the selected account for %s requests", async (name, hook, fetch) => {
    state.params = new URLSearchParams("accountId=account-a");
    const client = new QueryClient();
    await client.fetchQuery(queryOptions(hook));
    const url = requestUrl(name, fetch.mock.calls[0][0]);

    expect(dateRangeQuerySchema.safeParse(Object.fromEntries(url.searchParams)).success).toBe(true);
    expect(url.searchParams.get("accountId")).toBe("account-a");
    client.clear();
  });
});
