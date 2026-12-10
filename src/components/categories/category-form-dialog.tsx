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
import { FormField } from "@/components/shared/form-field";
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
              ? "Kategoriyi düzenle"
              : `Yeni ${type === "INCOME" ? "gelir" : "gider"} kategorisi`}
          </DialogTitle>
          <DialogDescription>Ad ve renk seç.</DialogDescription>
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
  const [color, setColor] = useState<string>(category?.color ?? CATEGORY_COLORS[0]);
  const [state, action, pending] = useActionState(
    async (prev: FormState, formData: FormData) => {
      const result = await saveCategoryAction(prev, formData);
      if (result.ok) {
        toast.success(result.message);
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
      {state.message && !state.ok && (
        <p className="rounded-md bg-destructive/10 p-3 text-sm text-destructive" role="alert">
          {state.message}
        </p>
      )}
      <FormField id="category-name" label="Ad" errors={state.errors?.name}>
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
          <span>Renk</span>
        </Label>
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Renk">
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
          {pending ? "Kaydediliyor…" : "Kaydet"}
        </Button>
      </DialogFooter>
    </form>
  );
}
