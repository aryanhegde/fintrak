"use client";

import { BarChart3, RefreshCw } from "lucide-react";

import { getUserSummary } from "@/features/summary/api/use-get-summary";
import { Chart } from "./chart";
import { DataChartsLoading } from "./data-charts-loading";
import { SpendingPie } from "./spending-pie";
import { Button } from "./ui/button";

export { DataChartsLoading } from "./data-charts-loading";

export const DataCharts = () => {
  const { data, trend, isLoading, isError, isFetching, refetch } =
    getUserSummary();

  if (isLoading) {
    return <DataChartsLoading />;
  }

  if (isError && !data) {
    return (
      <div
        role="alert"
        className="flex min-h-[330px] flex-col items-center justify-center rounded-2xl border border-border bg-white px-6 py-10 text-center"
      >
        <span
          aria-hidden="true"
          className="mb-4 flex size-12 items-center justify-center rounded-2xl bg-[#f7f8f5]"
        >
          <BarChart3 className="size-5 text-muted-foreground" />
        </span>
        <p className="text-sm font-medium">Charts couldn’t be loaded</p>
        <p className="mt-2 text-xs text-muted-foreground">
          Try again to see your cashflow and spending breakdown.
        </p>
        <Button
          variant="outline"
          size="sm"
          disabled={isFetching}
          onClick={() => void refetch()}
          className="mt-5 gap-2 rounded-lg"
        >
          <RefreshCw
            aria-hidden="true"
            className={`size-3.5 ${isFetching ? "animate-spin" : ""}`}
          />
          {isFetching ? "Trying again…" : "Try again"}
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {isError && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-white px-4 py-2.5 text-xs text-muted-foreground"
        >
          <p>Showing the last available chart data.</p>
          <Button
            variant="ghost"
            size="sm"
            disabled={isFetching}
            onClick={() => void refetch()}
            className="h-7 gap-1.5 rounded-lg text-xs"
          >
            <RefreshCw
              aria-hidden="true"
              className={`size-3 ${isFetching ? "animate-spin" : ""}`}
            />
            {isFetching ? "Refreshing…" : "Retry refresh"}
          </Button>
        </div>
      )}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.55fr)_minmax(360px,1fr)]">
        <div className="min-w-0">
          <Chart trend={trend} data={data?.days} />
        </div>
        <div className="min-w-0">
          <SpendingPie data={data?.categories} />
        </div>
      </div>
    </div>
  );
};
