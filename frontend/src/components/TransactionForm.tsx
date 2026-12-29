// Client Component ("use client") porque usa hooks interativos (useRef, useState, useTransition).
"use client";

import { useRef, useState, useTransition } from "react";
import { createTransactionAction } from "@/app/actions";

export function TransactionForm() {
  // Referência ao elemento <form> para conseguirmos limpar os inputs após salvar com sucesso.
  const formRef = useRef<HTMLFormElement>(null);
  const [error, setError] = useState<string | null>(null);
  // isPending fica true automaticamente enquanto a Server Action está rodando (evita cliques duplos).
  const [isPending, startTransition] = useTransition();

  // Data de hoje no formato "YYYY-MM-DD" para já vir preenchida no input type="date".
  const today = new Date().toISOString().split("T")[0];

  // O atributo action do <form> entrega o FormData automaticamente com todos os campos nomeados (name="...").
  function handleAction(formData: FormData) {
    setError(null);

    startTransition(async () => {
      const result = await createTransactionAction(formData);

      if (result.error) {
        setError(result.error);
        return;
      }

      // Limpa os campos do formulário se salvou com sucesso
      formRef.current?.reset();
    });
  }

  return (
    <form
      ref={formRef}
      action={handleAction}
      className="rounded-xl border border-zinc-800 bg-zinc-900 p-6 space-y-4"
    >
      <h2 className="text-lg font-semibold">Nova Transação</h2>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <input
          name="title"
          type="text"
          required
          placeholder="Ex: Mercado"
          className="rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm outline-none focus:border-emerald-500"
        />

        <input
          name="amount"
          type="number"
          step="0.01"
          min="0.01"
          required
          placeholder="Valor (ex: 120.50)"
          className="rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm outline-none focus:border-emerald-500"
        />

        <select
          name="type"
          defaultValue="expense"
          className="rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm outline-none focus:border-emerald-500"
        >
          <option value="expense">Saída (Despesa)</option>
          <option value="deposit">Entrada (Receita)</option>
        </select>

        <input
          name="category"
          type="text"
          required
          placeholder="Categoria (ex: Alimentação)"
          className="rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm outline-none focus:border-emerald-500"
        />

        <input
          name="transaction_date"
          type="date"
          required
          defaultValue={today}
          className="rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm outline-none focus:border-emerald-500"
        />
      </div>

      {error && <p className="text-sm text-rose-400">{error}</p>}

      <button
        type="submit"
        disabled={isPending}
        className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-500 disabled:opacity-50"
      >
        {isPending ? "Salvando..." : "Adicionar Transação"}
      </button>
    </form>
  );
}