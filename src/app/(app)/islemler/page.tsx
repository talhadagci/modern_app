import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Amount } from "@/components/shared/amount";
import { AddTransactionButton } from "@/components/transactions/add-transaction-button";
import { TransactionFilters } from "@/components/transactions/transaction-filters";
import { TransactionList } from "@/components/transactions/transaction-list";
import { getI18n } from "@/i18n/server";
import { db } from "@/lib/db";
import { calcSummary } from "@/lib/finance/summary";
import { parseTransactionFilters } from "@/lib/validations/filters";
import { listTransactions } from "@/server/repositories/transactions";
import { getCategoryOptions } from "@/server/queries";
import { requireUser } from "@/server/session";

const PAGE_SIZE = 50;

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t("transactions.title") };
}

export default async function TransactionsPage({ searchParams }: PageProps<"/islemler">) {
  const user = await requireUser();
  const { t, txCount } = await getI18n();
  const params = await searchParams;
  const filters = parseTransactionFilters(params);
  const visible = Math.min(Math.max(Number(params.goster) || PAGE_SIZE, PAGE_SIZE), 5000);
  const [transactions, categories] = await Promise.all([
    listTransactions(db, user.id, filters),
    getCategoryOptions(user.id),
  ]);
  const summary = calcSummary(transactions);
  const isFiltered = Object.values(filters).some(Boolean);

  return (
    <div className="grid gap-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold">{t("transactions.title")}</h1>
        <AddTransactionButton categories={categories} />
      </div>

      <Card>
        <CardContent>
          <TransactionFilters categories={categories} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
          <CardTitle className="text-base">{txCount(transactions.length)}</CardTitle>
          <div className="flex gap-4 text-sm">
            <Amount value={summary.income} type="INCOME" />
            <Amount value={summary.expense} type="EXPENSE" />
          </div>
        </CardHeader>
        <CardContent>
          <TransactionList
            transactions={transactions.slice(0, visible)}
            categories={categories}
            emptyText={isFiltered ? t("transactions.emptyFiltered") : t("transactions.emptyFirst")}
          />
          {transactions.length > visible && (
            <div className="mt-4 flex justify-center">
              <Button variant="outline" asChild>
                <Link href={moreHref(params, visible + PAGE_SIZE)} scroll={false}>
                  {t("transactions.showMore", { count: transactions.length - visible })}
                </Link>
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function moreHref(params: Record<string, string | string[] | undefined>, count: number) {
  const next = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (typeof value === "string" && key !== "goster") next.set(key, value);
  }
  next.set("goster", String(count));
  return `/islemler?${next.toString()}`;
}
