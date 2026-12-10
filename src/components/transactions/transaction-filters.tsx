"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";
import { SearchIcon, XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useI18n } from "@/i18n/client";
import type { CategoryOption } from "./types";

const ALL = "hepsi";

/** Filtreler URL'de tutulur; böylece bağlantı paylaşılabilir ve geri tuşu çalışır. */
export function TransactionFilters({ categories }: { categories: CategoryOption[] }) {
  const { t, cat } = useI18n();
  const router = useRouter();
  const params = useSearchParams();
  const [pending, startTransition] = useTransition();

  function update(changes: Record<string, string | null>) {
    const next = new URLSearchParams(params);
    for (const [key, value] of Object.entries(changes)) {
      if (!value || value === ALL) next.delete(key);
      else next.set(key, value);
    }
    next.delete("goster");
    if (changes.tur !== undefined) next.delete("kategori"); // tür değişince kategori sıfırlanır
    startTransition(() => router.replace(`/islemler?${next.toString()}`, { scroll: false }));
  }

  const type = params.get("tur") ?? ALL;
  const visibleCategories = categories.filter(
    (c) => type === ALL || c.type === (type === "gelir" ? "INCOME" : "EXPENSE"),
  );
  const hasFilters = [...params.keys()].some((key) => key !== "goster");

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5" data-pending={pending || undefined}>
      <form
        className="relative sm:col-span-2 lg:col-span-5"
        role="search"
        onSubmit={(event) => {
          event.preventDefault();
          const q = new FormData(event.currentTarget).get("q");
          update({ q: typeof q === "string" ? q : null });
        }}
      >
        <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          name="q"
          key={params.get("q") ?? ""}
          defaultValue={params.get("q") ?? ""}
          placeholder={t("transactions.searchPlaceholder")}
          className="pl-9"
          aria-label={t("transactions.searchLabel")}
        />
      </form>

      <div className="grid gap-1.5">
        <Label htmlFor="filter-type">{t("transactions.type")}</Label>
        <Select value={type} onValueChange={(v) => update({ tur: v })}>
          <SelectTrigger id="filter-type" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>{t("common.all")}</SelectItem>
            <SelectItem value="gelir">{t("common.income")}</SelectItem>
            <SelectItem value="gider">{t("common.expense")}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid gap-1.5">
        <Label htmlFor="filter-category">{t("transactions.category")}</Label>
        <Select
          value={params.get("kategori") ?? ALL}
          onValueChange={(v) => update({ kategori: v })}
        >
          <SelectTrigger id="filter-category" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>{t("common.all")}</SelectItem>
            {visibleCategories.map((c) => (
              <SelectItem key={c.id} value={c.id}>
                {cat(c.name)}{" "}
                {type === ALL &&
                  `(${c.type === "INCOME" ? t("common.incomeLower") : t("common.expenseLower")})`}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid gap-1.5">
        <Label htmlFor="filter-from">{t("transactions.from")}</Label>
        <Input
          id="filter-from"
          type="date"
          value={params.get("baslangic") ?? ""}
          onChange={(e) => update({ baslangic: e.target.value })}
        />
      </div>

      <div className="grid gap-1.5">
        <Label htmlFor="filter-to">{t("transactions.to")}</Label>
        <Input
          id="filter-to"
          type="date"
          value={params.get("bitis") ?? ""}
          onChange={(e) => update({ bitis: e.target.value })}
        />
      </div>

      <div className="flex items-end">
        <Button
          variant="outline"
          className="w-full"
          disabled={!hasFilters}
          onClick={() => startTransition(() => router.replace("/islemler", { scroll: false }))}
        >
          <XIcon /> {t("transactions.clear")}
        </Button>
      </div>
    </div>
  );
}
