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
import { FormField, FormMessage } from "@/components/shared/form-field";
import { useI18n } from "@/i18n/client";
import { registerAction } from "@/server/actions/auth";

export function RegisterForm() {
  const { t } = useI18n();
  const [state, action, pending] = useActionState(registerAction, { ok: false });
  const e = state.errors;

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("auth.registerTitle")}</CardTitle>
        <CardDescription>{t("auth.registerDescription")}</CardDescription>
      </CardHeader>
      <form action={action} noValidate>
        <CardContent className="grid gap-4">
          <FormMessage state={state} />
          <FormField id="name" label={t("auth.name")} errors={e?.name}>
            <Input
              id="name"
              name="name"
              defaultValue={state.values?.name}
              autoComplete="name"
              required
            />
          </FormField>
          <FormField id="email" label={t("auth.email")} errors={e?.email}>
            <Input
              id="email"
              name="email"
              defaultValue={state.values?.email}
              type="email"
              autoComplete="email"
              required
            />
          </FormField>
          <FormField id="password" label={t("auth.passwordWithHint")} errors={e?.password}>
            <Input
              id="password"
              name="password"
              type="password"
              autoComplete="new-password"
              required
            />
          </FormField>
          <FormField
            id="confirmPassword"
            label={t("auth.confirmPassword")}
            errors={e?.confirmPassword}
          >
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
            {pending ? t("auth.registering") : t("auth.register")}
          </Button>
          <p className="text-sm text-muted-foreground">
            {t("auth.haveAccount")}{" "}
            <Link
              href="/giris"
              className="font-medium text-foreground underline underline-offset-4"
            >
              {t("auth.loginLink")}
            </Link>
          </p>
        </CardFooter>
      </form>
    </Card>
  );
}
