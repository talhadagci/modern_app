import { expect, type Page } from "@playwright/test";

export async function registerNewUser(page: Page) {
  const email = `e2e-${Date.now()}-${Math.floor(Math.random() * 1e6)}@test.com`;
  await page.goto("/kayit");
  await page.getByLabel("Ad").fill("Test Kullanıcı");
  await page.getByLabel("E-posta").fill(email);
  await page.getByLabel("Şifre (en az 8 karakter)").fill("sifre1234");
  await page.getByLabel("Şifre tekrar").fill("sifre1234");
  await page.getByRole("button", { name: "Kayıt ol" }).click();
  await expect(page.getByRole("heading", { name: "Aylık özet" })).toBeVisible();
  return email;
}

export async function addTransaction(
  page: Page,
  tx: { type?: "Gelir" | "Gider"; amount: string; category: string; description: string },
) {
  await page.getByRole("button", { name: "İşlem ekle" }).first().click();
  const dialog = page.getByRole("dialog");
  if (tx.type === "Gelir") await dialog.getByRole("tab", { name: "Gelir" }).click();
  await dialog.getByLabel("Tutar (₺)").fill(tx.amount);
  await dialog.getByRole("combobox", { name: "Kategori" }).click();
  await page.getByRole("option", { name: tx.category, exact: true }).click();
  await dialog.getByLabel("Açıklama (isteğe bağlı)").fill(tx.description);
  await dialog.getByRole("button", { name: "Kaydet" }).click();
  await expect(page.getByText("İşlem eklendi")).toBeVisible();
  await expect(dialog).toBeHidden();
}
