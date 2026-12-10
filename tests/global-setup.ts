import { execSync } from "node:child_process";
import { rmSync } from "node:fs";

export const TEST_DATABASE_URL = "file:./prisma/test.db";

/** Entegrasyon testleri için boş bir SQLite veritabanı hazırlar. */
export default function setup() {
  rmSync("prisma/test.db", { force: true });
  execSync("npx prisma migrate deploy", {
    env: { ...process.env, DATABASE_URL: TEST_DATABASE_URL },
    stdio: "ignore",
  });
  return () => rmSync("prisma/test.db", { force: true });
}
