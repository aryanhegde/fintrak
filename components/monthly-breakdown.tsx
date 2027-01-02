"use client";

import { MerchantDialog } from "./merchant-dialog";
import { CATEGORY_COLORS } from "./category-colors";
import { ChevronDown, Layers } from "lucide-react";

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
  const { data, trend, isLoading, isError } = getUserSummary();

  if (isLoading) {
    return (
      <Skeleton
        className="h-32 w-full rounded-2xl"
        aria-label="Loading spending breakdown"
      />
    );
  }
  if (isError && !data) return null;

  const rows = buildBreakdownRows(
    data?.allCategories ?? [],
    data?.previousCategories ?? []
  );

  if (rows.length === 0) {
    return (
      <div className="flex flex-col items-start justify-between gap-5 rounded-2xl border border-border bg-white p-6 sm:flex-row sm:items-center">
        <div className="flex items-center gap-4">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-accent text-primary">
            <Layers className="size-5" aria-hidden="true" strokeWidth={1.5} />
          </span>
          <div>
            <h2 className="text-sm font-semibold">
              Every expense tells a story
            </h2>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">
              Log your first expense for this period to see where your money
              goes.
            </p>
          </div>
        </div>
        <AddExpenseButton />
      </div>
    );
  }

  return (
    <section className="h-full overflow-hidden rounded-2xl border border-border bg-white shadow-sm shadow-black/[0.02]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-5 sm:px-6">
        <div>
          <h2 className="text-base font-semibold tracking-tight">
            Spending breakdown
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Share of total spending
          </p>
        </div>
        {!!data?.merchants.length && (
          <MerchantDialog merchants={data.merchants} />
        )}
      </div>
      <ul className="divide-y divide-border/70">
        {rows.map((row, index) => (
          <li
            key={row.name}
            className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-5 gap-y-2 px-5 py-4 sm:grid-cols-[minmax(0,1fr)_minmax(100px,1fr)_minmax(100px,0.6fr)] sm:px-6"
          >
            <div className="flex min-w-0 items-center gap-3">
              <span
                className="size-2 shrink-0 rounded-full"
                style={{
                  backgroundColor:
                    CATEGORY_COLORS[index % CATEGORY_COLORS.length],
                }}
              />
              <CategoryLabel
                name={row.name}
                items={
                  data?.allCategories.find((c) => c.name === row.name)
                    ?.children ?? []
                }
              />
            </div>
            <div className="order-last col-span-2 flex items-center gap-3 sm:order-none sm:col-span-1">
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${Math.round(row.share * 100)}%`,
                    backgroundColor:
                      CATEGORY_COLORS[index % CATEGORY_COLORS.length],
                  }}
                />
              </div>
              <span className="w-9 text-right text-[11px] tabular-nums text-muted-foreground">
                {Math.round(row.share * 100)}%
              </span>
            </div>
            <div className="text-right">
              <p className="text-sm font-semibold tabular-nums">
                {formatCurrency(row.value)}
              </p>
              {!trend.partial && row.delta !== null && (
                <p className="mt-0.5 text-[11px] text-muted-foreground">
                  {row.delta >= 0 ? "+" : "−"}
                  {formatCurrency(Math.abs(row.delta))} vs previous period
                </p>
              )}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
};

function CategoryLabel({
  name,
  items,
}: {
  name: string;
  items: CategoryTotal[];
}) {
  if (!items.length || (items.length === 1 && items[0].name === "General"))
    return <span className="truncate text-sm font-medium">{name}</span>;
  return (
    <details className="min-w-0 w-full break-words text-sm">
      <DisclosureLabel>{name}</DisclosureLabel>
      {items.map((p) => (
        <div
          key={p.name}
          className="mt-2 flex flex-wrap justify-between gap-2 text-xs text-muted-foreground"
        >
          {p.name} <span>{formatCurrency(p.value / 1000)}</span>
        </div>
      ))}
    </details>
  );
}

function DisclosureLabel({ children }: { children: React.ReactNode }) {
  return (
    <summary className="flex cursor-pointer list-none items-center gap-2 font-medium hover:text-primary [&::-webkit-details-marker]:hidden [details[open]>&>svg]:rotate-180">
      {children}
      <ChevronDown
        aria-hidden="true"
        className="size-3.5 shrink-0 text-muted-foreground transition-transform"
      />
    </summary>
  );
}
