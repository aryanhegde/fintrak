"use client";

import { ArrowDownLeft, ArrowUpRight, RefreshCw, Wallet } from "lucide-react";
import { getUserSummary } from "@/features/summary/api/use-get-summary";
import { formatCurrency } from "@/lib/utils";
import { Button } from "./ui/button";
import { Skeleton } from "./ui/skeleton";

export const OverviewSummary = () => {
  const { data, isLoading, isError, isFetching, refetch } = getUserSummary();

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4" role="status" aria-label="Loading financial summary">
        {[0, 1, 2].map((i) => (
          <div key={i} className={`h-[174px] rounded-2xl border border-border bg-white p-6 ${i === 0 ? "col-span-2 sm:col-span-1" : ""}`}>
            <Skeleton className="h-3 w-24" />
            <Skeleton className="mt-7 h-9 w-36" />
            <Skeleton className="mt-5 h-3 w-40" />
          </div>
        ))}
      </div>
    );
  }

  if (isError && !data) {
    return (
      <div role="alert" className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-white p-6">
        <div>
          <p className="font-semibold">Your overview couldn’t be loaded</p>
          <p className="mt-1 text-sm text-muted-foreground">Please try again to see your financial totals.</p>
        </div>
        <Button variant="outline" disabled={isFetching} onClick={() => void refetch()}>
          <RefreshCw className={`mr-2 size-4 ${isFetching ? "animate-spin" : ""}`} aria-hidden="true" />
          {isFetching ? "Retrying…" : "Try again"}
        </Button>
      </div>
    );
  }

  const cards = [
    { label: "Total spent", value: Math.abs(data?.expensesAmount ?? 0), icon: ArrowUpRight, detail: "Your spending for this period", featured: true },
    { label: "Total income", value: data?.incomeAmount ?? 0, icon: ArrowDownLeft, detail: "Money received this period", featured: false },
    { label: "Net cashflow", value: data?.remainingAmount ?? 0, icon: Wallet, detail: "Income minus expenses", featured: false },
  ];

  return (
    <div className="space-y-3">
      {isError && <p role="status" className="text-xs text-muted-foreground">Couldn’t refresh. Showing your last available totals.</p>}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4" aria-busy={isFetching}>
        {cards.map(({ label, value, icon: Icon, detail, featured }) => (
          <section key={label} className={`min-w-0 rounded-2xl border p-5 sm:p-6 ${featured ? "col-span-2 border-primary bg-primary text-white sm:col-span-1" : "border-border bg-white"}`}>
            <div className="flex items-center justify-between gap-2">
              <h2 className={`text-xs font-medium ${featured ? "text-emerald-50/80" : "text-muted-foreground"}`}>{label}</h2>
              <span className={`flex size-8 items-center justify-center rounded-full ${featured ? "bg-white/10" : "bg-muted"}`}>
                <Icon className={`size-4 ${featured ? "text-emerald-100" : "text-muted-foreground"}`} strokeWidth={1.5} aria-hidden="true" />
              </span>
            </div>
            <p className="mt-4 break-words text-[26px] font-semibold sm:text-[30px] leading-tight tracking-[-0.045em] tabular-nums lg:text-[34px]">{formatCurrency(value)}</p>
            <p className={`mt-4 text-[11px] ${featured ? "text-emerald-50/70" : "text-muted-foreground"}`}>{detail}</p>
          </section>
        ))}
      </div>
    </div>
  );
};
