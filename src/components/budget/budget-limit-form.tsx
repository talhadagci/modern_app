"use client";

import { useActionState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FieldError } from "@/components/shared/form-field";
import { useI18n } from "@/i18n/client";
import { kurusToInput } from "@/lib/finance/money";
import type { FormState } from "@/lib/validations/common";
import { saveBudgetAction } from "@/server/actions/budgets";

export function BudgetLimitForm({
  categoryId,
  categoryName,
  limit,
}: {
  categoryId: string;
  categoryName: string;
  limit: number | null;
}) {
  const { t, msg, locale } = useI18n();
  const [state, action, pending] = useActionState(
    async (prev: FormState, formData: FormData) => {
      const result = await saveBudgetAction(prev, formData);
      if (result.ok) toast.success(msg(result.message));
      else if (result.message) toast.error(msg(result.message, result.messageParams));
      return result;
    },
    { ok: false },
  );

  const inputId = `limit-${categoryId}`;

  return (
    <form action={action} className="grid gap-1" noValidate>
      <input type="hidden" name="categoryId" value={categoryId} />
      <div className="flex gap-2">
        <Input
          id={inputId}
          name="monthlyLimit"
          inputMode="decimal"
          placeholder={t("budget.noLimit")}
          defaultValue={state.values?.monthlyLimit ?? (limit ? kurusToInput(limit, locale) : "")}
          aria-label={t("budget.limitLabel", { name: categoryName })}
          aria-invalid={!!state.errors?.monthlyLimit}
          className="w-32"
        />
        <Button type="submit" variant="outline" disabled={pending}>
          {pending ? "…" : t("common.save")}
        </Button>
      </div>
      <FieldError id={`${inputId}-error`} messages={state.errors?.monthlyLimit} />
    </form>
  );
}
