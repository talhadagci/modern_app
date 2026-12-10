"use client";

import { useTransition } from "react";
import { LanguagesIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/i18n/client";
import { setLocaleAction } from "@/i18n/actions";

/** Türkçe ↔ İngilizce geçişi. Seçim bir çerezde saklanır. */
export function LanguageSwitcher() {
  const { t, locale } = useI18n();
  const [pending, startTransition] = useTransition();
  const next = locale === "tr" ? "en" : "tr";

  return (
    <Button
      variant="ghost"
      size="sm"
      disabled={pending}
      aria-label={t("header.switchLanguage")}
      title={t("header.switchLanguage")}
      onClick={() => startTransition(() => setLocaleAction(next))}
    >
      <LanguagesIcon aria-hidden />
      <span lang={next}>{t("header.otherLanguageShort")}</span>
    </Button>
  );
}
