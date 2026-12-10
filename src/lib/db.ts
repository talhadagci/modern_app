import "server-only";
import { createPrismaClient, type Db } from "./db-client";

// Geliştirme sırasında hot reload her seferinde yeni bağlantı açmasın diye
// istemci global nesnede saklanır.
const globalForPrisma = globalThis as unknown as { prisma?: Db };

export const db = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;
