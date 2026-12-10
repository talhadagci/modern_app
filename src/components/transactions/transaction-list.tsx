"use client";

import { ReceiptTextIcon } from "lucide-react";
import { Amount } from "@/components/shared/amount";
import { CategoryDot } from "@/components/shared/category-dot";
import { useI18n } from "@/i18n/client";
import { formatDay } from "@/lib/finance/dates";
import { TransactionRowActions } from "./transaction-row-actions";
import type { CategoryOption, TransactionRow } from "./types";

export function TransactionList({
  transactions,
  categories,
  emptyText,
  showActions = true,
}: {
  transactions: TransactionRow[];
  categories: CategoryOption[];
  emptyText?: string;
  showActions?: boolean;
}) {
  const { t, cat, locale } = useI18n();

  if (transactions.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 py-10 text-center text-muted-foreground">
        <ReceiptTextIcon className="size-8" aria-hidden />
        <p>{emptyText ?? t("transactions.empty")}</p>
      </div>
    );
  }

  return (
    <ul className="divide-y" data-testid="transaction-list">
      {transactions.map((tx) => (
        <li key={tx.id} className="flex items-center gap-3 py-3">
          <CategoryDot color={tx.category.color} />
          <div className="min-w-0 flex-1">
            <p className="truncate font-medium">{tx.description || cat(tx.category.name)}</p>
            <p className="truncate text-sm text-muted-foreground">
              {cat(tx.category.name)} · {formatDay(tx.date, locale)}
            </p>
          </div>
          <Amount value={tx.amount} type={tx.type} className="shrink-0" />
          {showActions && <TransactionRowActions transaction={tx} categories={categories} />}
        </li>
      ))}
    </ul>
  );
}
