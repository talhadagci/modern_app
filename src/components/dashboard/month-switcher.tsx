"use client";

import Link from "next/link";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/i18n/client";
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
  const { t, locale } = useI18n();
  const prev = shiftMonth(month, -1);
  const next = shiftMonth(month, 1);
  const href = (m: MonthKey) => (m === current ? basePath : `${basePath}?ay=${m}`);

  return (
    <div className="flex items-center gap-1">
      <Button variant="outline" size="icon" asChild>
        <Link href={href(prev)} aria-label={t("dashboard.previousMonth")}>
          <ChevronLeftIcon />
        </Link>
      </Button>
      <span className="min-w-36 text-center font-medium" aria-live="polite">
        {formatMonthLabel(month, locale)}
      </span>
      {month < current ? (
        <Button variant="outline" size="icon" asChild>
          <Link href={href(next)} aria-label={t("dashboard.nextMonth")}>
            <ChevronRightIcon />
          </Link>
        </Button>
      ) : (
        <Button variant="outline" size="icon" disabled aria-label={t("dashboard.nextMonth")}>
          <ChevronRightIcon />
        </Button>
      )}
    </div>
  );
}
