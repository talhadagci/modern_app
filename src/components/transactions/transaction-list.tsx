import { ReceiptTextIcon } from "lucide-react";
import { Amount } from "@/components/shared/amount";
import { CategoryDot } from "@/components/shared/category-dot";
import { formatDay } from "@/lib/finance/dates";
import { TransactionRowActions } from "./transaction-row-actions";
import type { CategoryOption, TransactionRow } from "./types";

export function TransactionList({
  transactions,
  categories,
  emptyText = "Henüz işlem yok.",
  showActions = true,
}: {
  transactions: TransactionRow[];
  categories: CategoryOption[];
  emptyText?: string;
  showActions?: boolean;
}) {
  if (transactions.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 py-10 text-center text-muted-foreground">
        <ReceiptTextIcon className="size-8" aria-hidden />
        <p>{emptyText}</p>
      </div>
    );
  }

  return (
    <ul className="divide-y" data-testid="transaction-list">
      {transactions.map((tx) => (
        <li key={tx.id} className="flex items-center gap-3 py-3">
          <CategoryDot color={tx.category.color} />
          <div className="min-w-0 flex-1">
            <p className="truncate font-medium">{tx.description || tx.category.name}</p>
            <p className="truncate text-sm text-muted-foreground">
              {tx.category.name} · {formatDay(tx.date)}
            </p>
          </div>
          <Amount value={tx.amount} type={tx.type} className="shrink-0" />
          {showActions && <TransactionRowActions transaction={tx} categories={categories} />}
        </li>
      ))}
    </ul>
  );
}
