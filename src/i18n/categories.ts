import type { Locale } from "./config";

/**
 * Hazır kategoriler veritabanında Türkçe adla saklanır. İngilizce arayüzde
 * bu adlar burada çevrilir; kullanıcının kendi verdiği adlar olduğu gibi kalır.
 */
const DEFAULT_CATEGORY_NAMES_EN: Record<string, string> = {
  Yemek: "Food",
  Market: "Groceries",
  Ulaşım: "Transport",
  Kira: "Rent",
  Faturalar: "Bills",
  Eğlence: "Entertainment",
  Eğitim: "Education",
  Sağlık: "Health",
  Giyim: "Clothing",
  Abonelikler: "Subscriptions",
  Diğer: "Other",
  Burs: "Scholarship",
  Maaş: "Salary",
  Harçlık: "Allowance",
  "Ek İş": "Side job",
};

export function localizeCategoryName(name: string, locale: Locale): string {
  return locale === "en" ? (DEFAULT_CATEGORY_NAMES_EN[name] ?? name) : name;
}
