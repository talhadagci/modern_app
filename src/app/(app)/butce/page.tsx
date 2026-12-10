import type { Metadata } from "next";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BudgetBar } from "@/components/budget/budget-bar";
import { BudgetLimitForm } from "@/components/budget/budget-limit-form";
import { CategoryDot } from "@/components/shared/category-dot";
import { MonthSwitcher } from "@/components/dashboard/month-switcher";
import { getI18n } from "@/i18n/server";
import { db } from "@/lib/db";
import { getBudgetStatus } from "@/lib/finance/budget";
import { currentMonthKey, isMonthKey, monthRange } from "@/lib/finance/dates";
import { formatTRY } from "@/lib/finance/money";
import { expenseTotalsByCategory } from "@/lib/finance/summary";
import { listBudgets } from "@/server/repositories/budgets";
import { listTransactionsBetween } from "@/server/repositories/transactions";
import { getCategoryOptions } from "@/server/queries";
import { requireUser } from "@/server/session";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t("nav.budget") };
}

export default async function BudgetPage({ searchParams }: PageProps<"/butce">) {
  const user = await requireUser();
  const { t, cat, locale } = await getI18n();
  const { ay } = await searchParams;
  const current = currentMonthKey();
  const month = isMonthKey(ay) && ay <= current ? ay : current;
  const { start, end } = monthRange(month);

  const [categories, budgets, transactions] = await Promise.all([
    getCategoryOptions(user.id),
    listBudgets(db, user.id),
    listTransactionsBetween(db, user.id, start, end),
  ]);

  const spent = expenseTotalsByCategory(transactions);
  const limits = new Map(budgets.map((b) => [b.categoryId, b.monthlyLimit]));
  const expenseCategories = categories
    .filter((c) => c.type === "EXPENSE")
    .map((c) => ({ ...c, label: cat(c.name) }));

  const totalLimit = budgets.reduce((sum, b) => sum + b.monthlyLimit, 0);
  const totalSpent = budgets.reduce((sum, b) => sum + (spent.get(b.categoryId) ?? 0), 0);

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">{t("budget.title")}</h1>
          <p className="text-sm text-muted-foreground">{t("budget.description")}</p>
        </div>
        <MonthSwitcher month={month} current={current} basePath="/butce" />
      </div>

      {budgets.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t("budget.total")}</CardTitle>
            <CardDescription>{t("budget.totalDescription")}</CardDescription>
          </CardHeader>
          <CardContent>
            <BudgetBar
              status={getBudgetStatus(totalSpent, totalLimit)}
              label={t("budget.allBudgets")}
            />
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent>
          <ul className="divide-y">
            {expenseCategories.map((c) => {
              const limit = limits.get(c.id) ?? null;
              const categorySpent = spent.get(c.id) ?? 0;
              return (
                <li
                  key={c.id}
                  className="grid gap-3 py-4 sm:grid-cols-[1fr_auto] sm:items-center sm:gap-6"
                  data-testid={`budget-${c.name}`}
                >
                  {limit ? (
                    <BudgetBar status={getBudgetStatus(categorySpent, limit)} label={c.label} />
                  ) : (
                    <div className="flex items-center justify-between gap-2 text-sm">
                      <span className="flex items-center gap-2 font-medium">
                        <CategoryDot color={c.color} />
                        {c.label}
                      </span>
                      <span className="text-muted-foreground">
                        {t("budget.thisMonth", { amount: formatTRY(categorySpent, locale) })}
                      </span>
                    </div>
                  )}
                  <BudgetLimitForm categoryId={c.id} categoryName={c.label} limit={limit} />
                </li>
              );
            })}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
