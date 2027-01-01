import { Suspense } from "react";
import { AccountFilter } from "@/components/account-filter";
import { LazyDataCharts } from "@/components/lazy-data-charts";
import { MonthPicker } from "@/components/month-picker";
import { MonthlyBreakdown } from "@/components/monthly-breakdown";
import { OverviewSummary } from "@/components/overview-summary";
import { AddExpenseButton } from "@/components/quick-add-button";
import { WelcomeMsg } from "@/components/welcome-msg";

export default function DashboardPage() {
  return (
    <div className="space-y-7">
      <div className="flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
        <WelcomeMsg />
        <AddExpenseButton />
      </div>
      <Suspense>
        <div className="flex flex-col gap-3 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-3">
            <span className="hidden text-xs font-medium text-muted-foreground sm:inline">Showing</span>
            <AccountFilter />
          </div>
          <MonthPicker />
        </div>
        <OverviewSummary />
        <LazyDataCharts />
        <MonthlyBreakdown />
      </Suspense>
    </div>
  );
}
