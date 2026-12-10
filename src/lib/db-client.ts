import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "@/generated/prisma/client";

export type Db = PrismaClient;

/**
 * Prisma istemcisi oluşturur. PostgreSQL'e geçişte yalnızca bu dosyadaki
 * adaptör (@prisma/adapter-pg) ve schema.prisma'daki provider değişir.
 */
export function createPrismaClient(url = process.env.DATABASE_URL): Db {
  if (!url) throw new Error("DATABASE_URL tanımlı değil (.env.example dosyasına bakın)");
  return new PrismaClient({ adapter: new PrismaBetterSqlite3({ url }) });
}
