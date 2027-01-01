import { formatCurrency } from "@/lib/utils";

type Props = {
  active?: boolean;
  payload?: {
    value?: number | string | (number | string)[];
    payload?: { name?: string; value?: number; fill?: string };
  }[];
};

export const CategoryTooltip = ({ active, payload }: Props) => {
  const category = payload?.[0]?.payload;
  if (!active || !category || category.value === undefined) return null;

  return (
    <div className="min-w-[160px] max-w-[240px] overflow-hidden rounded-xl border border-border bg-white p-3 shadow-lg shadow-black/[0.06]">
      <p className="mb-3 break-words text-[11px] font-medium text-muted-foreground">{category.name}</p>
      <div className="flex items-center justify-between gap-5 text-xs">
        <span className="flex items-center gap-2 text-muted-foreground"><span className="size-1.5 rounded-full" style={{ backgroundColor: category.fill || "#17634b" }} />Spent</span>
        <span className="font-medium tabular-nums">{formatCurrency(Math.abs(category.value))}</span>
      </div>
    </div>
  );
};
