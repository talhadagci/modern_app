import type { Db } from "@/lib/db-client";
import type { CategoryInput } from "@/lib/validations/category";
import { DomainError } from "../errors";

const collator = new Intl.Collator("tr-TR");

/** Türkçe alfabeye göre sıralı; "Diğer" her zaman en sonda. */
export async function listCategories(db: Db, userId: string) {
  const categories = await db.category.findMany({
    where: { userId },
    include: { _count: { select: { transactions: true } } },
  });
  const rank = (name: string) => (name === "Diğer" ? 1 : 0);
  return categories.sort(
    (a, b) =>
      a.type.localeCompare(b.type) ||
      rank(a.name) - rank(b.name) ||
      collator.compare(a.name, b.name),
  );
}

async function ensureUniqueName(
  db: Db,
  userId: string,
  name: string,
  type: string,
  exceptId?: string,
) {
  const clash = await db.category.findFirst({
    where: { userId, name, type, NOT: exceptId ? { id: exceptId } : undefined },
    select: { id: true },
  });
  if (clash) throw new DomainError("Bu isimde bir kategori zaten var");
}

export async function createCategory(db: Db, userId: string, input: CategoryInput) {
  await ensureUniqueName(db, userId, input.name, input.type);
  return db.category.create({ data: { ...input, userId } });
}

/** Ad ve rengi günceller. Tür, mevcut işlemleri bozmamak için değiştirilemez. */
export async function updateCategory(
  db: Db,
  userId: string,
  id: string,
  input: Pick<CategoryInput, "name" | "color">,
) {
  const current = await db.category.findFirst({ where: { id, userId } });
  if (!current) throw new DomainError("Kategori bulunamadı");
  await ensureUniqueName(db, userId, input.name, current.type, id);
  return db.category.update({ where: { id }, data: { name: input.name, color: input.color } });
}

export async function deleteCategory(db: Db, userId: string, id: string) {
  const category = await db.category.findFirst({
    where: { id, userId },
    include: { _count: { select: { transactions: true } } },
  });
  if (!category) throw new DomainError("Kategori bulunamadı");
  if (category._count.transactions > 0) {
    throw new DomainError(
      `Bu kategoride ${category._count.transactions} işlem var. Önce işlemleri başka bir kategoriye taşıyın veya silin.`,
    );
  }
  await db.category.delete({ where: { id } });
}
