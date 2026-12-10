"use client";

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { formatTRY } from "@/lib/finance/money";
import type { CategorySlice } from "@/lib/finance/summary";

export function CategoryPieChart({ data }: { data: CategorySlice[] }) {
  if (data.length === 0) {
    return <p className="py-10 text-center text-muted-foreground">Bu ay gider yok.</p>;
  }

  return (
    <div className="grid gap-4">
      <div className="h-52">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="total"
              nameKey="name"
              innerRadius="55%"
              outerRadius="90%"
              paddingAngle={2}
              stroke="none"
            >
              {data.map((slice) => (
                <Cell key={slice.categoryId} fill={slice.color} />
              ))}
            </Pie>
            <Tooltip
              formatter={(value) => formatTRY(Number(value))}
              contentStyle={{
                background: "var(--popover)",
                color: "var(--popover-foreground)",
                border: "1px solid var(--border)",
                borderRadius: 8,
              }}
              itemStyle={{ color: "var(--popover-foreground)" }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <ul className="grid gap-2 text-sm">
        {data.map((slice) => (
          <li key={slice.categoryId} className="flex items-center gap-2">
            <span
              className="size-2.5 rounded-full"
              style={{ backgroundColor: slice.color }}
              aria-hidden
            />
            <span className="flex-1 truncate">{slice.name}</span>
            <span className="text-muted-foreground tabular-nums">
              %{slice.percent.toLocaleString("tr-TR")}
            </span>
            <span className="text-right font-medium tabular-nums">{formatTRY(slice.total)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
