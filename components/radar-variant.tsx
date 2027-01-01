import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

import { CategoryTooltip } from "./category-tooltip";

type Props = {
  data?: {
    name: string;
    value: number;
  }[];
};

export const RadarVariant = ({ data }: Props) => (
  <ResponsiveContainer width="100%" height={280}>
    <RadarChart cx="50%" cy="50%" outerRadius="58%" data={data}>
      <PolarGrid stroke="#e3e8de" />
      <PolarAngleAxis tick={{ fontSize: 10, fill: "#7c8778" }} tickFormatter={(name: string) => name.length > 14 ? `${name.slice(0, 12)}…` : name} dataKey="name" />
      <PolarRadiusAxis tick={{ fontSize: 10, fill: "#899287" }} axisLine={false} tickFormatter={(value) => Intl.NumberFormat("en-IN", { notation: "compact" }).format(value)} />
      <Radar dataKey="value" stroke="#17634b" strokeWidth={1.5} fill="#7f9f82" fillOpacity={0.2} />
      <Tooltip content={<CategoryTooltip />} />
    </RadarChart>
  </ResponsiveContainer>
);
