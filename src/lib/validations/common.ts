import { z } from "zod";
import { parseTRY } from "@/lib/finance/money";
import { parseDay } from "@/lib/finance/dates";
import { TRANSACTION_TYPES } from "@/lib/finance/types";
import { DEFAULT_LOCALE, type Locale } from "@/i18n/config";
import type { MessageParams } from "@/i18n/translator";

/*
 * Hata mesajları metin değil, çeviri anahtarıdır (ör. "errors.amountRequired").
 * Arayüz bunları seçili dilde gösterir (bkz. src/i18n/dictionaries).
 */

export const MAX_AMOUNT = 100_000_000_00; // 100 milyon ₺ (kuruş)

export const typeSchema = z.enum(TRANSACTION_TYPES, { error: "errors.typeInvalid" });

/** "1.250,50" (tr) veya "1,250.50" (en) gibi bir metni kuruşa çevirip doğrular. */
export function amountSchema({ allowZero = false, locale = DEFAULT_LOCALE as Locale } = {}) {
  return z
    .string({ error: "errors.amountRequired" })
    .trim()
    .min(1, { error: "errors.amountRequired" })
    .transform((value, ctx) => {
      const kurus = parseTRY(value, locale);
      if (kurus === null) {
        ctx.addIssue({ code: "custom", message: "errors.amountInvalid" });
        return z.NEVER;
      }
      if (!allowZero && kurus === 0) {
        ctx.addIssue({ code: "custom", message: "errors.amountZero" });
        return z.NEVER;
      }
      if (kurus > MAX_AMOUNT) {
        ctx.addIssue({ code: "custom", message: "errors.amountTooLarge" });
        return z.NEVER;
      }
      return kurus;
    });
}

export const daySchema = z.string({ error: "errors.dateInvalid" }).transform((value, ctx) => {
  const date = parseDay(value);
  if (!date) {
    ctx.addIssue({ code: "custom", message: "errors.dateInvalid" });
    return z.NEVER;
  }
  return date;
});

export type FieldErrors = Partial<Record<string, string[]>>;

/** Sunucu aksiyonlarının form durumuna döndürdüğü ortak tip. Mesajlar çeviri anahtarıdır. */
export interface FormState {
  ok: boolean;
  message?: string;
  messageParams?: MessageParams;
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
