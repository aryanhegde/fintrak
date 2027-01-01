import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";

import { formatCurrency } from "@/lib/utils";
import { CategoryTooltip } from "./category-tooltip";

export const CATEGORY_COLORS = ["#17634b", "#7f9f82", "#c5af78", "#87969c", "#c78166"];

type Props = {
  data: {
    name: string;
    value: number;
  }[];
};

export const CategoryLegend = ({ data }: Props) => (
  <ul className="grid max-h-[76px] grid-cols-2 gap-x-4 gap-y-2 overflow-y-auto px-1 py-1 text-[11px]" aria-label="Category legend">
    {data.map((entry, index) => (
      <li key={`${entry.name}-${index}`} className="flex min-w-0 items-center gap-1.5">
        <span className="size-1.5 shrink-0 rounded-full" style={{ backgroundColor: CATEGORY_COLORS[index % CATEGORY_COLORS.length] }} />
        <span className="truncate text-muted-foreground" title={`${entry.name}: ${formatCurrency(entry.value)}`}>{entry.name}</span>
      </li>
    ))}
  </ul>
);

export const PieVariant = ({ data }: Props) => {
  const total = data.reduce((sum, entry) => sum + entry.value, 0);

  return (
    <div className="flex h-[280px] min-w-0 flex-col justify-between">
      <div className="relative h-[200px] min-w-0">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-1">
          <span className="text-[10px] text-muted-foreground">Total spent</span>
          <span className="max-w-[116px] truncate text-sm font-semibold tracking-tight" title={formatCurrency(total)}>
            {Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", notation: "compact", maximumFractionDigits: 1 }).format(total)}
          </span>
        </div>
        <ResponsiveContainer width="100%" height={200}>
          <PieChart>
            <Tooltip content={<CategoryTooltip />} />
            <Pie data={data} cx="50%" cy="50%" outerRadius={90} innerRadius={66} paddingAngle={3} cornerRadius={3} dataKey="value" stroke="none">
              {data.map((entry, index) => (
                <Cell key={`${entry.name}-${index}`} fill={CATEGORY_COLORS[index % CATEGORY_COLORS.length]} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
      </div>
      <CategoryLegend data={data} />
    </div>
  );
};
