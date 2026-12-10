import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BudgetBar } from "@/components/budget/budget-bar";
import { CategoryPieChart } from "@/components/dashboard/category-pie-chart";
import { MonthlyBarChart } from "@/components/dashboard/monthly-bar-chart";
import { MonthSwitcher } from "@/components/dashboard/month-switcher";
import { SummaryCards } from "@/components/dashboard/summary-cards";
import { AddTransactionButton } from "@/components/transactions/add-transaction-button";
import { TransactionList } from "@/components/transactions/transaction-list";
import { getI18n } from "@/i18n/server";
import { currentMonthKey, isMonthKey } from "@/lib/finance/dates";
import { getDashboardData } from "@/server/dashboard";
import { requireUser } from "@/server/session";

export default async function DashboardPage({ searchParams }: PageProps<"/">) {
  const user = await requireUser();
  const { t, cat, locale } = await getI18n();
  const { ay } = await searchParams;
  const current = currentMonthKey();
  const month = isMonthKey(ay) && ay <= current ? ay : current;
  const data = await getDashboardData(user.id, month, locale);
  const alerts = data.budgets.filter((b) => b.state !== "ok");

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm text-muted-foreground">
            {t("dashboard.greeting", { name: user.name.split(" ")[0] })}
          </p>
          <h1 className="text-2xl font-semibold">{t("dashboard.title")}</h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <MonthSwitcher month={month} current={current} basePath="/" />
          <AddTransactionButton categories={data.categories} />
        </div>
      </div>

      <SummaryCards summary={data.summary} />

      {alerts.length > 0 && (
        <Card data-testid="budget-alerts">
          <CardHeader>
            <CardTitle className="text-base">{t("dashboard.budgetAlerts")}</CardTitle>
            <CardAction>
              <Button variant="link" asChild className="h-auto p-0">
                <Link href={month === current ? "/butce" : `/butce?ay=${month}`}>
                  {t("dashboard.goToBudget")}
                </Link>
              </Button>
            </CardAction>
          </CardHeader>
          <CardContent className="grid gap-4">
            {alerts.map((b) => (
              <BudgetBar key={b.categoryId} status={b} label={cat(b.name)} />
            ))}
          </CardContent>
        </Card>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t("dashboard.byCategory")}</CardTitle>
          </CardHeader>
          <CardContent>
            <CategoryPieChart data={data.byCategory} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t("dashboard.lastSixMonths")}</CardTitle>
          </CardHeader>
          <CardContent>
            <MonthlyBarChart data={data.monthly} />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">{t("dashboard.recent")}</CardTitle>
          <CardAction>
            <Button variant="link" asChild className="h-auto p-0">
              <Link href="/islemler">{t("dashboard.seeAll")}</Link>
            </Button>
          </CardAction>
        </CardHeader>
        <CardContent>
          <TransactionList
            transactions={data.recent}
            categories={data.categories}
            emptyText={t("dashboard.noTransactionsThisMonth")}
          />
        </CardContent>
      </Card>
    </div>
  );
}
