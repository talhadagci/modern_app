import "server-only";
import { revalidatePath } from "next/cache";
import type { MessageKey } from "@/i18n/translator";
import type { FormState } from "@/lib/validations/common";
import { DomainError } from "@/server/errors";

/** İş kuralı hatalarını form mesajına çevirir, başarıda sayfaları yeniler. */
export async function runMutation(
  fn: () => Promise<unknown>,
  successMessage: MessageKey,
): Promise<FormState> {
  try {
    await fn();
  } catch (error) {
    if (error instanceof DomainError) {
      return { ok: false, message: error.message, messageParams: error.params };
    }
    throw error;
  }
  revalidatePath("/", "layout");
  return { ok: true, message: successMessage };
}
