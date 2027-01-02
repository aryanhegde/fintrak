import {
  AreaChart,
  ArrowDownLeft,
  ArrowUpRight,
  BarChart3,
  LineChart,
} from "lucide-react";
import { SpendingTrend } from "./spending-trend";
import type { spendingTrend } from "@/lib/overview";
import { useState } from "react";

import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { AreaVariant } from "./area-variant";
import { BarVariant } from "./bar-variant";
import { LineVariant } from "./line-variant";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";

export { CashflowChartLoading as ChartLoading } from "./data-charts-loading";

type Props = {
  trend?: ReturnType<typeof spendingTrend>;
  data?: {
    date: string;
    income: number;
    expenses: number;
  }[];
};

export const Chart = ({ data = [], trend }: Props) => {
  const [chartType, setChartType] = useState(trend ? "trend" : "area");
  const cashflow = data.map((d) => ({
    ...d,
    date: d.date.length === 10 ? d.date + "T00:00:00" : d.date,
  }));
  const compare = chartType === "trend" && trend;

  return (
    <Card className="h-full min-w-0 rounded-2xl border-border bg-white shadow-sm shadow-black/[0.02]">
      <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3 space-y-0 p-5 sm:p-6">
        <div className="space-y-1.5">
          <CardTitle className="text-base font-semibold tracking-tight">
            {compare ? "Spending trend" : "Cashflow"}
          </CardTitle>
          <p className="text-xs text-muted-foreground">
            {compare
              ? "Cumulative spending by day"
              : "Daily income and expenses"}
          </p>
        </div>
        <Select value={chartType} onValueChange={setChartType}>
          <SelectTrigger
            aria-label="Chart type"
            className="h-8 w-auto min-w-[100px] gap-2 rounded-lg border-border bg-[#f7f8f5] px-2.5 text-xs"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {trend && <SelectItem value="trend">Spending</SelectItem>}
            <SelectItem value="area">
              <span className="flex items-center gap-2">
                <AreaChart aria-hidden="true" className="size-3.5" />
                Cashflow · Area
              </span>
            </SelectItem>
            <SelectItem value="line">
              <span className="flex items-center gap-2">
                <LineChart aria-hidden="true" className="size-3.5" />
                Cashflow · Line
              </span>
            </SelectItem>
            <SelectItem value="bar">
              <span className="flex items-center gap-2">
                <BarChart3 aria-hidden="true" className="size-3.5" />
                Cashflow · Bar
              </span>
            </SelectItem>
          </SelectContent>
        </Select>
      </CardHeader>
      <CardContent className="px-4 pb-5 sm:px-6 sm:pb-6">
        {data.length === 0 ? (
          <div className="flex h-[280px] flex-col items-center justify-center rounded-xl border border-dashed border-border bg-[#f7f8f5]/80 px-5 text-center">
            <div
              aria-hidden="true"
              className="relative mb-5 flex size-14 items-center justify-center rounded-2xl border border-white bg-white shadow-sm shadow-black/[0.03]"
            >
              <ArrowUpRight
                className="size-6 -translate-x-1 -translate-y-1 text-[#17634b]"
                strokeWidth={1.5}
              />
              <span className="absolute -bottom-1.5 -right-1.5 flex size-7 items-center justify-center rounded-lg border border-white bg-[#efe7e0]">
                <ArrowDownLeft
                  className="size-4 text-[#a76d54]"
                  strokeWidth={1.5}
                />
              </span>
            </div>
            <p className="text-sm font-medium text-foreground">
              A clearer picture starts here
            </p>
            <p className="mt-2 max-w-[245px] text-xs leading-5 text-muted-foreground">
              Add a transaction or select another period to see your cashflow.
            </p>
          </div>
        ) : compare && trend.points.length ? (
          <SpendingTrend points={trend.points} />
        ) : (
          <div className="h-[280px] min-w-0">
            <div
              className="mb-4 flex items-center gap-5 text-[11px] text-muted-foreground"
              aria-label="Chart legend"
            >
              <span className="flex items-center gap-1.5">
                <span className="size-1.5 rounded-full bg-[#2a8065]" />
                Income
              </span>
              <span className="flex items-center gap-1.5">
                <span className="size-1.5 rounded-full bg-[#c78166]" />
                Expenses
              </span>
            </div>
            {chartType === "area" && <AreaVariant data={cashflow} />}
            {chartType === "line" && <LineVariant data={cashflow} />}
            {chartType === "bar" && <BarVariant data={cashflow} />}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
