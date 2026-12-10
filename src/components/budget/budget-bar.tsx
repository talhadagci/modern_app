import { AlertTriangleIcon, CircleAlertIcon } from "lucide-react";
import { formatTRY } from "@/lib/finance/money";
import type { BudgetStatus } from "@/lib/finance/budget";
import { cn } from "@/lib/utils";

const BAR_COLORS = {
  ok: "bg-income",
  warning: "bg-warning",
  exceeded: "bg-expense",
} as const;

/** Bütçe ilerleme çubuğu: %80'e kadar yeşil, %80'den sonra sarı, limit aşılınca kırmızı. */
export function BudgetBar({ status, label }: { status: BudgetStatus; label: string }) {
  const width = Math.min(status.percent, 100);

  return (
    <div className="grid gap-1.5" data-state={status.state}>
      <div className="flex items-center justify-between gap-2 text-sm">
        <span className="flex items-center gap-1.5 font-medium">
          {status.state === "warning" && (
            <AlertTriangleIcon className="size-4 text-warning" aria-label="Uyarı" />
          )}
          {status.state === "exceeded" && (
            <CircleAlertIcon className="size-4 text-expense" aria-label="Limit aşıldı" />
          )}
          {label}
        </span>
        <span className="text-muted-foreground tabular-nums">
          {formatTRY(status.spent)} / {formatTRY(status.limit)}
        </span>
      </div>
      <div
        className="h-2.5 overflow-hidden rounded-full bg-muted"
        role="progressbar"
        aria-label={`${label} bütçesi`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={width}
      >
        <div
          className={cn("h-full rounded-full transition-all", BAR_COLORS[status.state])}
          style={{ width: `${width}%` }}
        />
      </div>
      <p
        className={cn(
          "text-xs",
          status.state === "ok" && "text-muted-foreground",
          status.state === "warning" && "text-warning",
          status.state === "exceeded" && "font-medium text-expense",
        )}
      >
        {status.state === "exceeded"
          ? `Limit ${formatTRY(-status.remaining)} aşıldı (%${status.percent})`
          : status.state === "warning"
            ? `Limitin %${status.percent}'i kullanıldı, ${formatTRY(status.remaining)} kaldı`
            : `%${status.percent} kullanıldı, ${formatTRY(status.remaining)} kaldı`}
      </p>
    </div>
  );
}
