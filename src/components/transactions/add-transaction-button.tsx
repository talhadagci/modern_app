"use client";

import { PlusIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TransactionFormDialog } from "./transaction-form-dialog";
import type { CategoryOption } from "./types";

export function AddTransactionButton({ categories }: { categories: CategoryOption[] }) {
  return (
    <TransactionFormDialog
      categories={categories}
      trigger={
        <Button>
          <PlusIcon /> İşlem ekle
        </Button>
      }
    />
  );
}
