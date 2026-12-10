export const TRANSACTION_TYPES = ["INCOME", "EXPENSE"] as const;
export type TransactionType = (typeof TRANSACTION_TYPES)[number];

export const TYPE_LABELS: Record<TransactionType, string> = {
  INCOME: "Gelir",
  EXPENSE: "Gider",
};

/** İş mantığı fonksiyonlarının ihtiyaç duyduğu en küçük işlem şekli. */
export interface TxLike {
  type: TransactionType | string;
  amount: number; // kuruş
  date: Date;
  categoryId: string;
}

export interface CategoryLike {
  id: string;
  name: string;
  color?: string | null;
}
