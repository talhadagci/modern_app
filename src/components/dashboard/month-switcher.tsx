import Link from "next/link";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatMonthLabel, shiftMonth, type MonthKey } from "@/lib/finance/dates";

export function MonthSwitcher({
  month,
  current,
  basePath,
}: {
  month: MonthKey;
  current: MonthKey;
  basePath: string;
}) {
  const prev = shiftMonth(month, -1);
  const next = shiftMonth(month, 1);
  const href = (m: MonthKey) => (m === current ? basePath : `${basePath}?ay=${m}`);

  return (
    <div className="flex items-center gap-1">
      <Button variant="outline" size="icon" asChild>
        <Link href={href(prev)} aria-label="Önceki ay">
          <ChevronLeftIcon />
        </Link>
      </Button>
      <span className="min-w-32 text-center font-medium" aria-live="polite">
        {formatMonthLabel(month)}
      </span>
      {month < current ? (
        <Button variant="outline" size="icon" asChild>
          <Link href={href(next)} aria-label="Sonraki ay">
            <ChevronRightIcon />
          </Link>
        </Button>
      ) : (
        <Button variant="outline" size="icon" disabled aria-label="Sonraki ay">
          <ChevronRightIcon />
        </Button>
      )}
    </div>
  );
}
