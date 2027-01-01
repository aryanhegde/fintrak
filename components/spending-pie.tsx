import { CircleDot, PieChart, Radar, Shapes } from "lucide-react";
import { useState } from "react";

import { PieVariant } from "./pie-variant";
import { RadarVariant } from "./radar-variant";
import { RadialVariant } from "./radial-variant";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";

export { CategoryChartLoading as SpendingPieLoading } from "./data-charts-loading";

type Props = {
  data?: {
    name: string;
    value: number;
  }[];
};

export const SpendingPie = ({ data = [] }: Props) => {
  const [chartType, setChartType] = useState("pie");

  return (
    <Card className="h-full min-w-0 rounded-2xl border-border bg-white shadow-sm shadow-black/[0.02]">
      <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3 space-y-0 p-5 sm:p-6">
        <div className="space-y-1.5">
          <CardTitle className="text-base font-semibold tracking-tight">Spending by category</CardTitle>
          <p className="text-xs text-muted-foreground">See where your money goes.</p>
        </div>
        <Select value={chartType} onValueChange={setChartType}>
          <SelectTrigger aria-label="Category chart type" className="h-8 w-auto min-w-[100px] gap-2 rounded-lg border-border bg-[#f7f8f5] px-2.5 text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="pie">
              <span className="flex items-center gap-2"><PieChart aria-hidden="true" className="size-3.5" />Donut</span>
            </SelectItem>
            <SelectItem value="radar">
              <span className="flex items-center gap-2"><Radar aria-hidden="true" className="size-3.5" />Radar</span>
            </SelectItem>
            <SelectItem value="radial">
              <span className="flex items-center gap-2"><CircleDot aria-hidden="true" className="size-3.5" />Radial</span>
            </SelectItem>
          </SelectContent>
        </Select>
      </CardHeader>
      <CardContent className="px-4 pb-5 sm:px-6 sm:pb-6">
        {data.length === 0 ? (
          <div className="flex h-[280px] flex-col items-center justify-center rounded-xl border border-dashed border-border bg-[#f7f8f5]/80 px-5 text-center">
            <div aria-hidden="true" className="mb-5 flex size-14 items-center justify-center rounded-2xl border border-white bg-white shadow-sm shadow-black/[0.03]">
              <Shapes className="size-6 text-[#6f8c79]" strokeWidth={1.5} />
            </div>
            <p className="text-sm font-medium text-foreground">Make sense of your spending</p>
            <p className="mt-2 max-w-[230px] text-xs leading-5 text-muted-foreground">Your spending breakdown will appear when you add expenses for this period.</p>
          </div>
        ) : (
          <>
            {chartType === "pie" && <PieVariant data={data} />}
            {chartType === "radar" && <RadarVariant data={data} />}
            {chartType === "radial" && <RadialVariant data={data} />}
          </>
        )}
      </CardContent>
    </Card>
  );
};
