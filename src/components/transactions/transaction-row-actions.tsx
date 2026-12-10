"use client";

import { useState } from "react";
import { MoreVerticalIcon, PencilIcon, Trash2Icon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ConfirmDelete } from "@/components/shared/confirm-delete";
import { useI18n } from "@/i18n/client";
import { deleteTransactionAction } from "@/server/actions/transactions";
import { TransactionFormDialog } from "./transaction-form-dialog";
import type { CategoryOption, TransactionRow } from "./types";

export function TransactionRowActions({
  transaction,
  categories,
}: {
  transaction: TransactionRow;
  categories: CategoryOption[];
}) {
  const { t } = useI18n();
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" aria-label={t("transactions.options")}>
            <MoreVerticalIcon />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onSelect={() => setEditOpen(true)}>
            <PencilIcon /> {t("common.edit")}
          </DropdownMenuItem>
          <DropdownMenuItem variant="destructive" onSelect={() => setDeleteOpen(true)}>
            <Trash2Icon /> {t("common.delete")}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <TransactionFormDialog
        categories={categories}
        transaction={transaction}
        trigger={null}
        open={editOpen}
        onOpenChange={setEditOpen}
      />
      <ConfirmDelete
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title={t("transactions.deleteTitle")}
        description={t("transactions.deleteDescription")}
        onConfirm={() => deleteTransactionAction(transaction.id)}
      />
    </>
  );
}
