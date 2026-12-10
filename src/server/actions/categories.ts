"use server";

import { db } from "@/lib/db";
import { formErrors, type FormState } from "@/lib/validations/common";
import { categorySchema } from "@/lib/validations/category";
import { requireUser } from "@/server/session";
import { createCategory, deleteCategory, updateCategory } from "@/server/repositories/categories";
import { runMutation } from "./helpers";

export async function saveCategoryAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const parsed = categorySchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return formErrors(parsed.error, formData);

  const id = formData.get("id");
  if (typeof id === "string" && id) {
    return runMutation(() => updateCategory(db, user.id, id, parsed.data), "categories.updated");
  }
  return runMutation(() => createCategory(db, user.id, parsed.data), "categories.created");
}

export async function deleteCategoryAction(id: string): Promise<FormState> {
  const user = await requireUser();
  return runMutation(() => deleteCategory(db, user.id, id), "categories.deleted");
}
