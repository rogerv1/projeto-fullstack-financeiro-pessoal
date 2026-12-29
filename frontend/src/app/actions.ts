// Diretiva "use server": todas as funções deste arquivo são Server Actions.
// Elas rodam no servidor do Next.js, mas podem ser chamadas direto por formulários e botões no cliente.
"use server";

import { revalidatePath } from "next/cache";
import { TransactionPayload, TransactionType } from "../types/transactions";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000";

// Recebe os campos do formulário (FormData), valida, envia POST ao Python e revalida a tela.
export async function createTransactionAction(
    formData: FormData
): Promise<{ error?: string}> {
    // Extrai e converte os valores do formulário para o formato esperado pela API Python.
    const payload: TransactionPayload = {
        title: String(formData.get("title") ?? "").trim(),
        amount: Number(formData.get("amount")),
        type: formData.get("type") as TransactionType,
        category: String(formData.get("category") ?? "").trim(),
        transaction_date: String(formData.get("transaction_date") ?? ""),
    };

    // Validações rápidas antes de bater no backend para devolver feedback amigável.
    if (payload.title.length < 2) {
        return { error: "O título precisa ter pelo menos 2 caracteres." };
    }

    if (!payload.amount || payload.amount <= 0) {
        return { error: "O valor deve ser maior que zero." };
    }

    const res = await fetch(`${API_URL}/transactions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
    });

    if (!res.ok) {
        return { error: "Erro ao salvar transação no servidor Python." };
    }

    // Revalida o cache da página para o Server Component buscar os novos dados automaticamente.
    // (Atenção: o caminho aqui é a rota da página do Next.js — "/" para a Home.)
    revalidatePath("/transactions");
    return {};
}

// Exclui uma transação pelo ID no Python e força a Home ("/") a recarregar os dados atualizados.
export async function deleteTransactionAction(id: number): Promise<void> {
    const res = await fetch(`${API_URL}/transactions/${id}`, {
        method: "DELETE",
    });

    if (!res.ok) {
        throw new Error("Erro ao excluir transação.");
    }

    // Avisa o Next.js que os dados da rota "/" mudaram, atualizando cards e lista sem F5.
    revalidatePath("/");
}