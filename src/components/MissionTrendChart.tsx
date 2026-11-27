"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export type TrendDatum = { label: string; misi: number; token: number };

export function MissionTrendChart({ data }: { data: TrendDatum[] }) {
  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="tokenArea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0E5F4B" stopOpacity={0.22} />
              <stop offset="100%" stopColor="#0E5F4B" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 11, fill: "#78716C" }}
            axisLine={false}
            tickLine={false}
            interval="preserveStartEnd"
          />
          <YAxis tick={{ fontSize: 12, fill: "#78716C" }} axisLine={false} tickLine={false} width={44} />
          <Tooltip
            formatter={(value: number | string | Array<number | string>, name: string) => {
              const v = Array.isArray(value) ? value[0] : value;
              const n = name === "token" ? "Token" : "Misi";
              return [new Intl.NumberFormat("id-ID").format(Number(v)), n];
            }}
            contentStyle={{ borderRadius: 8, border: "1px solid #E7E5E4", fontSize: 12 }}
          />
          <Area
            type="monotone"
            dataKey="token"
            stroke="#0E5F4B"
            strokeWidth={2}
            fill="url(#tokenArea)"
          />
          <Area type="monotone" dataKey="misi" stroke="#A8A29E" strokeWidth={1.5} fillOpacity={0} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
