import { defineConfig, devices } from "@playwright/test";

const PORT = 3100;
const isCI = !!process.env.CI;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  workers: 1,
  retries: isCI ? 1 : 0,
  reporter: isCI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    locale: "tr-TR",
    timezoneId: "Europe/Istanbul",
    trace: "retain-on-failure",
  },
  projects: [{ name: "mobil", use: { ...devices["Pixel 7"] } }],
  webServer: {
    // Testler ayrı ve her seferinde sıfırdan oluşturulan bir veritabanında çalışır.
    command: `rm -f prisma/e2e.db && npx prisma migrate deploy && npm run ${isCI ? "start" : "dev"} -- -p ${PORT}`,
    url: `http://localhost:${PORT}/giris`,
    reuseExistingServer: false,
    timeout: 180_000,
    env: {
      DATABASE_URL: "file:./prisma/e2e.db",
      AUTH_SECRET: process.env.AUTH_SECRET ?? "e2e-test-secret-e2e-test-secret-1234",
    },
  },
});
