import { z } from "zod";
import { DEFAULT_LOCALE, type Locale } from "@/i18n/config";
import { amountSchema, daySchema, typeSchema } from "./common";

export function createTransactionSchema(locale: Locale = DEFAULT_LOCALE) {
  return z.object({
    type: typeSchema,
    amount: amountSchema({ locale }),
    categoryId: z
      .string({ error: "errors.categoryRequired" })
      .min(1, { error: "errors.categoryRequired" }),
    date: daySchema,
    description: z
      .string()
      .trim()
      .max(200, { error: "errors.descriptionTooLong" })
      .optional()
      .transform((v) => (v ? v : null)),
  });
}

export const transactionSchema = createTransactionSchema();

export type TransactionInput = z.output<typeof transactionSchema>;
