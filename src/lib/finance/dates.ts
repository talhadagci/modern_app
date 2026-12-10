import { DEFAULT_LOCALE, INTL_LOCALE, type Locale } from "@/i18n/config";

/**
 * Tarih yardımcıları.
 * İşlem tarihleri "gün" hassasiyetindedir ve UTC gece yarısı olarak saklanır
 * (ör. "2026-12-10" → 2026-12-10T00:00:00.000Z). Böylece sunucunun saat
 * diliminden bağımsız olarak ay sınırları her yerde aynı hesaplanır.
 */

export type MonthKey = `${number}-${string}`; // "2026-12"

const MONTH_RE = /^(\d{4})-(0[1-9]|1[0-2])$/;
const DAY_RE = /^(\d{4})-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;

export function isMonthKey(value: unknown): value is MonthKey {
  return typeof value === "string" && MONTH_RE.test(value);
}

export function toMonthKey(date: Date): MonthKey {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  return `${y}-${m}` as MonthKey;
}

/** Yerel saatle "bugün"ün ay anahtarı. */
export function currentMonthKey(now: Date = new Date()): MonthKey {
  return toMonthKey(parseDay(todayString(now))!);
}

/** Ayın başlangıcı (dahil) ve bir sonraki ayın başlangıcı (hariç). */
export function monthRange(key: MonthKey): { start: Date; end: Date } {
  const [y, m] = key.split("-").map(Number);
  return {
    start: new Date(Date.UTC(y, m - 1, 1)),
    end: new Date(Date.UTC(y, m, 1)),
  };
}

export function shiftMonth(key: MonthKey, delta: number): MonthKey {
  const [y, m] = key.split("-").map(Number);
  return toMonthKey(new Date(Date.UTC(y, m - 1 + delta, 1)));
}

/** Seçili ay dahil son n ayın anahtarları, eskiden yeniye. */
export function lastNMonths(key: MonthKey, n: number): MonthKey[] {
  return Array.from({ length: n }, (_, i) => shiftMonth(key, i - (n - 1)));
}

/** "2026-12" → "Aralık 2026" (tr) / "December 2026" (en) */
export function formatMonthLabel(key: MonthKey, locale: Locale = DEFAULT_LOCALE): string {
  return new Intl.DateTimeFormat(INTL_LOCALE[locale], {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(monthRange(key).start);
}

/** "2026-12" → "Ara" (tr) / "Dec" (en) */
export function formatMonthShort(key: MonthKey, locale: Locale = DEFAULT_LOCALE): string {
  return new Intl.DateTimeFormat(INTL_LOCALE[locale], {
    month: "short",
    timeZone: "UTC",
  }).format(monthRange(key).start);
}

/** "2026-12-10" → Date (UTC gece yarısı), geçersizse null */
export function parseDay(value: string): Date | null {
  const match = DAY_RE.exec(value);
  if (!match) return null;
  const [, y, m, d] = match.map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.getUTCDate() === d ? date : null; // 31 Şubat gibi tarihleri reddet
}

/** Date → "2026-12-10" */
export function toDayString(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** Yerel saat dilimine göre bugünün "YYYY-MM-DD" karşılığı. */
export function todayString(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** Date → "10 Ara 2026" (tr) / "10 Dec 2026" (en) */
export function formatDay(date: Date, locale: Locale = DEFAULT_LOCALE): string {
  return new Intl.DateTimeFormat(INTL_LOCALE[locale], {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}
