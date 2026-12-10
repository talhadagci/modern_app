import bcrypt from "bcryptjs";
import type { Db } from "@/lib/db-client";
import { DEFAULT_CATEGORIES } from "@/lib/categories/defaults";
import { DomainError } from "../errors";

const DUMMY_HASH = "$2b$10$CwTycUXWue0Thq9StjUM0uJ8.Qn1pY0E7JqV2N4xH8yQe1o2bJ6Ty";

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 10);
}

/** Kullanıcıyı oluşturur ve hazır kategorileri hesabına kopyalar. */
export async function createUser(db: Db, input: { name: string; email: string; password: string }) {
  const exists = await db.user.findUnique({ where: { email: input.email }, select: { id: true } });
  if (exists) throw new DomainError("Bu e-posta adresiyle kayıtlı bir hesap zaten var");

  const passwordHash = await hashPassword(input.password);
  return db.user.create({
    data: {
      name: input.name,
      email: input.email,
      passwordHash,
      categories: {
        create: DEFAULT_CATEGORIES.map((c) => ({ ...c, isDefault: true })),
      },
    },
    select: { id: true, name: true, email: true },
  });
}

/** E-posta ve şifre doğruysa kullanıcıyı, değilse null döndürür. */
export async function verifyCredentials(db: Db, email: string, password: string) {
  const user = await db.user.findUnique({ where: { email } });
  if (!user) {
    // Zamanlama farkıyla e-posta varlığı anlaşılmasın diye yine de hash karşılaştır
    await bcrypt.compare(password, DUMMY_HASH);
    return null;
  }
  const ok = await bcrypt.compare(password, user.passwordHash);
  return ok ? { id: user.id, name: user.name, email: user.email } : null;
}
