import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

const ChartPanelLoading = ({ category = false }: { category?: boolean }) => (
  <Card aria-busy="true" aria-label={category ? "Loading spending chart" : "Loading cashflow chart"} className="h-full min-w-0 rounded-2xl border-border bg-white shadow-sm shadow-black/[0.02]">
    <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3 space-y-0 p-5 sm:p-6">
      <div className="space-y-2.5">
        <Skeleton className="h-4 w-28 rounded bg-[#ecefe9]" />
        <Skeleton className="h-3 w-40 rounded bg-[#f1f3ee]" />
      </div>
      <Skeleton className="h-8 w-[100px] rounded-lg bg-[#f1f3ee]" />
    </CardHeader>
    <CardContent className="px-4 pb-5 sm:px-6 sm:pb-6">
      <div aria-hidden="true" className="flex h-[280px] flex-col justify-center rounded-xl bg-[#f7f8f5] px-6">
        {category ? (
          <>
            <div className="mx-auto size-36 animate-pulse rounded-full border-[22px] border-[#e7ece4]" />
            <div className="mx-auto mt-7 flex flex-wrap justify-center gap-3">
              <Skeleton className="h-2.5 w-16 bg-[#e7ece4]" />
              <Skeleton className="h-2.5 w-16 bg-[#e7ece4]" />
              <Skeleton className="h-2.5 w-16 bg-[#e7ece4]" />
            </div>
          </>
        ) : (
          <div className="space-y-6">
            <div className="flex gap-4"><Skeleton className="h-2.5 w-16 bg-[#e7ece4]" /><Skeleton className="h-2.5 w-16 bg-[#e7ece4]" /></div>
            <Skeleton className="h-28 w-full rounded-lg bg-[#e7ece4]/70" />
            <div className="flex justify-between gap-4"><Skeleton className="h-2 w-10 bg-[#e7ece4]" /><Skeleton className="h-2 w-10 bg-[#e7ece4]" /><Skeleton className="h-2 w-10 bg-[#e7ece4]" /><Skeleton className="h-2 w-10 bg-[#e7ece4]" /></div>
          </div>
        )}
      </div>
    </CardContent>
  </Card>
);

export const CashflowChartLoading = () => <ChartPanelLoading />;
export const CategoryChartLoading = () => <ChartPanelLoading category />;

export const DataChartsLoading = () => (
  <div className="grid grid-cols-1 gap-5 lg:grid-cols-6">
    <div className="min-w-0 lg:col-span-3 xl:col-span-4"><CashflowChartLoading /></div>
    <div className="min-w-0 lg:col-span-3 xl:col-span-2"><CategoryChartLoading /></div>
  </div>
);
