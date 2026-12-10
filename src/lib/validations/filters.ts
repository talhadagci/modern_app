import { z } from "zod";
import { parseDay } from "@/lib/finance/dates";
import { TRANSACTION_TYPES } from "@/lib/finance/types";

const optionalDay = z
  .string()
  .optional()
  .transform((v) => (v ? parseDay(v) : null));

/**
 * İşlem listesi filtreleri URL'den okunur (?tur=gider&kategori=..&q=..&baslangic=..&bitis=..).
 * Geçersiz değerler hata vermek yerine yok sayılır.
 */
export const transactionFiltersSchema = z.object({
  type: z
    .string()
    .optional()
    .transform((v) => {
      const upper = v === "gelir" ? "INCOME" : v === "gider" ? "EXPENSE" : v;
      return (TRANSACTION_TYPES as readonly string[]).includes(upper ?? "")
        ? (upper as (typeof TRANSACTION_TYPES)[number])
        : null;
    }),
  categoryId: z
    .string()
    .optional()
    .transform((v) => v || null),
  q: z
    .string()
    .optional()
    .transform((v) => v?.trim().slice(0, 100) || null),
  from: optionalDay,
  to: optionalDay,
});

export type TransactionFilters = z.output<typeof transactionFiltersSchema>;

type SearchParams = Record<string, string | string[] | undefined>;

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export function parseTransactionFilters(params: SearchParams): TransactionFilters {
  return transactionFiltersSchema.parse({
    type: first(params.tur),
    categoryId: first(params.kategori),
    q: first(params.q),
    from: first(params.baslangic),
    to: first(params.bitis),
  });
}

/**
 * Prisma "where" nesnesi. userId her zaman eklenir: kullanıcı yalnızca kendi
 * işlemlerini görebilir. Açıklama araması Türkçe harfler için ayrıca
 * uygulama katmanında yapılır (bkz. matchesSearch).
 */
export function buildTransactionWhere(userId: string, f: TransactionFilters) {
  const date: { gte?: Date; lt?: Date } = {};
  if (f.from) date.gte = f.from;
  if (f.to) date.lt = new Date(f.to.getTime() + 24 * 60 * 60 * 1000); // bitiş günü dahil

  return {
    userId,
    ...(f.type ? { type: f.type } : {}),
    ...(f.categoryId ? { categoryId: f.categoryId } : {}),
    ...(f.from || f.to ? { date } : {}),
  };
}
