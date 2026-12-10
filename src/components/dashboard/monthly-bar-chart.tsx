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
import { useI18n } from "@/i18n/client";
import { formatTRY, formatTRYCompact } from "@/lib/finance/money";
import type { MonthBar } from "@/lib/finance/summary";

export function MonthlyBarChart({ data }: { data: MonthBar[] }) {
  const { t, locale } = useI18n();
  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ left: 0, right: 8 }}>
          <CartesianGrid vertical={false} stroke="var(--border)" />
          <XAxis
            dataKey="label"
            tickLine={false}
            axisLine={false}
            stroke="var(--muted-foreground)"
          />
          <YAxis
            tickFormatter={(v) => formatTRYCompact(Number(v), locale)}
            tickLine={false}
            axisLine={false}
            width={64}
            stroke="var(--muted-foreground)"
            fontSize={12}
          />
          <Tooltip
            formatter={(value) => formatTRY(Number(value), locale)}
            cursor={{ fill: "var(--muted)", opacity: 0.5 }}
            contentStyle={{
              background: "var(--popover)",
              color: "var(--popover-foreground)",
              border: "1px solid var(--border)",
              borderRadius: 8,
            }}
          />
          <Legend />
          <Bar
            dataKey="income"
            name={t("common.income")}
            fill="var(--income)"
            radius={[4, 4, 0, 0]}
            maxBarSize={32}
          />
          <Bar
            dataKey="expense"
            name={t("common.expense")}
            fill="var(--expense)"
            radius={[4, 4, 0, 0]}
            maxBarSize={32}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
