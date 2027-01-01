import { useId } from "react";
import { format } from "date-fns";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { CustomTooltip } from "./custom-tooltip";

type Props = {
  data?: {
    date: string;
    income: number;
    expenses: number;
  }[];
};

export const AreaVariant = ({ data }: Props) => {
  const gradientId = useId();
  return (
    <ResponsiveContainer width="100%" height={248}>
      <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 8 }}>
        <CartesianGrid
          strokeDasharray="4 4"
          vertical={false}
          stroke="#edf0e9"
        />
        <defs>
          <linearGradient id={`${gradientId}-income`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="2%" stopColor="#2a8065" stopOpacity={0.16} />
            <stop offset="98%" stopColor="#2a8065" stopOpacity={0} />
          </linearGradient>
          <linearGradient id={`${gradientId}-expenses`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="2%" stopColor="#c78166" stopOpacity={0.12} />
            <stop offset="98%" stopColor="#c78166" stopOpacity={0} />
          </linearGradient>
        </defs>
        <XAxis
          axisLine={false}
          tickLine={false}
          dataKey="date"
          tickFormatter={(value) => format(value, "dd MMM")}
          style={{ fontSize: "11px" }}
          tick={{ fill: "#899287" }}
          tickMargin={10}
          minTickGap={32}
        />
        <YAxis
          axisLine={false}
          tickLine={false}
          width={40}
          style={{ fontSize: "11px" }}
          tick={{ fill: "#899287" }}
          tickFormatter={(value) =>
            Intl.NumberFormat("en-US", { notation: "compact" }).format(value)
          }
        />
        <Tooltip content={<CustomTooltip />} cursor={{ stroke: "#c5cec1", strokeDasharray: "4 4" }} />
        <Area
          type="monotone"
          dataKey="income"
          stackId="income"
          strokeWidth={2.5}
          stroke="#2a8065"
          fill={`url(#${gradientId}-income)`}
        />
        <Area
          type="monotone"
          dataKey="expenses"
          stackId="expenses"
          strokeWidth={2.5}
          stroke="#c78166"
          fill={`url(#${gradientId}-expenses)`}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
};
