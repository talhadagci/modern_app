/**
 * Para yardımcıları. Uygulama içinde tüm tutarlar kuruş cinsinden tam sayıdır.
 * Türkçe: 1.250,50 ₺ — İngilizce: ₺1,250.50
 */
import { DEFAULT_LOCALE, INTL_LOCALE, type Locale } from "@/i18n/config";

const formatters = new Map<Locale, Intl.NumberFormat>();
function numberFormatter(locale: Locale) {
  let f = formatters.get(locale);
  if (!f) {
    f = new Intl.NumberFormat(INTL_LOCALE[locale], {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    formatters.set(locale, f);
  }
  return f;
}

/** 125050 → "1.250,50 ₺" (tr) / "₺1,250.50" (en) */
export function formatTRY(kurus: number, locale: Locale = DEFAULT_LOCALE): string {
  const sign = kurus < 0 ? "-" : "";
  const number = numberFormatter(locale).format(Math.abs(kurus) / 100);
  return locale === "en" ? `${sign}₺${number}` : `${sign}${number} ₺`;
}

/** Grafik eksenleri için kısa gösterim: 1250000 → "12,5 B ₺" (tr) / "₺12.5K" (en) */
export function formatTRYCompact(kurus: number, locale: Locale = DEFAULT_LOCALE): string {
  const number = new Intl.NumberFormat(INTL_LOCALE[locale], {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(kurus / 100);
  return locale === "en" ? `₺${number}` : `${number} ₺`;
}

/** Form alanı için: 125050 → "1250,50" (tr) / "1250.50" (en) */
export function kurusToInput(kurus: number, locale: Locale = DEFAULT_LOCALE): string {
  const value = (kurus / 100).toFixed(2);
  return locale === "en" ? value : value.replace(".", ",");
}

/**
 * Kullanıcının yazdığı tutarı kuruşa çevirir. Geçersizse null döner.
 * Türkçe: virgül ondalık ayırıcıdır ("1.250,50"); virgül yoksa "1.250" gibi
 * 3 haneli gruplar binlik, diğer durumlarda nokta ondalık sayılır ("12.5").
 * İngilizce: virgül binlik, nokta ondalık ayırıcıdır ("1,250.50"); yalnızca
 * "12,5" gibi tek virgüllü yazımlar ondalık kabul edilir.
 */
export function parseTRY(input: string, locale: Locale = DEFAULT_LOCALE): number | null {
  let s = input.replace(/[₺\s]/g, "").replace(/TL$/i, "");
  if (s === "" || s.startsWith("-")) return null;

  if (locale === "en") {
    if (/^\d{1,3}(,\d{3})+(\.\d*)?$/.test(s)) s = s.replace(/,/g, "");
    else if (/^\d+,\d{1,2}$/.test(s)) s = s.replace(",", ".");
    else if (s.includes(",")) return null;
  } else if (s.includes(",")) {
    if (s.split(",").length > 2) return null;
    if (!/^\d{1,3}(\.\d{3})*(,\d*)?$|^\d+(,\d*)?$/.test(s)) return null;
    s = s.replace(/\./g, "").replace(",", ".");
  } else if (/^\d{1,3}(\.\d{3})+$/.test(s)) {
    s = s.replace(/\./g, "");
  }

  if (!/^\d+(\.\d*)?$/.test(s)) return null;
  const [whole, frac = ""] = s.split(".");
  if (frac.length > 2) return null;
  const kurus = Number(whole) * 100 + Number(frac.padEnd(2, "0") || "0");
  return Number.isSafeInteger(kurus) ? kurus : null;
}

/** Yüzde: 86 → "%86" (tr) / "86%" (en) */
export function formatPercent(value: number, locale: Locale = DEFAULT_LOCALE): string {
  const n = value.toLocaleString(INTL_LOCALE[locale]);
  return locale === "en" ? `${n}%` : `%${n}`;
}
