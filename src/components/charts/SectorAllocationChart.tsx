"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export interface SectorAllocationDatum {
  name: string;
  target: number;
  actual: number;
}

export function SectorAllocationChart({ data }: { data: SectorAllocationDatum[] }) {
  return (
    <ResponsiveContainer width="100%" height={Math.max(220, data.length * 56)}>
      <BarChart data={data} layout="vertical" margin={{ left: 8, right: 24 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e1db" horizontal={false} />
        <XAxis type="number" unit="%" stroke="#6b6b64" fontSize={12} />
        <YAxis type="category" dataKey="name" width={80} stroke="#6b6b64" fontSize={12} />
        <Tooltip
          formatter={(value) => `${value}%`}
          contentStyle={{ fontSize: 12, borderColor: "#e2e1db" }}
        />
        <Legend wrapperStyle={{ fontSize: 12 }} />
        <Bar dataKey="target" name="目標配置" fill="#c7ccd1" radius={[0, 3, 3, 0]} />
        <Bar dataKey="actual" name="實際配置" fill="#1f3a52" radius={[0, 3, 3, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
