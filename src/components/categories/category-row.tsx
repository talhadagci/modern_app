"use client";

import { useState } from "react";
import { PencilIcon, Trash2Icon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CategoryDot } from "@/components/shared/category-dot";
import { ConfirmDelete } from "@/components/shared/confirm-delete";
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
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  return (
    <li className="flex items-center gap-3 py-2">
      <CategoryDot color={category.color} />
      <span className="flex-1 truncate">{category.name}</span>
      {isDefault && <Badge variant="secondary">Hazır</Badge>}
      <span className="w-16 text-right text-xs text-muted-foreground">
        {transactionCount} işlem
      </span>
      <Button
        variant="ghost"
        size="icon"
        aria-label={`${category.name} düzenle`}
        onClick={() => setEditOpen(true)}
      >
        <PencilIcon />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        aria-label={`${category.name} sil`}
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
        title={`"${category.name}" silinsin mi?`}
        description={
          transactionCount > 0
            ? `Bu kategoride ${transactionCount} işlem var. Önce işlemleri başka bir kategoriye taşımalısın.`
            : "Kategori kalıcı olarak silinecek."
        }
        onConfirm={() => deleteCategoryAction(category.id)}
      />
    </li>
  );
}
