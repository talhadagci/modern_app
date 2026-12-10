import { describe, expect, it } from "vitest";
import {
  calcSummary,
  expenseTotalsByCategory,
  filterByMonth,
  groupExpensesByCategory,
  monthlyComparison,
} from "@/lib/finance/summary";
import type { TxLike } from "@/lib/finance/types";

const d = (s: string) => new Date(`${s}T00:00:00.000Z`);

const txs: TxLike[] = [
  { type: "INCOME", amount: 350000, date: d("2026-12-01"), categoryId: "burs" },
  { type: "EXPENSE", amount: 750000, date: d("2026-12-02"), categoryId: "kira" },
  { type: "EXPENSE", amount: 25000, date: d("2026-12-05"), categoryId: "yemek" },
  { type: "EXPENSE", amount: 15000, date: d("2026-12-06"), categoryId: "yemek" },
  { type: "INCOME", amount: 500000, date: d("2026-11-15"), categoryId: "harclik" },
  { type: "EXPENSE", amount: 10000, date: d("2026-11-30"), categoryId: "yemek" },
];

describe("calcSummary", () => {
  it("gelir, gider ve net bakiyeyi hesaplar", () => {
    expect(calcSummary(filterByMonth(txs, "2026-12"))).toEqual({
      income: 350000,
      expense: 790000,
      net: -440000,
    });
  });

  it("boş listede sıfır döner", () => {
    expect(calcSummary([])).toEqual({ income: 0, expense: 0, net: 0 });
  });
});

describe("groupExpensesByCategory", () => {
  it("giderleri kategoriye göre toplar ve sıralar", () => {
    const result = groupExpensesByCategory(filterByMonth(txs, "2026-12"), [
      { id: "kira", name: "Kira", color: "#8b5cf6" },
      { id: "yemek", name: "Yemek", color: "#f97316" },
    ]);
    expect(result.map((r) => [r.name, r.total])).toEqual([
      ["Kira", 750000],
      ["Yemek", 40000],
    ]);
    expect(result[0].percent).toBeCloseTo(94.9, 1);
    expect(result[0].color).toBe("#8b5cf6");
  });

  it("gelirleri dahil etmez", () => {
    const result = groupExpensesByCategory(txs, []);
    expect(result.find((r) => r.categoryId === "burs")).toBeUndefined();
  });
});

describe("expenseTotalsByCategory", () => {
  it("kategori başına harcamayı verir", () => {
    const totals = expenseTotalsByCategory(txs);
    expect(totals.get("yemek")).toBe(50000);
    expect(totals.has("burs")).toBe(false);
  });
});

describe("monthlyComparison", () => {
  it("işlemi olmayan ayları sıfır gösterir", () => {
    const rows = monthlyComparison(txs, ["2026-10", "2026-11", "2026-12"]);
    expect(rows).toEqual([
      { month: "2026-10", label: "Eki", income: 0, expense: 0 },
      { month: "2026-11", label: "Kas", income: 500000, expense: 10000 },
      { month: "2026-12", label: "Ara", income: 350000, expense: 790000 },
    ]);
  });
});
