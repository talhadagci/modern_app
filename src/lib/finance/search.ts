/** Türkçe karakterlere duyarlı, büyük/küçük harf duyarsız metin araması. */
export function normalizeForSearch(text: string): string {
  return text.toLocaleLowerCase("tr-TR").normalize("NFC").trim();
}

export function matchesSearch(text: string | null | undefined, query: string): boolean {
  const q = normalizeForSearch(query);
  if (q === "") return true;
  return normalizeForSearch(text ?? "").includes(q);
}
