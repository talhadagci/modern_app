import type { Db } from "@/lib/db-client";
import { DomainError } from "../errors";

export function listBudgets(db: Db, userId: string) {
  return db.budget.findMany({ where: { userId } });
}

/** Limit 0 ise bütçeyi kaldırır, aksi halde oluşturur/günceller. */
export async function setBudget(db: Db, userId: string, categoryId: string, monthlyLimit: number) {
  const category = await db.category.findFirst({ where: { id: categoryId, userId } });
  if (!category) throw new DomainError("Kategori bulunamadı");
  if (category.type !== "EXPENSE")
    throw new DomainError("Bütçe yalnızca gider kategorilerine konabilir");

  if (monthlyLimit === 0) {
    await db.budget.deleteMany({ where: { categoryId, userId } });
    return null;
  }
  return db.budget.upsert({
    where: { categoryId },
    create: { userId, categoryId, monthlyLimit },
    update: { monthlyLimit },
  });
}
