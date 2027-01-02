"use client";

import { ArrowDownLeft, ArrowUpRight, RefreshCw, Wallet } from "lucide-react";
import { format, parseISO } from "date-fns";
import { getUserSummary } from "@/features/summary/api/use-get-summary";
import { formatCurrency } from "@/lib/utils";
import { Button } from "./ui/button";
import { Skeleton } from "./ui/skeleton";

export const OverviewSummary = () => {
  const { data, trend, isLoading, isError, isFetching, refetch } =
    getUserSummary();

  if (isLoading) {
    return (
      <Skeleton
        role="status"
        aria-label="Loading financial summary"
        className="h-52 rounded-none"
      />
    );
  }

  if (isError && !data) {
    return (
      <div
        role="alert"
        className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-white p-6"
      >
        <div>
          <p className="font-semibold">Your overview couldn’t be loaded</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Please try again to see your financial totals.
          </p>
        </div>
        <Button
          variant="outline"
          disabled={isFetching}
          onClick={() => void refetch()}
        >
          <RefreshCw
            className={`mr-2 size-4 ${isFetching ? "animate-spin" : ""}`}
            aria-hidden="true"
          />
          {isFetching ? "Retrying…" : "Try again"}
        </Button>
      </div>
    );
  }

  const change =
    trend?.prior &&
    trend.points[0]?.date &&
    Math.abs(trend.spent - Math.abs(data?.expensesAmount ?? 0)) < 0.0005
      ? Math.round((trend.spent / trend.prior - 1) * 100)
      : null;
  return (
    <div
      aria-busy={isFetching}
      className="relative isolate grid grid-cols-2 items-center gap-y-6 overflow-hidden bg-gradient-to-br from-[#103e32] via-[#15533f] to-[#207356] px-5 py-6 text-white sm:grid-cols-[1.3fr_1fr_1fr] sm:px-8 sm:py-9 lg:px-10"
    >
      <svg
        className="pointer-events-none absolute -right-24 -top-24 -z-10 text-white/[0.055]"
        width="570"
        height="490"
        aria-hidden="true"
      >
        {Array.from({ length: 18 }, (_, i) => (
          <ellipse
            key={i}
            cx="390"
            cy="245"
            rx={90 + i * 15}
            ry={62 + i * 11}
            transform="rotate(-38 390 245)"
            stroke="currentColor"
            fill="none"
          />
        ))}
      </svg>
      <div className="col-span-2 min-w-0 border-b border-white/15 pb-5 sm:col-span-1 sm:border-0 sm:pb-0 sm:pr-4">
        <h2 className="flex items-center gap-2 text-sm font-medium text-emerald-50">
          <ArrowUpRight className="size-4" />
          Total spent
        </h2>
        <p className="mt-2 break-words text-4xl font-semibold tracking-[-0.045em] tabular-nums sm:text-[clamp(1.7rem,3.2vw,3rem)] sm:leading-tight">
          {formatCurrency(Math.abs(data?.expensesAmount ?? 0))}
        </p>
        {change !== null && (
          <p className="mt-3 text-xs text-emerald-50/90">
            <span className="mr-1.5 rounded-full bg-white/15 px-2 py-1 font-semibold">
              {change > 0 ? "+" : ""}
              {change}%
            </span>
            vs {format(parseISO(trend.priorStart), "d MMM")}
            {trend.priorStart !== trend.priorEnd &&
              " – " + format(parseISO(trend.priorEnd), "d MMM")}
          </p>
        )}
      </div>
      {[
        { label: "Income", amount: data?.incomeAmount, Icon: ArrowDownLeft },
        { label: "Net cashflow", amount: data?.remainingAmount, Icon: Wallet },
      ].map(({ label, amount, Icon }) => (
        <div
          key={label}
          className={
            "min-w-0 border-white/20 pr-2 sm:border-l sm:pl-6 lg:pl-10 " +
            (label === "Net cashflow" ? "border-l pl-4" : "")
          }
        >
          <h2 className="flex items-center gap-2 text-[13px] text-emerald-50/85">
            <Icon className="size-4" />
            {label}
          </h2>
          <p className="mt-2 break-words text-lg font-semibold tracking-tight tabular-nums sm:text-[clamp(1.15rem,2.1vw,2rem)] sm:leading-tight">
            {formatCurrency(amount ?? 0)}
          </p>
        </div>
      ))}
      {isError && (
        <p role="status" className="col-span-full text-xs">
          Couldn’t refresh. Showing your last available totals.
        </p>
      )}
    </div>
  );
};
