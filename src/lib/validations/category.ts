import { z } from "zod";
import { typeSchema } from "./common";

export const categorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, { error: "Kategori adı gerekli" })
    .max(30, { error: "Kategori adı en fazla 30 karakter olabilir" }),
  type: typeSchema,
  color: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/, { error: "Geçersiz renk" })
    .optional()
    .transform((v) => v ?? null),
});

export type CategoryInput = z.output<typeof categorySchema>;
