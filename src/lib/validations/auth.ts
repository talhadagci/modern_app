import { z } from "zod";

const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email({ error: "errors.emailInvalid" }));

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, { error: "errors.passwordRequired" }),
});

export const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, { error: "errors.nameTooShort" })
      .max(50, { error: "errors.nameTooLong" }),
    email: emailSchema,
    password: z
      .string()
      .min(8, { error: "errors.passwordTooShort" })
      .max(100, { error: "errors.passwordTooLong" }),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    error: "errors.passwordMismatch",
    path: ["confirmPassword"],
  });

export type RegisterInput = z.infer<typeof registerSchema>;
