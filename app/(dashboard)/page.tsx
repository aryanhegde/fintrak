import { Suspense } from "react";
import { AccountFilter } from "@/components/account-filter";
import { LazyDataCharts } from "@/components/lazy-data-charts";
import { MonthPicker } from "@/components/month-picker";
import { OverviewSummary } from "@/components/overview-summary";
import { AddExpenseButton } from "@/components/quick-add-button";
import { WelcomeMsg } from "@/components/welcome-msg";
import { MonthlyBreakdown } from "@/components/monthly-breakdown";
import { SpendingCalendar } from "@/components/spending-calendar";
import { OverviewDetails } from "@/components/overview-details";

export default function DashboardPage() {
  return (
    <div className="space-y-5 pb-12 sm:space-y-6">
      <Suspense>
        <header className="flex flex-wrap items-center justify-between gap-4">
          <WelcomeMsg />
          <div className="order-last flex w-full flex-wrap items-center gap-2 sm:w-auto lg:ml-auto lg:order-none">
            <AccountFilter />
            <MonthPicker />
          </div>
          <div className="hidden lg:block">
            <AddExpenseButton />
          </div>
        </header>
        <section
          aria-label="Financial overview"
          className="overflow-hidden rounded-3xl border bg-white shadow-sm"
        >
          <OverviewSummary />
          <OverviewDetails />
        </section>
        <LazyDataCharts />
        <SpendingCalendar />
        <MonthlyBreakdown />
      </Suspense>
    </div>
  );
}
