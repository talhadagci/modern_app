import { z } from "zod";
import { amountSchema } from "./common";

/** Limit 0 ya da boş gönderilirse bütçe kaldırılır. */
export const budgetSchema = z.object({
  categoryId: z.string().min(1, { error: "Kategori gerekli" }),
  monthlyLimit: z
    .string()
    .trim()
    .transform((v) => (v === "" ? "0" : v))
    .pipe(amountSchema({ allowZero: true })),
});
