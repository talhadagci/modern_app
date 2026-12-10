"use client";

import { useI18n } from "@/i18n/client";
import { formatTRY } from "@/lib/finance/money";
import { cn } from "@/lib/utils";

/** Tutarı türüne göre renkli gösterir: gelir yeşil (+), gider kırmızı (−). */
export function Amount({
  value,
  type,
  className,
}: {
  value: number;
  type?: "INCOME" | "EXPENSE" | string;
  className?: string;
}) {
  const { locale } = useI18n();
  const sign = type === "INCOME" ? "+" : type === "EXPENSE" ? "−" : "";
  return (
    <span
      className={cn(
        "font-medium tabular-nums",
        type === "INCOME" && "text-income",
        type === "EXPENSE" && "text-expense",
        className,
      )}
    >
      {sign}
      {formatTRY(value, locale)}
    </span>
  );
}
