import { describe, expect, it } from "vitest";
import {
  formatMonthLabel,
  isMonthKey,
  lastNMonths,
  monthRange,
  parseDay,
  shiftMonth,
  toMonthKey,
} from "@/lib/finance/dates";

describe("tarih yardımcıları", () => {
  it("ay anahtarını doğrular", () => {
    expect(isMonthKey("2026-12")).toBe(true);
    expect(isMonthKey("2026-13")).toBe(false);
    expect(isMonthKey("26-1")).toBe(false);
  });

  it("ay aralığını UTC olarak hesaplar", () => {
    const { start, end } = monthRange("2026-12");
    expect(start.toISOString()).toBe("2026-12-01T00:00:00.000Z");
    expect(end.toISOString()).toBe("2027-01-01T00:00:00.000Z");
  });

  it("ayları yıl sınırında kaydırır", () => {
    expect(shiftMonth("2026-01", -1)).toBe("2025-12");
    expect(shiftMonth("2026-12", 1)).toBe("2027-01");
  });

  it("son 6 ayı eskiden yeniye verir", () => {
    expect(lastNMonths("2026-03", 6)).toEqual([
      "2025-10",
      "2025-11",
      "2025-12",
      "2026-01",
      "2026-02",
      "2026-03",
    ]);
  });

  it("ay adını Türkçe yazar", () => {
    expect(formatMonthLabel("2026-12")).toBe("Aralık 2026");
  });

  it("geçersiz günleri reddeder", () => {
    expect(parseDay("2026-02-31")).toBeNull();
    expect(parseDay("2026-2-3")).toBeNull();
    expect(toMonthKey(parseDay("2026-02-28")!)).toBe("2026-02");
  });
});
