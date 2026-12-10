import { z } from "zod";
import { parseTRY } from "@/lib/finance/money";
import { parseDay } from "@/lib/finance/dates";
import { TRANSACTION_TYPES } from "@/lib/finance/types";

export const MAX_AMOUNT = 100_000_000_00; // 100 milyon ₺ (kuruş)

export const typeSchema = z.enum(TRANSACTION_TYPES, { error: "Tür gelir veya gider olmalı" });

/** "1.250,50" gibi bir metni kuruşa çevirip doğrular. */
export function amountSchema({ allowZero = false } = {}) {
  return z
    .string({ error: "Tutar gerekli" })
    .trim()
    .min(1, { error: "Tutar gerekli" })
    .transform((value, ctx) => {
      const kurus = parseTRY(value);
      if (kurus === null) {
        ctx.addIssue({ code: "custom", message: "Geçerli bir tutar girin (ör. 1.250,50)" });
        return z.NEVER;
      }
      if (!allowZero && kurus === 0) {
        ctx.addIssue({ code: "custom", message: "Tutar sıfırdan büyük olmalı" });
        return z.NEVER;
      }
      if (kurus > MAX_AMOUNT) {
        ctx.addIssue({ code: "custom", message: "Tutar çok büyük" });
        return z.NEVER;
      }
      return kurus;
    });
}

export const daySchema = z.string({ error: "Tarih gerekli" }).transform((value, ctx) => {
  const date = parseDay(value);
  if (!date) {
    ctx.addIssue({ code: "custom", message: "Geçerli bir tarih seçin" });
    return z.NEVER;
  }
  return date;
});

export type FieldErrors = Partial<Record<string, string[]>>;

/** Sunucu aksiyonlarının form durumuna döndürdüğü ortak tip. */
export interface FormState {
  ok: boolean;
  message?: string;
  errors?: FieldErrors;
  /** Hata durumunda formun yeniden doldurulması için gönderilen değerler (şifreler hariç). */
  values?: Record<string, string>;
}

export function formValues(formData?: FormData): Record<string, string> | undefined {
  if (!formData) return undefined;
  const values: Record<string, string> = {};
  for (const [key, value] of formData) {
    if (typeof value === "string" && !/password/i.test(key) && !key.startsWith("$")) {
      values[key] = value;
    }
  }
  return values;
}

export function formErrors(error: z.ZodError, formData?: FormData): FormState {
  return {
    ok: false,
    errors: z.flattenError(error).fieldErrors as FieldErrors,
    values: formValues(formData),
  };
}
