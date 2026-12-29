// Client Component isolado só para o botão de excluir, mantendo o restante da lista como Server Component.
"use client";

import { useTransition } from "react";
import { deleteTransactionAction } from "@/app/actions";

export function DeleteButton({ id }: { id: number }) {
    // useTransition trava o botão e mostra feedback enquanto a Server Action exclui no backend.
    const [isPending, startTransition] = useTransition();

    const handleDelete = () => {
        startTransition(async () => {
            try {
                // Chama a Server Action, que executa DELETE no Python e revalida a página "/".
                await deleteTransactionAction(id);
            } catch (error) {
                console.error("Erro ao excluir transação:", error);
            }
        });
    };

    return (
        <button
            onClick={handleDelete}
            disabled={isPending}
            className="rounded-lg bg-red-600 px-3 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
        >
            {isPending ? "Excluindo..." : "Excluir"}
        </button>
    );
}