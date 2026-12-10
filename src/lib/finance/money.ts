/**
 * Para yardımcıları. Uygulama içinde tüm tutarlar kuruş cinsinden tam sayıdır.
 */

const numberFormatter = new Intl.NumberFormat("tr-TR", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** 125050 → "1.250,50 ₺" */
export function formatTRY(kurus: number): string {
  const sign = kurus < 0 ? "-" : "";
  return `${sign}${numberFormatter.format(Math.abs(kurus) / 100)} ₺`;
}

/** Grafik eksenleri için kısa gösterim: 125000 → "1,3 B ₺" */
export function formatTRYCompact(kurus: number): string {
  return `${new Intl.NumberFormat("tr-TR", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(kurus / 100)} ₺`;
}

/** Form alanı için: 125050 → "1250,50" */
export function kurusToInput(kurus: number): string {
  return (kurus / 100).toFixed(2).replace(".", ",");
}

/**
 * Kullanıcının yazdığı tutarı kuruşa çevirir. Geçersizse null döner.
 * Kabul edilen biçimler: "1.250,50", "1250,5", "1250.50", "1250", "₺ 1.250"
 * Kural: virgül varsa ondalık ayırıcıdır ve noktalar binlik ayırıcıdır.
 * Virgül yoksa "1.250" / "12.500.000" gibi 3 haneli gruplar binlik kabul edilir,
 * diğer durumlarda nokta ondalık ayırıcıdır ("12.5").
 */
export function parseTRY(input: string): number | null {
  let s = input.replace(/[₺\s]/g, "").replace(/TL$/i, "");
  if (s === "" || s.startsWith("-")) return null;

  if (s.includes(",")) {
    if (s.split(",").length > 2) return null;
    if (!/^\d{1,3}(\.\d{3})*(,\d*)?$|^\d+(,\d*)?$/.test(s)) return null;
    s = s.replace(/\./g, "").replace(",", ".");
  } else if (/^\d{1,3}(\.\d{3})+$/.test(s)) {
    s = s.replace(/\./g, "");
  }

  if (!/^\d+(\.\d*)?$/.test(s)) return null;
  const [whole, frac = ""] = s.split(".");
  if (frac.length > 2) return null;
  const kurus = Number(whole) * 100 + Number(frac.padEnd(2, "0") || "0");
  return Number.isSafeInteger(kurus) ? kurus : null;
}
