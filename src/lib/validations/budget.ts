import { z } from "zod";
import { DEFAULT_LOCALE, type Locale } from "@/i18n/config";
import { amountSchema } from "./common";

/** Limit 0 ya da boş gönderilirse bütçe kaldırılır. */
export function createBudgetSchema(locale: Locale = DEFAULT_LOCALE) {
  return z.object({
    categoryId: z.string().min(1, { error: "errors.categoryRequired" }),
    monthlyLimit: z
      .string()
      .trim()
      .transform((v) => (v === "" ? "0" : v))
      .pipe(amountSchema({ allowZero: true, locale })),
  });
}

export const budgetSchema = createBudgetSchema();
