import { Transaction, TransactionSummary } from "@/types/transactions";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000";

interface FilterParams {
    month?: number;
    year?: number;
    type?: "deposit" | "expense";
    category?: string;
}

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

export async function getTransactions(params?: FilterParams): Promise<Transaction[]> {
    const res = await fetch(`${API_URL}/transactions${buildQuery(params)}`, {
        cache: "no-store",
    });
    if (!res.ok) {
        throw new Error("Erro ao buscar transações na API Python");
    }
    return res.json();
}

export async  function getSummary(params?: Pick<FilterParams, "month" | "year">): Promise<TransactionSummary> {
    const res = await fetch(`${API_URL}/transactions/summary${buildQuery(params)}`, {
        cache: "no-store",
    });
    if (!res.ok) {
        throw new Error("Erro ao buscar resumo financeiro");
    }

    return res.json();
}