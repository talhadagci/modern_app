import { describe, expect, it } from "vitest";
import { registerSchema } from "@/lib/validations/auth";
import { transactionSchema } from "@/lib/validations/transaction";
import { budgetSchema } from "@/lib/validations/budget";
import { buildTransactionWhere, parseTransactionFilters } from "@/lib/validations/filters";
import { matchesSearch } from "@/lib/finance/search";

describe("transactionSchema", () => {
  it("geçerli formu kuruşa ve tarihe çevirir", () => {
    const r = transactionSchema.parse({
      type: "EXPENSE",
      amount: "1.250,50",
      categoryId: "c1",
      date: "2026-12-10",
      description: "  ",
    });
    expect(r.amount).toBe(125050);
    expect(r.date.toISOString()).toBe("2026-12-10T00:00:00.000Z");
    expect(r.description).toBeNull();
  });

  it("hata mesajı olarak çeviri anahtarı döner", () => {
    const r = transactionSchema.safeParse({
      type: "EXPENSE",
      amount: "0",
      categoryId: "",
      date: "2026-02-31",
    });
    expect(r.success).toBe(false);
    const messages = r.error!.issues.map((i) => i.message);
    expect(messages).toContain("errors.amountZero");
    expect(messages).toContain("errors.categoryRequired");
    expect(messages).toContain("errors.dateInvalid");
  });
});

describe("registerSchema", () => {
  it("şifre tekrarını kontrol eder", () => {
    const r = registerSchema.safeParse({
      name: "Ayşe",
      email: "AYSE@ornek.com ",
      password: "12345678",
      confirmPassword: "87654321",
    });
    expect(r.success).toBe(false);
    expect(r.error!.issues[0].path).toEqual(["confirmPassword"]);
  });

  it("e-postayı küçük harfe çevirir", () => {
    const r = registerSchema.parse({
      name: "Ayşe",
      email: " AYSE@Ornek.com",
      password: "12345678",
      confirmPassword: "12345678",
    });
    expect(r.email).toBe("ayse@ornek.com");
  });
});

describe("budgetSchema", () => {
  it("boş limiti 0 kabul eder (bütçeyi kaldırır)", () => {
    expect(budgetSchema.parse({ categoryId: "c", monthlyLimit: "" }).monthlyLimit).toBe(0);
    expect(budgetSchema.parse({ categoryId: "c", monthlyLimit: "4.000" }).monthlyLimit).toBe(
      400000,
    );
  });
});

describe("işlem filtreleri", () => {
  it("URL parametrelerini çözer, geçersizleri yok sayar", () => {
    const f = parseTransactionFilters({
      tur: "gider",
      kategori: "c1",
      q: "  kahve ",
      baslangic: "2026-12-01",
      bitis: "geçersiz",
    });
    expect(f).toMatchObject({ type: "EXPENSE", categoryId: "c1", q: "kahve", to: null });
    expect(f.from?.toISOString()).toBe("2026-12-01T00:00:00.000Z");
  });

  it("where her zaman userId içerir ve bitiş gününü dahil eder", () => {
    const where = buildTransactionWhere(
      "u1",
      parseTransactionFilters({ baslangic: "2026-12-01", bitis: "2026-12-31" }),
    );
    expect(where.userId).toBe("u1");
    expect(where.date?.lt?.toISOString()).toBe("2027-01-01T00:00:00.000Z");

    expect(buildTransactionWhere("u2", parseTransactionFilters({}))).toEqual({ userId: "u2" });
  });

  it("aramada Türkçe büyük/küçük harfleri eşler", () => {
    expect(matchesSearch("İstanbul kart dolumu", "istanbul")).toBe(true);
    expect(matchesSearch("ŞOK market", "şok")).toBe(true);
    expect(matchesSearch("Kahve", "çay")).toBe(false);
    expect(matchesSearch(null, "")).toBe(true);
  });
});
