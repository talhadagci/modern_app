"use client";

import { PlusIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/i18n/client";
import { TransactionFormDialog } from "./transaction-form-dialog";
import type { CategoryOption } from "./types";

export function AddTransactionButton({ categories }: { categories: CategoryOption[] }) {
  const { t } = useI18n();
  return (
    <TransactionFormDialog
      categories={categories}
      trigger={
        <Button>
          <PlusIcon /> {t("transactions.add")}
        </Button>
      }
    />
  );
}
