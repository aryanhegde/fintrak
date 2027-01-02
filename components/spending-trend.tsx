import { useId } from "react";
import { format, parseISO } from "date-fns";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { spendingTrend } from "@/lib/overview";
import { formatCurrency } from "@/lib/utils";

type Points = ReturnType<typeof spendingTrend>["points"];
export function SpendingTrend({ points }: { points: Points }) {
  const id = useId();
  const prior = points.some((p) => p.previous !== null && p.previous > 0);
  return (
    <div>
      <div className="mb-4 flex gap-5 text-xs text-muted-foreground">
        <span className="flex items-center gap-2">
          <span className="h-0.5 w-4 bg-primary" />
          Selected period
        </span>
        {prior && (
          <span className="flex items-center gap-2">
            <span className="w-4 border-t-2 border-dashed border-[#aa9573]" />
            Previous period
          </span>
        )}
      </div>
      <ResponsiveContainer width="100%" height={248}>
        <AreaChart
          data={points}
          margin={{ top: 10, right: 12, bottom: 8, left: 0 }}
        >
          <defs>
            <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#25845f" stopOpacity={0.23} />
              <stop offset="100%" stopColor="#25845f" stopOpacity={0.01} />
            </linearGradient>
          </defs>
          <CartesianGrid
            vertical={false}
            strokeDasharray="4 4"
            stroke="#e6ebe5"
          />
          <XAxis
            dataKey="date"
            tickFormatter={(v) => (v ? format(parseISO(v), "d MMM") : "")}
            axisLine={false}
            tickLine={false}
            tickMargin={10}
            minTickGap={26}
            tick={{ fontSize: 11, fill: "#69776e" }}
          />
          <YAxis
            width={52}
            tickFormatter={(v) =>
              "₹" +
              Intl.NumberFormat("en-IN", { notation: "compact" }).format(v)
            }
            tick={{ fontSize: 11, fill: "#69776e" }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            content={({ payload }) => {
              const point: Points[number] | undefined = payload?.[0]?.payload;
              if (!point) return null;
              return (
                <div className="space-y-2 rounded-xl border bg-white p-3 text-xs shadow-md">
                  {point.date && point.current !== null && (
                    <p className="font-semibold text-primary">
                      {format(parseISO(point.date), "d MMM yyyy")} ·{" "}
                      {formatCurrency(point.current)}
                    </p>
                  )}
                  {prior && point.previousDate && point.previous !== null && (
                    <p>
                      {format(parseISO(point.previousDate), "d MMM yyyy")} ·{" "}
                      {formatCurrency(point.previous)}
                    </p>
                  )}
                </div>
              );
            }}
          />
          {prior && (
            <Area
              type="monotone"
              dataKey="previous"
              stroke="#aa9573"
              strokeWidth={2}
              strokeDasharray="5 5"
              fill="none"
              dot={points.length === 1}
              isAnimationActive={false}
            />
          )}
          <Area
            type="monotone"
            dataKey="current"
            stroke="#186348"
            strokeWidth={2.5}
            fill={"url(#" + id + ")"}
            dot={points.length === 1}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
