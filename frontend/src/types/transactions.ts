// Tipos TypeScript que espelham exatamente os schemas Pydantic do backend Python (schemas.py).
// Garantem autocomplete e evitam erros de digitação nos nomes dos campos vindos da API.

export type TransactionType = "deposit" | "expense";

// Formato completo retornado pela API (inclui id e created_at gerados pelo banco).
export interface Transaction {
  id: number;
  title: string;
  amount: number;
  type: TransactionType;
  category: string;
  transaction_date: string; // Formato ISO "YYYY-MM-DD"
  created_at: string; // Data/hora ISO gerada pelo banco
}

// Formato enviado ao backend na criação/edição (sem id e created_at).
export interface TransactionPayload {
  title: string;
  amount: number;
  type: TransactionType;
  category: string;
  transaction_date: string;
}

// Formato retornado pelo endpoint GET /transactions/summary para o dashboard.
export interface TransactionSummary {
  total_deposit: number;
  total_expense: number;
  balance: number;
  count: number;
  by_category: Record<string, number>; // Mapa {"Categoria": total_gasto}
}