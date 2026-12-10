"use client";

import { useActionState, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FormField, FormMessage } from "@/components/shared/form-field";
import { CategoryDot } from "@/components/shared/category-dot";
import { useI18n } from "@/i18n/client";
import { kurusToInput } from "@/lib/finance/money";
import { todayString, toDayString } from "@/lib/finance/dates";
import type { FormState } from "@/lib/validations/common";
import { saveTransactionAction } from "@/server/actions/transactions";
import type { CategoryOption, TransactionRow } from "./types";

type TxType = "INCOME" | "EXPENSE";

interface Props {
  categories: CategoryOption[];
  transaction?: TransactionRow;
  trigger: ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function TransactionFormDialog({
  categories,
  transaction,
  trigger,
  open,
  onOpenChange,
}: Props) {
  const { t } = useI18n();
  const [internalOpen, setInternalOpen] = useState(false);
  const isOpen = open ?? internalOpen;
  const setOpen = onOpenChange ?? setInternalOpen;

  return (
    <Dialog open={isOpen} onOpenChange={setOpen}>
      {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {transaction ? t("transactions.editTitle") : t("transactions.newTitle")}
          </DialogTitle>
          <DialogDescription>{t("transactions.formDescription")}</DialogDescription>
        </DialogHeader>
        {isOpen && (
          <TransactionForm
            categories={categories}
            transaction={transaction}
            onDone={() => setOpen(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

function TransactionForm({
  categories,
  transaction,
  onDone,
}: {
  categories: CategoryOption[];
  transaction?: TransactionRow;
  onDone: () => void;
}) {
  const { t, msg, cat, locale } = useI18n();
  const [type, setType] = useState<TxType>((transaction?.type as TxType) ?? "EXPENSE");
  const [categoryId, setCategoryId] = useState(transaction?.categoryId ?? "");

  const [state, formAction, pending] = useActionState(
    async (prev: FormState, formData: FormData) => {
      const result = await saveTransactionAction(prev, formData);
      if (result.ok) {
        toast.success(msg(result.message));
        onDone();
      }
      return result;
    },
    { ok: false },
  );

  const options = categories.filter((c) => c.type === type);
  const v = state.values;
  const e = state.errors;

  return (
    <form action={formAction} className="grid gap-4" noValidate>
      {transaction && <input type="hidden" name="id" value={transaction.id} />}
      <input type="hidden" name="type" value={type} />

      <Tabs
        value={type}
        onValueChange={(value) => {
          setType(value as TxType);
          setCategoryId("");
        }}
      >
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="EXPENSE" className="data-[state=active]:text-expense">
            {t("common.expense")}
          </TabsTrigger>
          <TabsTrigger value="INCOME" className="data-[state=active]:text-income">
            {t("common.income")}
          </TabsTrigger>
        </TabsList>
      </Tabs>

      <FormMessage state={state} />

      <FormField id="amount" label={t("transactions.amount")} errors={e?.amount}>
        <Input
          id="amount"
          name="amount"
          inputMode="decimal"
          placeholder={t("transactions.amountPlaceholder")}
          autoComplete="off"
          defaultValue={v?.amount ?? (transaction ? kurusToInput(transaction.amount, locale) : "")}
          aria-invalid={!!e?.amount}
          autoFocus
        />
      </FormField>

      <FormField id="categoryId" label={t("transactions.category")} errors={e?.categoryId}>
        <Select name="categoryId" value={categoryId} onValueChange={setCategoryId}>
          <SelectTrigger id="categoryId" className="w-full" aria-invalid={!!e?.categoryId}>
            <SelectValue placeholder={t("transactions.selectCategory")} />
          </SelectTrigger>
          <SelectContent>
            {options.map((c) => (
              <SelectItem key={c.id} value={c.id}>
                <CategoryDot color={c.color} />
                {cat(c.name)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FormField>

      <FormField id="date" label={t("transactions.date")} errors={e?.date}>
        <Input
          id="date"
          name="date"
          type="date"
          defaultValue={v?.date ?? (transaction ? toDayString(transaction.date) : todayString())}
          aria-invalid={!!e?.date}
        />
      </FormField>

      <FormField id="description" label={t("transactions.description")} errors={e?.description}>
        <Input
          id="description"
          name="description"
          maxLength={200}
          placeholder={t("transactions.descriptionPlaceholder")}
          defaultValue={v?.description ?? transaction?.description ?? ""}
        />
      </FormField>

      <DialogFooter>
        <Button type="submit" disabled={pending} className="w-full sm:w-auto">
          {pending ? t("common.saving") : t("common.save")}
        </Button>
      </DialogFooter>
    </form>
  );
}
