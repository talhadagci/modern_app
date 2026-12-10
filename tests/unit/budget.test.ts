import { describe, expect, it } from "vitest";
import { buildBudgetReport, getBudgetStatus } from "@/lib/finance/budget";

describe("getBudgetStatus", () => {
  it("%80'in altında normal", () => {
    expect(getBudgetStatus(79_99, 100_00).state).toBe("ok");
  });

  it("%80'e ulaşınca uyarı verir", () => {
    expect(getBudgetStatus(80_00, 100_00).state).toBe("warning");
    expect(getBudgetStatus(100_00, 100_00).state).toBe("warning");
  });

  it("limit aşılınca exceeded", () => {
    const s = getBudgetStatus(125_00, 100_00);
    expect(s.state).toBe("exceeded");
    expect(s.remaining).toBe(-25_00);
    expect(s.percent).toBe(125);
  });

  it("sıfır limitte harcama varsa aşılmış sayılır", () => {
    expect(getBudgetStatus(1, 0).state).toBe("exceeded");
    expect(getBudgetStatus(0, 0).state).toBe("ok");
  });
});

describe("buildBudgetReport", () => {
  it("en riskli bütçeyi en üste koyar", () => {
    const report = buildBudgetReport(
      [
        { categoryId: "yemek", monthlyLimit: 400000 },
        { categoryId: "eglence", monthlyLimit: 100000 },
        { categoryId: "ulasim", monthlyLimit: 100000 },
      ],
      new Map([
        ["yemek", 340000],
        ["eglence", 120000],
      ]),
    );
    expect(report.map((r) => [r.categoryId, r.state])).toEqual([
      ["eglence", "exceeded"],
      ["yemek", "warning"],
      ["ulasim", "ok"],
    ]);
  });
});
