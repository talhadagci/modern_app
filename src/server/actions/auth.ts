"use server";

import { AuthError } from "next-auth";
import { signIn, signOut } from "@/auth";
import { db } from "@/lib/db";
import { loginSchema, registerSchema } from "@/lib/validations/auth";
import { formErrors, formValues, type FormState } from "@/lib/validations/common";
import { createUser } from "@/server/repositories/users";
import { DomainError } from "@/server/errors";

export async function loginAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = loginSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return formErrors(parsed.error, formData);

  try {
    await signIn("credentials", { ...parsed.data, redirectTo: "/" });
    return { ok: true };
  } catch (error) {
    if (error instanceof AuthError) {
      return { ok: false, message: "E-posta veya şifre hatalı", values: formValues(formData) };
    }
    throw error; // başarılı girişte Next.js yönlendirmesi bir hata olarak fırlatılır
  }
}

export async function registerAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = registerSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return formErrors(parsed.error, formData);

  try {
    await createUser(db, parsed.data);
  } catch (error) {
    if (error instanceof DomainError) {
      return { ok: false, errors: { email: [error.message] }, values: formValues(formData) };
    }
    throw error;
  }

  await signIn("credentials", {
    email: parsed.data.email,
    password: parsed.data.password,
    redirectTo: "/",
  });
  return { ok: true };
}

export async function logoutAction() {
  await signOut({ redirectTo: "/giris" });
}
