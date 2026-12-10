import { describe, expect, it } from "vitest";
import { localeFromAcceptLanguage } from "@/i18n/config";
import { en } from "@/i18n/dictionaries/en";
import { tr } from "@/i18n/dictionaries/tr";
import { createTranslator, hasMessage } from "@/i18n/translator";
import { formatMonthLabel, formatDay, parseDay } from "@/lib/finance/dates";
import { formatPercent, formatTRY, kurusToInput, parseTRY } from "@/lib/finance/money";
import { createTransactionSchema } from "@/lib/validations/transaction";
import { DEFAULT_CATEGORIES } from "@/lib/categories/defaults";

function leaves(obj: object, prefix = ""): [string, string][] {
  return Object.entries(obj).flatMap(([k, v]) =>
    typeof v === "string"
      ? [[`${prefix}${k}`, v] as [string, string]]
      : leaves(v, `${prefix}${k}.`),
  );
}

describe("sözlükler", () => {
  it("İngilizce sözlük Türkçeyle aynı anahtarlara sahip ve boş metin yok", () => {
    const trKeys = leaves(tr).map(([k]) => k);
    expect(leaves(en).map(([k]) => k)).toEqual(trKeys);
    for (const [key, value] of [...leaves(tr), ...leaves(en)]) {
      expect(value.trim(), key).not.toBe("");
    }
  });

  it("yer tutucular iki dilde de aynı", () => {
    const placeholders = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort();
    const enMap = new Map(leaves(en));
    for (const [key, value] of leaves(tr)) {
      expect(placeholders(enMap.get(key)!), key).toEqual(placeholders(value));
    }
  });

  it("şemaların kullandığı hata anahtarları sözlükte var", () => {
    const r = createTransactionSchema("en").safeParse({ type: "X", amount: "abc", date: "x" });
    for (const issue of r.error!.issues) {
      expect(hasMessage("en", issue.message), issue.message).toBe(true);
    }
  });
});

describe("çevirici", () => {
  it("parametreleri yerleştirir", () => {
    expect(createTranslator("en").t("dashboard.greeting", { name: "Ali" })).toBe("Hi Ali 👋");
    expect(createTranslator("tr").t("common.transactionCount", { count: 3 })).toBe("3 işlem");
    expect(createTranslator("en").txCount(1)).toBe("1 transaction");
    expect(createTranslator("en").txCount(2)).toBe("2 transactions");
  });

  it("bilinmeyen anahtarı olduğu gibi döndürür", () => {
    expect(createTranslator("en").msg("yok.boyle")).toBe("yok.boyle");
  });

  it("hazır kategori adlarını İngilizceye çevirir, özel adlara dokunmaz", () => {
    const { cat } = createTranslator("en");
    expect(cat("Yemek")).toBe("Food");
    expect(cat("Ek İş")).toBe("Side job");
    expect(cat("Kahve Fonu")).toBe("Kahve Fonu");
    expect(createTranslator("tr").cat("Yemek")).toBe("Yemek");
    for (const c of DEFAULT_CATEGORIES) expect(cat(c.name)).not.toBe(c.name);
  });

  it("tarayıcı diline göre varsayılan dili seçer", () => {
    expect(localeFromAcceptLanguage("en-US,en;q=0.9")).toBe("en");
    expect(localeFromAcceptLanguage("de-DE,en;q=0.5,tr;q=0.8")).toBe("tr");
    expect(localeFromAcceptLanguage("fr-FR")).toBe("tr");
    expect(localeFromAcceptLanguage(null)).toBe("tr");
  });
});

describe("İngilizce biçimler", () => {
  it("para", () => {
    expect(formatTRY(125050, "en")).toBe("₺1,250.50");
    expect(formatTRY(-500, "en")).toBe("-₺5.00");
    expect(kurusToInput(125050, "en")).toBe("1250.50");
    expect(formatPercent(86, "en")).toBe("86%");
    expect(formatPercent(86, "tr")).toBe("%86");
  });

  it.each([
    ["1,250.50", 125050],
    ["1250.5", 125050],
    ["12,500,000", 1250000000],
    ["12,5", 1250],
    ["₺ 45", 4500],
  ])("parseTRY(%s, en) → %d", (input, expected) => {
    expect(parseTRY(input, "en")).toBe(expected);
  });

  it.each(["1,25,0", "1.250,50", "abc"])("geçersiz: %s", (input) => {
    expect(parseTRY(input, "en")).toBeNull();
  });

  it("tarih", () => {
    expect(formatMonthLabel("2026-12", "en")).toBe("December 2026");
    expect(formatDay(parseDay("2026-12-10")!, "en")).toBe("10 Dec 2026");
  });
});
