import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { summary } = vi.hoisted(() => ({ summary: vi.fn() }));
vi.mock("@/features/summary/api/use-get-summary", () => ({ getUserSummary: summary }));
vi.mock("@/components/chart", () => ({ Chart: () => <div>Cashflow data</div> }));
vi.mock("@/components/spending-pie", () => ({ SpendingPie: () => <div>Category data</div> }));

import { OverviewSummary } from "@/components/overview-summary";
import { DataCharts } from "@/components/data-charts";

const data = { expensesAmount: -2400, incomeAmount: 6000, remainingAmount: 3600 };

beforeEach(() => {
  summary.mockReturnValue({ data, isLoading: false, isError: false, isFetching: false, refetch: vi.fn() });
});

describe("overview request states", () => {
  it("displays expenses as a positive spend and preserves the net balance", () => {
    const html = renderToStaticMarkup(<OverviewSummary />);
    expect(html).toContain("₹2,400.00");
    expect(html).toContain("₹6,000.00");
    expect(html).toContain("₹3,600.00");
    expect(html).not.toContain("-₹2,400.00");
  });

  it("does not show a zero balance while the first request loads", () => {
    summary.mockReturnValue({ isLoading: true });
    const html = renderToStaticMarkup(<OverviewSummary />);
    expect(html).toContain("Loading financial summary");
    expect(html).not.toContain("₹0.00");
  });

  it("offers retry instead of presenting a failed fetch as zero spending", () => {
    summary.mockReturnValue({ isError: true, isLoading: false, data: undefined });
    const html = renderToStaticMarkup(<OverviewSummary />);
    expect(html).toContain('role="alert"');
    expect(html).toContain("Try again");
    expect(html).not.toContain("₹0.00");
  });

  it("retains known totals when a background refresh fails and identifies them", () => {
    summary.mockReturnValue({ data, isLoading: false, isError: true });
    const html = renderToStaticMarkup(<OverviewSummary />);
    expect(html).toContain("₹2,400.00");
    expect(html).toContain("Showing your last available totals");
  });

  it("renders chart failures as retryable errors", () => {
    summary.mockReturnValue({ isError: true, isLoading: false, data: undefined });
    const html = renderToStaticMarkup(<DataCharts />);
    expect(html).toContain("Charts couldn’t be loaded");
    expect(html).toContain("Try again");
    expect(html).not.toContain("Cashflow data");
  });

  it("retains known charts during a failed refresh", () => {
    summary.mockReturnValue({ data, isLoading: false, isError: true });
    const html = renderToStaticMarkup(<DataCharts />);
    expect(html).toContain("Showing the last available chart data");
    expect(html).toContain("Cashflow data");
    expect(html).toContain("Category data");
  });
});
