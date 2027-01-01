import { RadialBar, RadialBarChart, ResponsiveContainer, Tooltip } from "recharts";

import { CategoryTooltip } from "./category-tooltip";
import { CATEGORY_COLORS, CategoryLegend } from "./pie-variant";

type Props = {
  data: {
    name: string;
    value: number;
  }[];
};

export const RadialVariant = ({ data }: Props) => (
  <div className="flex h-[280px] min-w-0 flex-col justify-between">
    <ResponsiveContainer width="100%" height={200}>
      <RadialBarChart
        cx="50%"
        cy="50%"
        barSize={9}
        innerRadius="30%"
        outerRadius="95%"
        data={data.map((item, index) => ({ ...item, fill: CATEGORY_COLORS[index % CATEGORY_COLORS.length] }))}
      >
        <RadialBar background={{ fill: "#f0f3ec" }} dataKey="value" cornerRadius={5} />
        <Tooltip content={<CategoryTooltip />} />
      </RadialBarChart>
    </ResponsiveContainer>
    <CategoryLegend data={data} />
  </div>
);
