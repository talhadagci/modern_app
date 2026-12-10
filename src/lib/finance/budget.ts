export type BudgetState = "ok" | "warning" | "exceeded";

/** Limitin bu oranına ulaşıldığında uyarı gösterilir. */
export const WARNING_RATIO = 0.8;

export interface BudgetStatus {
  state: BudgetState;
  spent: number;
  limit: number;
  remaining: number; // negatifse limit aşılmıştır
  percent: number; // gerçek oran (100'ü geçebilir), tam sayı
}

/**
 * Bütçe durumu:
 * - harcama < limitin %80'i → "ok"
 * - %80 ≤ harcama ≤ limit   → "warning"
 * - harcama > limit          → "exceeded"
 */
export function getBudgetStatus(spent: number, limit: number): BudgetStatus {
  const remaining = limit - spent;
  if (limit <= 0) {
    return {
      state: spent > 0 ? "exceeded" : "ok",
      spent,
      limit,
      remaining,
      percent: spent > 0 ? 100 : 0,
    };
  }
  const ratio = spent / limit;
  const state: BudgetState = ratio > 1 ? "exceeded" : ratio >= WARNING_RATIO ? "warning" : "ok";
  return { state, spent, limit, remaining, percent: Math.round(ratio * 100) };
}

export interface BudgetLike {
  categoryId: string;
  monthlyLimit: number;
}

export interface BudgetReportRow extends BudgetStatus {
  categoryId: string;
}

/** Her bütçe için o ayki harcamaya göre durum; en riskli olan en üstte. */
export function buildBudgetReport(
  budgets: readonly BudgetLike[],
  spentByCategory: ReadonlyMap<string, number>,
): BudgetReportRow[] {
  return budgets
    .map((b) => ({
      categoryId: b.categoryId,
      ...getBudgetStatus(spentByCategory.get(b.categoryId) ?? 0, b.monthlyLimit),
    }))
    .sort((a, b) => b.percent - a.percent);
}
