export interface CategoryOption {
  id: string;
  name: string;
  type: string;
  color: string | null;
}

export interface TransactionRow {
  id: string;
  type: string;
  amount: number;
  date: Date;
  description: string | null;
  categoryId: string;
  category: { id: string; name: string; color: string | null };
}
