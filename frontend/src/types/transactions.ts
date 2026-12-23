export type TransactionType = "deposit" | "expense";

export interface Transaction {
  id: number;
  title: string;
  amount: number;
  type: TransactionType;
  category: string;
  transaction_date: string; // ISO date string
  created_at: string; // ISO date string
}

export interface TransactionPayload {
  title: string;
  amount: number;
  type: TransactionType;
  category: string;
  transaction_date: string;
}

export interface TransactionSummary {
  total_deposit: number;
  total_expense: number;
  balance: number;
  count: number;
  by_category: Record<string, number>;
}