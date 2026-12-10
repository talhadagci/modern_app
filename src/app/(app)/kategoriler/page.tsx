import type { Metadata } from "next";
import { PlusIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CategoryFormDialog } from "@/components/categories/category-form-dialog";
import { CategoryRow } from "@/components/categories/category-row";
import { INTL_LOCALE } from "@/i18n/config";
import { getI18n } from "@/i18n/server";
import { db } from "@/lib/db";
import { listCategories } from "@/server/repositories/categories";
import { requireUser } from "@/server/session";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t("categories.title") };
}

export default async function CategoriesPage() {
  const user = await requireUser();
  const { t, cat, locale } = await getI18n();
  const collator = new Intl.Collator(INTL_LOCALE[locale]);
  const categories = (await listCategories(db, user.id)).sort(
    (a, b) =>
      a.type.localeCompare(b.type) ||
      Number(a.name === "Diğer") - Number(b.name === "Diğer") ||
      collator.compare(cat(a.name), cat(b.name)),
  );

  const groups = [
    { type: "EXPENSE" as const, title: t("categories.expenseGroup") },
    { type: "INCOME" as const, title: t("categories.incomeGroup") },
  ];

  return (
    <div className="grid gap-6">
      <h1 className="text-2xl font-semibold">{t("categories.title")}</h1>
      <div className="grid gap-6 lg:grid-cols-2">
        {groups.map(({ type, title }) => (
          <Card key={type}>
            <CardHeader>
              <CardTitle className="text-base">{title}</CardTitle>
              <CardAction>
                <CategoryFormDialog
                  type={type}
                  trigger={
                    <Button size="sm" variant="outline">
                      <PlusIcon /> {t("categories.add")}
                    </Button>
                  }
                />
              </CardAction>
            </CardHeader>
            <CardContent>
              <ul className="divide-y">
                {categories
                  .filter((c) => c.type === type)
                  .map((c) => (
                    <CategoryRow
                      key={c.id}
                      category={{ id: c.id, name: c.name, type: c.type, color: c.color }}
                      isDefault={c.isDefault}
                      transactionCount={c._count.transactions}
                    />
                  ))}
              </ul>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
