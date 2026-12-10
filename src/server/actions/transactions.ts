"use server";

import { db } from "@/lib/db";
import { formErrors, type FormState } from "@/lib/validations/common";
import { transactionSchema } from "@/lib/validations/transaction";
import { requireUser } from "@/server/session";
import {
  createTransaction,
  deleteTransaction,
  updateTransaction,
} from "@/server/repositories/transactions";
import { runMutation } from "./helpers";

export async function saveTransactionAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await requireUser();
  const parsed = transactionSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return formErrors(parsed.error, formData);

  const id = formData.get("id");
  if (typeof id === "string" && id) {
    return runMutation(() => updateTransaction(db, user.id, id, parsed.data), "İşlem güncellendi");
  }
  return runMutation(() => createTransaction(db, user.id, parsed.data), "İşlem eklendi");
}

export async function deleteTransactionAction(id: string): Promise<FormState> {
  const user = await requireUser();
  return runMutation(() => deleteTransaction(db, user.id, id), "İşlem silindi");
}
