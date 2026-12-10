import { expect, test } from "@playwright/test";
import { addTransaction, registerNewUser } from "./helpers";

test("bütçe aşılınca kırmızı gösterge çıkar", async ({ page }) => {
  await registerNewUser(page);

  await page.getByRole("link", { name: "Bütçe", exact: true }).click();
  const row = page.getByTestId("budget-Eğlence");
  await row.getByLabel("Eğlence aylık limiti (₺)").fill("500");
  await row.getByRole("button", { name: "Kaydet" }).click();
  await expect(page.getByText("Bütçe kaydedildi")).toBeVisible();
  await expect(row.locator("[data-state]")).toHaveAttribute("data-state", "ok");

  // %80 → uyarı
  await page.getByRole("link", { name: "Özet", exact: true }).click();
  await addTransaction(page, { amount: "420", category: "Eğlence", description: "Sinema" });
  const alerts = page.getByTestId("budget-alerts");
  await expect(alerts.locator('[data-state="warning"]')).toBeVisible();

  // limit aşımı → kırmızı
  await addTransaction(page, { amount: "180", category: "Eğlence", description: "Bowling" });
  await expect(alerts.locator('[data-state="exceeded"]')).toBeVisible();
  await expect(alerts).toContainText("Limit 100,00 ₺ aşıldı (%120)");

  await page.getByRole("link", { name: "Bütçe", exact: true }).click();
  await expect(row.locator("[data-state]")).toHaveAttribute("data-state", "exceeded");
});
