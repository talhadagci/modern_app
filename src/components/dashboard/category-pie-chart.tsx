"use client";

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { useI18n } from "@/i18n/client";
import { formatPercent, formatTRY } from "@/lib/finance/money";
import type { CategorySlice } from "@/lib/finance/summary";

export function CategoryPieChart({ data }: { data: CategorySlice[] }) {
  const { t, cat, locale } = useI18n();

  if (data.length === 0) {
    return <p className="py-10 text-center text-muted-foreground">{t("dashboard.noExpenses")}</p>;
  }

  const slices = data.map((slice) => ({ ...slice, name: cat(slice.name) }));

  return (
    <div className="grid gap-4">
      <div className="h-52">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={slices}
              dataKey="total"
              nameKey="name"
              innerRadius="55%"
              outerRadius="90%"
              paddingAngle={2}
              stroke="none"
            >
              {slices.map((slice) => (
                <Cell key={slice.categoryId} fill={slice.color} />
              ))}
            </Pie>
            <Tooltip
              formatter={(value) => formatTRY(Number(value), locale)}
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
        {slices.map((slice) => (
          <li key={slice.categoryId} className="flex items-center gap-2">
            <span
              className="size-2.5 rounded-full"
              style={{ backgroundColor: slice.color }}
              aria-hidden
            />
            <span className="flex-1 truncate">{slice.name}</span>
            <span className="text-muted-foreground tabular-nums">
              {formatPercent(slice.percent, locale)}
            </span>
            <span className="text-right font-medium tabular-nums">
              {formatTRY(slice.total, locale)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
