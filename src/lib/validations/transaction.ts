import { z } from "zod";
import { amountSchema, daySchema, typeSchema } from "./common";

export const transactionSchema = z.object({
  type: typeSchema,
  amount: amountSchema(),
  categoryId: z.string({ error: "Kategori seçin" }).min(1, { error: "Kategori seçin" }),
  date: daySchema,
  description: z
    .string()
    .trim()
    .max(200, { error: "Açıklama en fazla 200 karakter olabilir" })
    .optional()
    .transform((v) => (v ? v : null)),
});

export type TransactionInput = z.output<typeof transactionSchema>;
