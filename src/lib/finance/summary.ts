import { DEFAULT_LOCALE, type Locale } from "@/i18n/config";
import { toMonthKey, formatMonthShort, type MonthKey } from "./dates";
import type { CategoryLike, TxLike } from "./types";

export interface Summary {
  income: number;
  expense: number;
  net: number;
}

export function calcSummary(txs: readonly TxLike[]): Summary {
  let income = 0;
  let expense = 0;
  for (const tx of txs) {
    if (tx.type === "INCOME") income += tx.amount;
    else if (tx.type === "EXPENSE") expense += tx.amount;
  }
  return { income, expense, net: income - expense };
}

export function filterByMonth<T extends TxLike>(txs: readonly T[], key: MonthKey): T[] {
  return txs.filter((tx) => toMonthKey(tx.date) === key);
}

export interface CategorySlice {
  categoryId: string;
  name: string;
  color: string;
  total: number;
  percent: number; // 0-100, bir ondalık
}

export const FALLBACK_COLORS = [
  "#ef4444",
  "#f97316",
  "#eab308",
  "#22c55e",
  "#14b8a6",
  "#3b82f6",
  "#8b5cf6",
  "#ec4899",
  "#64748b",
  "#a16207",
];

/** Giderleri kategoriye göre toplar, büyükten küçüğe sıralar. */
export function groupExpensesByCategory(
  txs: readonly TxLike[],
  categories: readonly CategoryLike[],
): CategorySlice[] {
  const totals = new Map<string, number>();
  for (const tx of txs) {
    if (tx.type !== "EXPENSE") continue;
    totals.set(tx.categoryId, (totals.get(tx.categoryId) ?? 0) + tx.amount);
  }
  const grand = [...totals.values()].reduce((a, b) => a + b, 0);
  const byId = new Map(categories.map((c) => [c.id, c]));

  return [...totals.entries()]
    .map(([categoryId, total], i) => {
      const cat = byId.get(categoryId);
      return {
        categoryId,
        name: cat?.name ?? "—",
        color: cat?.color ?? FALLBACK_COLORS[i % FALLBACK_COLORS.length],
        total,
        percent: grand === 0 ? 0 : Math.round((total / grand) * 1000) / 10,
      };
    })
    .sort((a, b) => b.total - a.total);
}

/** Toplam harcamayı kategori id'sine göre döndürür (bütçe hesabı için). */
export function expenseTotalsByCategory(txs: readonly TxLike[]): Map<string, number> {
  const totals = new Map<string, number>();
  for (const tx of txs) {
    if (tx.type === "EXPENSE") {
      totals.set(tx.categoryId, (totals.get(tx.categoryId) ?? 0) + tx.amount);
    }
  }
  return totals;
}

export interface MonthBar {
  month: MonthKey;
  label: string;
  income: number;
  expense: number;
}

/** Verilen aylar için gelir-gider karşılaştırması (işlemi olmayan aylar 0). */
export function monthlyComparison(
  txs: readonly TxLike[],
  months: readonly MonthKey[],
  locale: Locale = DEFAULT_LOCALE,
): MonthBar[] {
  const rows = new Map<MonthKey, MonthBar>(
    months.map((m) => [m, { month: m, label: formatMonthShort(m, locale), income: 0, expense: 0 }]),
  );
  for (const tx of txs) {
    const row = rows.get(toMonthKey(tx.date));
    if (!row) continue;
    if (tx.type === "INCOME") row.income += tx.amount;
    else if (tx.type === "EXPENSE") row.expense += tx.amount;
  }
  return [...rows.values()];
}
