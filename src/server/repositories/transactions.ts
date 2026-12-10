import type { Db } from "@/lib/db-client";
import type { TransactionInput } from "@/lib/validations/transaction";
import { buildTransactionWhere, type TransactionFilters } from "@/lib/validations/filters";
import { matchesSearch } from "@/lib/finance/search";
import { DomainError } from "../errors";

const withCategory = {
  category: { select: { id: true, name: true, color: true } },
} as const;

export async function listTransactions(db: Db, userId: string, filters: TransactionFilters) {
  const rows = await db.transaction.findMany({
    where: buildTransactionWhere(userId, filters),
    include: withCategory,
    orderBy: [{ date: "desc" }, { createdAt: "desc" }],
  });
  // SQLite'ın LIKE'ı Türkçe harflerde büyük/küçük harf ayırt eder; aramayı burada yapıyoruz.
  return filters.q ? rows.filter((r) => matchesSearch(r.description, filters.q!)) : rows;
}

/** [start, end) aralığındaki işlemler (dashboard ve bütçe için). */
export function listTransactionsBetween(db: Db, userId: string, start: Date, end: Date) {
  return db.transaction.findMany({
    where: { userId, date: { gte: start, lt: end } },
    include: withCategory,
    orderBy: [{ date: "desc" }, { createdAt: "desc" }],
  });
}

async function assertCategory(db: Db, userId: string, categoryId: string, type: string) {
  const category = await db.category.findFirst({ where: { id: categoryId, userId } });
  if (!category) throw new DomainError("errors.categoryNotFound");
  if (category.type !== type) throw new DomainError("errors.categoryTypeMismatch");
}

export async function createTransaction(db: Db, userId: string, input: TransactionInput) {
  await assertCategory(db, userId, input.categoryId, input.type);
  return db.transaction.create({ data: { ...input, userId } });
}

export async function updateTransaction(
  db: Db,
  userId: string,
  id: string,
  input: TransactionInput,
) {
  const existing = await db.transaction.findFirst({ where: { id, userId }, select: { id: true } });
  if (!existing) throw new DomainError("errors.transactionNotFound");
  await assertCategory(db, userId, input.categoryId, input.type);
  return db.transaction.update({ where: { id }, data: input });
}

export async function deleteTransaction(db: Db, userId: string, id: string) {
  const { count } = await db.transaction.deleteMany({ where: { id, userId } });
  if (count === 0) throw new DomainError("errors.transactionNotFound");
}
