// @vitest-environment node
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createPrismaClient } from "@/lib/db-client";
import { createUser, verifyCredentials } from "@/server/repositories/users";
import {
  createTransaction,
  deleteTransaction,
  listTransactions,
  updateTransaction,
} from "@/server/repositories/transactions";
import { deleteCategory, listCategories } from "@/server/repositories/categories";
import { setBudget, listBudgets } from "@/server/repositories/budgets";
import { parseTransactionFilters } from "@/lib/validations/filters";
import { DEFAULT_CATEGORIES } from "@/lib/categories/defaults";
import { DomainError } from "@/server/errors";

const db = createPrismaClient("file:./prisma/test.db");
const day = (s: string) => new Date(`${s}T00:00:00.000Z`);

let ali: { id: string };
let ayse: { id: string };
let aliYemek: string;
let ayseYemek: string;
let aliTxId: string;

beforeAll(async () => {
  ali = await createUser(db, { name: "Ali", email: "ali@test.com", password: "sifre1234" });
  ayse = await createUser(db, { name: "Ayşe", email: "ayse@test.com", password: "sifre1234" });
  aliYemek = (await db.category.findFirstOrThrow({ where: { userId: ali.id, name: "Yemek" } })).id;
  ayseYemek = (await db.category.findFirstOrThrow({ where: { userId: ayse.id, name: "Yemek" } }))
    .id;

  const tx = await createTransaction(db, ali.id, {
    type: "EXPENSE",
    amount: 25000,
    categoryId: aliYemek,
    date: day("2026-12-05"),
    description: "Öğle yemeği",
  });
  aliTxId = tx.id;
});

afterAll(async () => {
  await db.$disconnect();
});

describe("kullanıcı hesabı", () => {
  it("kayıtta hazır kategoriler kopyalanır", async () => {
    const cats = await listCategories(db, ali.id);
    expect(cats).toHaveLength(DEFAULT_CATEGORIES.length);
  });

  it("aynı e-postayla ikinci kayıt reddedilir", async () => {
    await expect(
      createUser(db, { name: "Ali 2", email: "ali@test.com", password: "sifre1234" }),
    ).rejects.toBeInstanceOf(DomainError);
  });

  it("şifre doğrulaması çalışır", async () => {
    expect(await verifyCredentials(db, "ali@test.com", "sifre1234")).toMatchObject({ id: ali.id });
    expect(await verifyCredentials(db, "ali@test.com", "yanlis")).toBeNull();
    expect(await verifyCredentials(db, "yok@test.com", "sifre1234")).toBeNull();
  });
});

describe("veri izolasyonu: her kullanıcı yalnızca kendi verisini görür", () => {
  it("başkasının işlemleri listelenmez", async () => {
    const empty = parseTransactionFilters({});
    expect(await listTransactions(db, ali.id, empty)).toHaveLength(1);
    expect(await listTransactions(db, ayse.id, empty)).toHaveLength(0);
  });

  it("başkasının işlemi güncellenemez ve silinemez", async () => {
    await expect(
      updateTransaction(db, ayse.id, aliTxId, {
        type: "EXPENSE",
        amount: 1,
        categoryId: ayseYemek,
        date: day("2026-12-05"),
        description: null,
      }),
    ).rejects.toThrow("errors.transactionNotFound");
    await expect(deleteTransaction(db, ayse.id, aliTxId)).rejects.toThrow(
      "errors.transactionNotFound",
    );
    expect(await db.transaction.count({ where: { id: aliTxId } })).toBe(1);
  });

  it("başkasının kategorisine işlem eklenemez", async () => {
    await expect(
      createTransaction(db, ayse.id, {
        type: "EXPENSE",
        amount: 100,
        categoryId: aliYemek,
        date: day("2026-12-05"),
        description: null,
      }),
    ).rejects.toThrow("errors.categoryNotFound");
  });

  it("başkasının kategorisine bütçe konamaz ve silinemez", async () => {
    await expect(setBudget(db, ayse.id, aliYemek, 100000)).rejects.toThrow(
      "errors.categoryNotFound",
    );
    await expect(deleteCategory(db, ayse.id, aliYemek)).rejects.toThrow("errors.categoryNotFound");
  });
});

describe("iş kuralları", () => {
  it("kategori türü işlem türüyle uyuşmalı", async () => {
    await expect(
      createTransaction(db, ali.id, {
        type: "INCOME",
        amount: 100,
        categoryId: aliYemek,
        date: day("2026-12-05"),
        description: null,
      }),
    ).rejects.toThrow("errors.categoryTypeMismatch");
  });

  it("işlemi olan kategori silinemez", async () => {
    await expect(deleteCategory(db, ali.id, aliYemek)).rejects.toMatchObject({
      message: "errors.categoryHasTransactions",
      params: { count: 1 },
    });
  });

  it("açıklamada Türkçe karakterlerle arama yapılır", async () => {
    const rows = await listTransactions(db, ali.id, parseTransactionFilters({ q: "ÖĞLE" }));
    expect(rows).toHaveLength(1);
  });

  it("bütçe 0 yapılınca kaldırılır", async () => {
    await setBudget(db, ali.id, aliYemek, 400000);
    expect(await listBudgets(db, ali.id)).toHaveLength(1);
    await setBudget(db, ali.id, aliYemek, 0);
    expect(await listBudgets(db, ali.id)).toHaveLength(0);
  });
});
