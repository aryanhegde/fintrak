"use client";

import { ArrowUpRight, Layers } from "lucide-react";

import { getUserSummary } from "@/features/summary/api/use-get-summary";
import { formatCurrency } from "@/lib/utils";
import { AddExpenseButton } from "./quick-add-button";
import { Skeleton } from "@/components/ui/skeleton";

type CategoryTotal = { name: string; value: number };

export function buildBreakdownRows(
  current: CategoryTotal[],
  previous: CategoryTotal[]
) {
  const total = current.reduce((sum, c) => sum + c.value, 0);
  if (total === 0) {
    return [];
  }
  const previousByName = new Map(previous.map((c) => [c.name, c.value]));

  return current.map((c) => {
    const prev = previousByName.get(c.name);
    return {
      name: c.name,
      value: c.value,
      share: c.value / total,
      delta: prev === undefined ? null : c.value - prev,
    };
  });
}

export const MonthlyBreakdown = () => {
  const { data, isLoading, isError } = getUserSummary();

  if (isLoading) {
    return <Skeleton className="h-32 w-full rounded-2xl" aria-label="Loading spending breakdown" />;
  }
  if (isError && !data) return null;

  const rows = buildBreakdownRows(data?.allCategories ?? [], data?.previousCategories ?? []);
  const colors = ["#17634b", "#7eaa85", "#c4ad70", "#7c8f98", "#c78166"];

  if (rows.length === 0) {
    return (
      <div className="flex flex-col items-start justify-between gap-5 rounded-2xl border border-border bg-white p-6 sm:flex-row sm:items-center">
        <div className="flex items-center gap-4">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-accent text-primary"><Layers className="size-5" aria-hidden="true" strokeWidth={1.5} /></span>
          <div>
            <h2 className="text-sm font-semibold">Every expense tells a story</h2>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">Log your first expense for this period to see where your money goes.</p>
          </div>
        </div>
        <AddExpenseButton />
      </div>
    );
  }

  return (
    <section className="overflow-hidden rounded-2xl border border-border bg-white shadow-sm shadow-black/[0.02]">
      <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-5 sm:px-6">
        <div>
          <h2 className="text-base font-semibold tracking-tight">Spending breakdown</h2>
          <p className="mt-1 text-xs text-muted-foreground">A closer look at where your money goes.</p>
        </div>
        <span className="rounded-lg bg-muted px-2.5 py-1.5 text-[11px] text-muted-foreground">{rows.length} {rows.length === 1 ? "category" : "categories"}</span>
      </div>
      <ul className="divide-y divide-border/70">
        {rows.map((row, index) => (
          <li key={row.name} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-5 gap-y-2 px-5 py-4 sm:grid-cols-[minmax(0,1fr)_minmax(100px,1fr)_minmax(100px,0.6fr)] sm:px-6">
            <div className="flex min-w-0 items-center gap-3">
              <span className="size-2 shrink-0 rounded-full" style={{ backgroundColor: colors[index % colors.length] }} />
              <span className="truncate text-sm font-medium">{row.name}</span>
            </div>
            <div className="hidden items-center gap-3 sm:flex">
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full" style={{ width: `${Math.round(row.share * 100)}%`, backgroundColor: colors[index % colors.length] }} /></div>
              <span className="w-9 text-right text-[11px] tabular-nums text-muted-foreground">{Math.round(row.share * 100)}%</span>
            </div>
            <div className="text-right">
              <p className="text-sm font-semibold tabular-nums">{formatCurrency(row.value)}</p>
              {row.delta !== null && <p className="mt-1 text-[10px] text-muted-foreground">{row.delta >= 0 ? "+" : "−"}{formatCurrency(Math.abs(row.delta))} vs previous period</p>}
            </div>
          </li>
        ))}
      </ul>
      <div className="flex items-center gap-2 border-t border-border bg-muted/40 px-5 py-3 text-[11px] text-muted-foreground sm:px-6">
        <ArrowUpRight className="size-3.5" aria-hidden="true" /> Category shares are based on spending in the selected period.
      </div>
    </section>
  );
};
