import { ArrowDownIcon, ArrowUpIcon, ScaleIcon } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatTRY } from "@/lib/finance/money";
import type { Summary } from "@/lib/finance/summary";
import { cn } from "@/lib/utils";

export function SummaryCards({ summary }: { summary: Summary }) {
  const items = [
    { label: "Toplam gelir", value: summary.income, icon: ArrowUpIcon, color: "text-income" },
    { label: "Toplam gider", value: summary.expense, icon: ArrowDownIcon, color: "text-expense" },
    {
      label: "Net bakiye",
      value: summary.net,
      icon: ScaleIcon,
      color: summary.net < 0 ? "text-expense" : "text-income",
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {items.map(({ label, value, icon: Icon, color }) => (
        <Card key={label} size="sm">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-medium text-muted-foreground">{label}</CardTitle>
            <Icon className={cn("size-4", color)} aria-hidden />
          </CardHeader>
          <CardContent>
            <p className={cn("text-2xl font-semibold tabular-nums", color)} data-testid={label}>
              {formatTRY(value)}
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
