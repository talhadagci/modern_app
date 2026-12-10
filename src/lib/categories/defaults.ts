import type { TransactionType } from "@/lib/finance/types";

export interface DefaultCategory {
  name: string;
  type: TransactionType;
  color: string;
}

/** Her yeni kullanıcının hesabına kopyalanan hazır kategoriler. */
export const DEFAULT_CATEGORIES: readonly DefaultCategory[] = [
  // Giderler
  { name: "Yemek", type: "EXPENSE", color: "#f97316" },
  { name: "Market", type: "EXPENSE", color: "#eab308" },
  { name: "Ulaşım", type: "EXPENSE", color: "#3b82f6" },
  { name: "Kira", type: "EXPENSE", color: "#8b5cf6" },
  { name: "Faturalar", type: "EXPENSE", color: "#ef4444" },
  { name: "Eğlence", type: "EXPENSE", color: "#ec4899" },
  { name: "Eğitim", type: "EXPENSE", color: "#14b8a6" },
  { name: "Sağlık", type: "EXPENSE", color: "#22c55e" },
  { name: "Giyim", type: "EXPENSE", color: "#a855f7" },
  { name: "Abonelikler", type: "EXPENSE", color: "#06b6d4" },
  { name: "Diğer", type: "EXPENSE", color: "#64748b" },
  // Gelirler
  { name: "Burs", type: "INCOME", color: "#16a34a" },
  { name: "Maaş", type: "INCOME", color: "#059669" },
  { name: "Harçlık", type: "INCOME", color: "#65a30d" },
  { name: "Ek İş", type: "INCOME", color: "#0d9488" },
  { name: "Diğer", type: "INCOME", color: "#64748b" },
];

export const CATEGORY_COLORS = [
  "#ef4444",
  "#f97316",
  "#eab308",
  "#22c55e",
  "#14b8a6",
  "#06b6d4",
  "#3b82f6",
  "#8b5cf6",
  "#a855f7",
  "#ec4899",
  "#64748b",
  "#a16207",
] as const;
