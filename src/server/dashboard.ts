import "server-only";
import { db } from "@/lib/db";
import { buildBudgetReport } from "@/lib/finance/budget";
import { lastNMonths, monthRange, type MonthKey } from "@/lib/finance/dates";
import {
  calcSummary,
  expenseTotalsByCategory,
  filterByMonth,
  groupExpensesByCategory,
  monthlyComparison,
} from "@/lib/finance/summary";
import { listBudgets } from "@/server/repositories/budgets";
import { listTransactionsBetween } from "@/server/repositories/transactions";
import { getCategoryOptions } from "@/server/queries";

/** Dashboard için tüm veriyi tek seferde toplar; hesaplamalar saf fonksiyonlarda. */
export async function getDashboardData(userId: string, month: MonthKey) {
  const months = lastNMonths(month, 6);
  const { start } = monthRange(months[0]);
  const { end } = monthRange(month);

  const [transactions, categories, budgets] = await Promise.all([
    listTransactionsBetween(db, userId, start, end),
    getCategoryOptions(userId),
    listBudgets(db, userId),
  ]);

  const monthTxs = filterByMonth(transactions, month);
  const categoryName = new Map(categories.map((c) => [c.id, c.name]));

  return {
    categories,
    summary: calcSummary(monthTxs),
    byCategory: groupExpensesByCategory(monthTxs, categories),
    monthly: monthlyComparison(transactions, months),
    budgets: buildBudgetReport(budgets, expenseTotalsByCategory(monthTxs)).map((b) => ({
      ...b,
      name: categoryName.get(b.categoryId) ?? "Bilinmeyen",
    })),
    recent: monthTxs.slice(0, 5),
  };
}
