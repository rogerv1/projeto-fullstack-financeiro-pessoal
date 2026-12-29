// Camada centralizada de comunicação HTTP com a API Python (FastAPI).
// Centralizar aqui evita espalhar URLs e chamadas fetch pelos componentes.

import { Transaction, TransactionSummary } from "@/types/transactions";

// Lê o endereço do backend do .env.local (com fallback local caso a variável não esteja definida).
const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000";

interface FilterParams {
    month?: number;
    year?: number;
    type?: "deposit" | "expense";
    category?: string;
}

// Converte os filtros preenchidos em query string (ex: "?month=12&year=2026").
function buildQuery(params?: FilterParams): string {
    if (!params) return "";
    const search = new URLSearchParams();

    if (params.month) search.set("month", params.month.toString());
    if (params.year) search.set("year", params.year.toString());
    if (params.type) search.set("type", params.type);
    if (params.category) search.set("category", params.category);

    const query = search.toString();
    return query ? `?${query}` : "";
}

// Busca a lista de transações. cache: "no-store" garante dados sempre frescos do banco.
export async function getTransactions(params?: FilterParams): Promise<Transaction[]> {
    const res = await fetch(`${API_URL}/transactions${buildQuery(params)}`, {
        cache: "no-store",
    });
    if (!res.ok) {
        throw new Error("Erro ao buscar transações na API Python");
    }
    return res.json();
}

// Busca o resumo financeiro (entradas, saídas, saldo e gastos por categoria) filtrado por mês/ano.
export async  function getSummary(params?: Pick<FilterParams, "month" | "year">): Promise<TransactionSummary> {
    const res = await fetch(`${API_URL}/transactions/summary${buildQuery(params)}`, {
        cache: "no-store",
    });
    if (!res.ok) {
        throw new Error("Erro ao buscar resumo financeiro");
    }

    return res.json();
}