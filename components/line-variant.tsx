import { format } from "date-fns";
import {
  CartesianGrid,
  Line,
  LineChart,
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

export const LineVariant = ({ data }: Props) => {
  return (
    <ResponsiveContainer width="100%" height={248}>
      <LineChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 8 }}>
        <CartesianGrid
          strokeDasharray="4 4"
          vertical={false}
          stroke="#edf0e9"
        />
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
        <Line
          dot={false}
          strokeWidth={2.5}
          dataKey="income"
          stroke="#2a8065"
        />
        <Line
          dot={false}
          strokeWidth={2.5}
          dataKey="expenses"
          stroke="#c78166"
        />
      </LineChart>
    </ResponsiveContainer>
  );
};
