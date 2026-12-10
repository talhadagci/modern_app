import { z } from "zod";
import { typeSchema } from "./common";

export const categorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, { error: "errors.categoryNameRequired" })
    .max(30, { error: "errors.categoryNameTooLong" }),
  type: typeSchema,
  color: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/, { error: "errors.colorInvalid" })
    .optional()
    .transform((v) => v ?? null),
});

export type CategoryInput = z.output<typeof categorySchema>;
