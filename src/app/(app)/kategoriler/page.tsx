import type { Metadata } from "next";
import { PlusIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CategoryFormDialog } from "@/components/categories/category-form-dialog";
import { CategoryRow } from "@/components/categories/category-row";
import { db } from "@/lib/db";
import { listCategories } from "@/server/repositories/categories";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "Kategoriler" };

export default async function CategoriesPage() {
  const user = await requireUser();
  const categories = await listCategories(db, user.id);

  const groups = [
    { type: "EXPENSE" as const, title: "Gider kategorileri" },
    { type: "INCOME" as const, title: "Gelir kategorileri" },
  ];

  return (
    <div className="grid gap-6">
      <h1 className="text-2xl font-semibold">Kategoriler</h1>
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
                      <PlusIcon /> Ekle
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
