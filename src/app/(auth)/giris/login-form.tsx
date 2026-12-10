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
import { loginAction } from "@/server/actions/auth";

export function LoginForm() {
  const { t } = useI18n();
  const [state, action, pending] = useActionState(loginAction, { ok: false });

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("auth.loginTitle")}</CardTitle>
        <CardDescription>{t("auth.loginDescription")}</CardDescription>
      </CardHeader>
      <form action={action} noValidate>
        <CardContent className="grid gap-4">
          <FormMessage state={state} />
          <FormField id="email" label={t("auth.email")} errors={state.errors?.email}>
            <Input
              id="email"
              name="email"
              defaultValue={state.values?.email}
              type="email"
              autoComplete="email"
              required
            />
          </FormField>
          <FormField id="password" label={t("auth.password")} errors={state.errors?.password}>
            <Input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
            />
          </FormField>
        </CardContent>
        <CardFooter className="mt-6 flex-col gap-3">
          <Button type="submit" className="w-full" disabled={pending}>
            {pending ? t("auth.loggingIn") : t("auth.login")}
          </Button>
          <p className="text-sm text-muted-foreground">
            {t("auth.noAccount")}{" "}
            <Link
              href="/kayit"
              className="font-medium text-foreground underline underline-offset-4"
            >
              {t("auth.registerLink")}
            </Link>
          </p>
        </CardFooter>
      </form>
    </Card>
  );
}
