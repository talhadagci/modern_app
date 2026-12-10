import { localizeCategoryName } from "./categories";
import type { Locale } from "./config";
import { en } from "./dictionaries/en";
import { tr, type Dictionary } from "./dictionaries/tr";

const DICTIONARIES: Record<Locale, Dictionary> = { tr, en };

type Leaves<T, P extends string = ""> = {
  [K in keyof T & string]: T[K] extends string ? `${P}${K}` : Leaves<T[K], `${P}${K}.`>;
}[keyof T & string];

/** Sözlükteki tüm anahtarlar, ör. "dashboard.title". */
export type MessageKey = Leaves<Dictionary>;
export type MessageParams = Record<string, string | number>;

function lookup(dict: Dictionary, key: string): string | undefined {
  let node: unknown = dict;
  for (const part of key.split(".")) {
    if (node === null || typeof node !== "object") return undefined;
    node = (node as Record<string, unknown>)[part];
  }
  return typeof node === "string" ? node : undefined;
}

function interpolate(text: string, params?: MessageParams) {
  if (!params) return text;
  return text.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in params ? String(params[name]) : match,
  );
}

export interface Translator {
  locale: Locale;
  /** Arayüz metni: t("dashboard.title") */
  t: (key: MessageKey, params?: MessageParams) => string;
  /** Sunucudan gelen anahtar (ör. doğrulama hatası); bilinmiyorsa olduğu gibi döner. */
  msg: (key: string | undefined, params?: MessageParams) => string;
  /** Hazır kategori adlarını seçili dile çevirir. */
  cat: (name: string) => string;
  /** "1 transaction" / "3 transactions" */
  txCount: (count: number) => string;
}

export function createTranslator(locale: Locale): Translator {
  const dict = DICTIONARIES[locale];
  const msg = (key: string | undefined, params?: MessageParams) =>
    key ? interpolate(lookup(dict, key) ?? key, params) : "";
  return {
    locale,
    t: msg,
    msg,
    cat: (name) => localizeCategoryName(name, locale),
    txCount: (count) =>
      msg(count === 1 ? "common.transactionCountOne" : "common.transactionCount", { count }),
  };
}

export function hasMessage(locale: Locale, key: string) {
  return lookup(DICTIONARIES[locale], key) !== undefined;
}
