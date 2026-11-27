"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export type TokenDatum = { name: string; token: number };

export function TokenBarChart({ data }: { data: TokenDatum[] }) {
  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" vertical={false} />
          <XAxis
            dataKey="name"
            tick={{ fontSize: 12, fill: "#78716C" }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis tick={{ fontSize: 12, fill: "#78716C" }} axisLine={false} tickLine={false} width={44} />
          <Tooltip
            cursor={{ fill: "#F5F5F4" }}
            formatter={(value: number | string | Array<number | string>) => {
              const v = Array.isArray(value) ? value[0] : value;
              return [new Intl.NumberFormat("id-ID").format(Number(v)), "Token"];
            }}
            contentStyle={{ borderRadius: 8, border: "1px solid #E7E5E4", fontSize: 12 }}
          />
          <Bar dataKey="token" fill="#0E5F4B" radius={[4, 4, 0, 0]} barSize={36} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
