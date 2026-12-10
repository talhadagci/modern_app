import "server-only";
import { db } from "@/lib/db";
import { listCategories } from "@/server/repositories/categories";

/** Formlarda kullanılan sade kategori listesi. */
export async function getCategoryOptions(userId: string) {
  const categories = await listCategories(db, userId);
  return categories.map(({ id, name, type, color }) => ({ id, name, type, color }));
}
