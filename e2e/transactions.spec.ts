import { expect, test } from "@playwright/test";
import { addTransaction, registerNewUser } from "./helpers";

test("kayıt ol → işlem ekle → dashboard'da gör → ara → çıkış yap", async ({ page }) => {
  await registerNewUser(page);

  // Yeni kullanıcının özeti boştur
  await expect(page.getByTestId("summary-expense")).toHaveText("0,00 ₺");

  await addTransaction(page, {
    type: "Gelir",
    amount: "4000",
    category: "Burs",
    description: "Burs ödemesi",
  });
  await addTransaction(page, { amount: "1.250,50", category: "Yemek", description: "Öğle yemeği" });

  await expect(page.getByTestId("summary-income")).toHaveText("4.000,00 ₺");
  await expect(page.getByTestId("summary-expense")).toHaveText("1.250,50 ₺");
  await expect(page.getByTestId("summary-net")).toHaveText("2.749,50 ₺");

  // İşlem listesinde Türkçe karakterle arama
  await page.getByRole("link", { name: "İşlemler", exact: true }).click();
  await page.getByLabel("Açıklamada ara").fill("ÖĞLE");
  await page.getByLabel("Açıklamada ara").press("Enter");
  await expect(page).toHaveURL(/q=%C3%96%C4%9ELE|q=ÖĞLE/);
  const list = page.getByTestId("transaction-list");
  await expect(list.getByRole("listitem")).toHaveCount(1);
  await expect(list).toContainText("Öğle yemeği");

  // Çıkış yapınca korumalı sayfalara erişilemez
  await page.getByRole("button", { name: "Hesap menüsü" }).click();
  await page.getByRole("menuitem", { name: "Çıkış yap" }).click();
  await expect(page).toHaveURL(/\/giris/);
  await page.goto("/islemler");
  await expect(page).toHaveURL(/\/giris/);
});
