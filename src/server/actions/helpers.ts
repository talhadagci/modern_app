import "server-only";
import { revalidatePath } from "next/cache";
import type { FormState } from "@/lib/validations/common";
import { DomainError } from "@/server/errors";

/** İş kuralı hatalarını form mesajına çevirir, başarıda sayfaları yeniler. */
export async function runMutation(
  fn: () => Promise<unknown>,
  successMessage: string,
): Promise<FormState> {
  try {
    await fn();
  } catch (error) {
    if (error instanceof DomainError) return { ok: false, message: error.message };
    throw error;
  }
  revalidatePath("/", "layout");
  return { ok: true, message: successMessage };
}
