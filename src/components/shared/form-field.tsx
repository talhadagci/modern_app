"use client";

import type { ReactNode } from "react";
import { Label } from "@/components/ui/label";
import { useI18n } from "@/i18n/client";

/** Sunucudan gelen hata anahtarını seçili dilde gösterir. */
export function FieldError({ id, messages }: { id: string; messages?: string[] }) {
  const { msg } = useI18n();
  if (!messages?.length) return null;
  return (
    <p id={id} className="text-sm text-destructive" role="alert">
      {msg(messages[0])}
    </p>
  );
}

/** Etiket + alan + hata mesajı */
export function FormField({
  id,
  label,
  errors,
  children,
}: {
  id: string;
  label: string;
  errors?: string[];
  children: ReactNode;
}) {
  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
      <FieldError id={`${id}-error`} messages={errors} />
    </div>
  );
}

/** Formun üstündeki genel hata kutusu */
export function FormMessage({
  state,
}: {
  state: { ok: boolean; message?: string; messageParams?: Record<string, string | number> };
}) {
  const { msg } = useI18n();
  if (!state.message || state.ok) return null;
  return (
    <p className="rounded-md bg-destructive/10 p-3 text-sm text-destructive" role="alert">
      {msg(state.message, state.messageParams)}
    </p>
  );
}
