import { expect, test } from "@playwright/test";
import { registerNewUser } from "./helpers";

test("İngilizce arayüz: dil değiştir, İngilizce biçimle işlem ekle", async ({ page }) => {
  await registerNewUser(page);

  await page.getByRole("button", { name: "Switch to English" }).click();
  await expect(page.getByRole("heading", { name: "Monthly overview" })).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.getByTestId("summary-expense")).toHaveText("₺0.00");

  // İngilizce sayı biçimi ve çevrilmiş hazır kategori adı
  await page.getByRole("button", { name: "Add transaction" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Amount (₺)").fill("1,250.50");
  await dialog.getByRole("combobox", { name: "Category" }).click();
  await page.getByRole("option", { name: "Food", exact: true }).click();
  await dialog.getByLabel("Description (optional)").fill("Lunch");
  await dialog.getByRole("button", { name: "Save" }).click();
  await expect(page.getByText("Transaction added")).toBeVisible();
  await expect(page.getByTestId("summary-expense")).toHaveText("₺1,250.50");

  // Doğrulama hataları da İngilizce
  await page.getByRole("button", { name: "Add transaction" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Save" }).click();
  await expect(page.getByRole("dialog").getByText("Amount is required")).toBeVisible();
  await page.keyboard.press("Escape");

  // Seçim kalıcıdır; Türkçeye geri dönülebilir
  await page.reload();
  await expect(page.getByRole("heading", { name: "Monthly overview" })).toBeVisible();
  await page.getByRole("button", { name: "Türkçeye geç" }).click();
  await expect(page.getByRole("heading", { name: "Aylık özet" })).toBeVisible();
  await expect(page.getByTestId("summary-expense")).toHaveText("1.250,50 ₺");
});
