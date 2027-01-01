import { format } from "date-fns";
import { formatCurrency } from "@/lib/utils";

type Props = {
  active?: boolean;
  payload?: {
    dataKey?: string | number;
    value?: number | string | (number | string)[];
    payload?: { date: string; income: number; expenses: number };
  }[];
};

export const CustomTooltip = ({ active, payload }: Props) => {
  const day = payload?.[0]?.payload;
  if (!active || !day) return null;

  return (
    <div className="min-w-[180px] overflow-hidden rounded-xl border border-border bg-white p-3 shadow-lg shadow-black/[0.06]">
      <p className="mb-3 text-[11px] font-medium text-muted-foreground">{format(day.date, "dd MMM, yyyy")}</p>
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-5 text-xs">
          <span className="flex items-center gap-2 text-muted-foreground"><span className="size-1.5 rounded-full bg-[#2a8065]" />Income</span>
          <span className="font-medium tabular-nums">{formatCurrency(day.income)}</span>
        </div>
        <div className="flex items-center justify-between gap-5 text-xs">
          <span className="flex items-center gap-2 text-muted-foreground"><span className="size-1.5 rounded-full bg-[#c78166]" />Expenses</span>
          <span className="font-medium tabular-nums">{formatCurrency(-Math.abs(day.expenses))}</span>
        </div>
      </div>
    </div>
  );
};
