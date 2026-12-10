"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/shared/form-field";
import { registerAction } from "@/server/actions/auth";

export function RegisterForm() {
  const [state, action, pending] = useActionState(registerAction, { ok: false });
  const e = state.errors;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Kayıt ol</CardTitle>
        <CardDescription>Bursunu, harçlığını ve harcamalarını tek yerden takip et.</CardDescription>
      </CardHeader>
      <form action={action} noValidate>
        <CardContent className="grid gap-4">
          {state.message && (
            <p className="rounded-md bg-destructive/10 p-3 text-sm text-destructive" role="alert">
              {state.message}
            </p>
          )}
          <FormField id="name" label="Ad" errors={e?.name}>
            <Input
              id="name"
              name="name"
              defaultValue={state.values?.name}
              autoComplete="name"
              required
            />
          </FormField>
          <FormField id="email" label="E-posta" errors={e?.email}>
            <Input
              id="email"
              name="email"
              defaultValue={state.values?.email}
              type="email"
              autoComplete="email"
              required
            />
          </FormField>
          <FormField id="password" label="Şifre (en az 8 karakter)" errors={e?.password}>
            <Input
              id="password"
              name="password"
              type="password"
              autoComplete="new-password"
              required
            />
          </FormField>
          <FormField id="confirmPassword" label="Şifre tekrar" errors={e?.confirmPassword}>
            <Input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              autoComplete="new-password"
              required
            />
          </FormField>
        </CardContent>
        <CardFooter className="mt-6 flex-col gap-3">
          <Button type="submit" className="w-full" disabled={pending}>
            {pending ? "Hesap oluşturuluyor…" : "Kayıt ol"}
          </Button>
          <p className="text-sm text-muted-foreground">
            Zaten hesabın var mı?{" "}
            <Link
              href="/giris"
              className="font-medium text-foreground underline underline-offset-4"
            >
              Giriş yap
            </Link>
          </p>
        </CardFooter>
      </form>
    </Card>
  );
}
