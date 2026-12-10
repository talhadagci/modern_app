"use client";

import { useState } from "react";
import { PencilIcon, Trash2Icon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CategoryDot } from "@/components/shared/category-dot";
import { ConfirmDelete } from "@/components/shared/confirm-delete";
import { useI18n } from "@/i18n/client";
import { deleteCategoryAction } from "@/server/actions/categories";
import type { CategoryOption } from "@/components/transactions/types";
import { CategoryFormDialog } from "./category-form-dialog";

export function CategoryRow({
  category,
  isDefault,
  transactionCount,
}: {
  category: CategoryOption;
  isDefault: boolean;
  transactionCount: number;
}) {
  const { t, cat, txCount } = useI18n();
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const name = cat(category.name);

  return (
    <li className="flex items-center gap-3 py-2">
      <CategoryDot color={category.color} />
      <div className="min-w-0 flex-1">
        <p className="truncate">{name}</p>
        <p className="text-xs text-muted-foreground">{txCount(transactionCount)}</p>
      </div>
      {isDefault && <Badge variant="secondary">{t("categories.builtIn")}</Badge>}
      <Button
        variant="ghost"
        size="icon"
        aria-label={t("categories.editLabel", { name })}
        onClick={() => setEditOpen(true)}
      >
        <PencilIcon />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        aria-label={t("categories.deleteLabel", { name })}
        onClick={() => setDeleteOpen(true)}
      >
        <Trash2Icon />
      </Button>
      <CategoryFormDialog
        type={category.type as "INCOME" | "EXPENSE"}
        category={category}
        trigger={null}
        open={editOpen}
        onOpenChange={setEditOpen}
      />
      <ConfirmDelete
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title={t("categories.deleteTitle", { name })}
        description={
          transactionCount > 0
            ? t("categories.deleteBlocked", { count: transactionCount })
            : t("categories.deleteDescription")
        }
        onConfirm={() => deleteCategoryAction(category.id)}
      />
    </li>
  );
}
