import { describe, expect, it } from "vitest";
import { formatTRY, kurusToInput, parseTRY } from "@/lib/finance/money";

describe("formatTRY", () => {
  it("Türkçe biçimde gösterir", () => {
    expect(formatTRY(125050)).toBe("1.250,50 ₺");
    expect(formatTRY(0)).toBe("0,00 ₺");
    expect(formatTRY(5)).toBe("0,05 ₺");
    expect(formatTRY(123456789)).toBe("1.234.567,89 ₺");
  });

  it("negatif tutarlarda eksi işareti koyar", () => {
    expect(formatTRY(-125050)).toBe("-1.250,50 ₺");
  });
});

describe("parseTRY", () => {
  it.each([
    ["1.250,50", 125050],
    ["1250,5", 125050],
    ["1250.50", 125050],
    ["1250", 125000],
    ["1.250", 125000],
    ["12.500.000", 1250000000],
    ["12.5", 1250],
    ["0,99", 99],
    ["₺ 1.250,50", 125050],
    ["45 TL", 4500],
  ])("%s → %d kuruş", (input, expected) => {
    expect(parseTRY(input)).toBe(expected);
  });

  // "1,234": virgül ondalık ayırıcıdır, kuruş 3 haneli olamaz
  it.each(["", "abc", "-5", "1,2,3", "1.25,5.0", "1,234", "10,555"])(
    "geçersiz girdi: %s",
    (input) => {
      expect(parseTRY(input)).toBeNull();
    },
  );

  it("kurusToInput ile tersine çevrilebilir", () => {
    expect(parseTRY(kurusToInput(125050))).toBe(125050);
  });
});
