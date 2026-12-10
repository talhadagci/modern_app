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
import { Label } from "@/components/ui/label";
import { FormField, FormMessage } from "@/components/shared/form-field";
import { useI18n } from "@/i18n/client";
import { CATEGORY_COLORS } from "@/lib/categories/defaults";
import type { FormState } from "@/lib/validations/common";
import { cn } from "@/lib/utils";
import { saveCategoryAction } from "@/server/actions/categories";
import type { CategoryOption } from "@/components/transactions/types";

export function CategoryFormDialog({
  type,
  category,
  trigger,
  open,
  onOpenChange,
}: {
  type: "INCOME" | "EXPENSE";
  category?: CategoryOption;
  trigger: ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}) {
  const { t } = useI18n();
  const [internalOpen, setInternalOpen] = useState(false);
  const isOpen = open ?? internalOpen;
  const setOpen = onOpenChange ?? setInternalOpen;

  return (
    <Dialog open={isOpen} onOpenChange={setOpen}>
      {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>
            {category
              ? t("categories.editTitle")
              : type === "INCOME"
                ? t("categories.newIncome")
                : t("categories.newExpense")}
          </DialogTitle>
          <DialogDescription>{t("categories.formDescription")}</DialogDescription>
        </DialogHeader>
        {isOpen && <CategoryForm type={type} category={category} onDone={() => setOpen(false)} />}
      </DialogContent>
    </Dialog>
  );
}

function CategoryForm({
  type,
  category,
  onDone,
}: {
  type: "INCOME" | "EXPENSE";
  category?: CategoryOption;
  onDone: () => void;
}) {
  const { t, msg } = useI18n();
  const [color, setColor] = useState<string>(category?.color ?? CATEGORY_COLORS[0]);
  const [state, action, pending] = useActionState(
    async (prev: FormState, formData: FormData) => {
      const result = await saveCategoryAction(prev, formData);
      if (result.ok) {
        toast.success(msg(result.message));
        onDone();
      }
      return result;
    },
    { ok: false },
  );

  return (
    <form action={action} className="grid gap-4" noValidate>
      {category && <input type="hidden" name="id" value={category.id} />}
      <input type="hidden" name="type" value={type} />
      <input type="hidden" name="color" value={color} />
      <FormMessage state={state} />
      {/* Ad, veritabanındaki haliyle düzenlenir (hazır kategoriler Türkçe saklanır). */}
      <FormField id="category-name" label={t("categories.name")} errors={state.errors?.name}>
        <Input
          id="category-name"
          name="name"
          maxLength={30}
          defaultValue={state.values?.name ?? category?.name ?? ""}
          autoFocus
        />
      </FormField>
      <div className="grid gap-2">
        <Label asChild>
          <span>{t("categories.color")}</span>
        </Label>
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={t("categories.color")}>
          {CATEGORY_COLORS.map((c) => (
            <button
              key={c}
              type="button"
              role="radio"
              aria-checked={color === c}
              aria-label={c}
              onClick={() => setColor(c)}
              className={cn(
                "size-8 rounded-full ring-offset-2 ring-offset-background transition",
                color === c && "ring-2 ring-foreground",
              )}
              style={{ backgroundColor: c }}
            />
          ))}
        </div>
      </div>
      <DialogFooter>
        <Button type="submit" disabled={pending} className="w-full sm:w-auto">
          {pending ? t("common.saving") : t("common.save")}
        </Button>
      </DialogFooter>
    </form>
  );
}
