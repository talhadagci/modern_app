"use server";

import { db } from "@/lib/db";
import { getLocale } from "@/i18n/server";
import { formErrors, type FormState } from "@/lib/validations/common";
import { createBudgetSchema } from "@/lib/validations/budget";
import { requireUser } from "@/server/session";
import { setBudget } from "@/server/repositories/budgets";
import { runMutation } from "./helpers";

export async function saveBudgetAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const schema = createBudgetSchema(await getLocale());
  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return formErrors(parsed.error, formData);

  const { categoryId, monthlyLimit } = parsed.data;
  return runMutation(
    () => setBudget(db, user.id, categoryId, monthlyLimit),
    monthlyLimit === 0 ? "budget.removed" : "budget.saved",
  );
}
