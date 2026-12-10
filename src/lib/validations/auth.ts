import { z } from "zod";

const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email({ error: "Geçerli bir e-posta adresi girin" }));

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, { error: "Şifre gerekli" }),
});

export const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, { error: "Ad en az 2 karakter olmalı" })
      .max(50, { error: "Ad en fazla 50 karakter olabilir" }),
    email: emailSchema,
    password: z
      .string()
      .min(8, { error: "Şifre en az 8 karakter olmalı" })
      .max(100, { error: "Şifre çok uzun" }),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    error: "Şifreler eşleşmiyor",
    path: ["confirmPassword"],
  });

export type RegisterInput = z.infer<typeof registerSchema>;
