// Página principal (Server Component por padrão no Next.js App Router).
// Busca os dados direto no servidor, mantendo a casca estática e usando Streaming (<Suspense>).

import { getSummary, getTransactions } from "@/lib/api";
import { formatCurrency, formatDate } from "@/lib/format";
import { TransactionForm } from "@/components/TransactionForm";
import { DeleteButton } from "@/components/DeleteButton";
import { TransactionFilters } from "@/components/TransactionFilters";
import { TransactionType } from "@/types/transactions";
import { Suspense } from "react";

// Filtros opcionais vindos da URL (ex: /?month=12&year=2026&type=expense).
interface SearchParams {
  month?: string;
  year?: string;
  type?: string;
}

// Server Component assíncrono: fica dentro do <Suspense> para buscar dados dinâmicos sem travar a página.
async function DashboardContent({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  // No Next.js 16, searchParams é uma Promise e deve ser resolvida dentro do Suspense.
  const params = await searchParams;

  // Converte e valida os parâmetros da URL antes de enviar para a API Python.
  const month = params.month ? Number(params.month) : undefined;
  const year = params.year ? Number(params.year) : undefined;
  const type = params.type === "deposit" || params.type === "expense"
      ? (params.type as TransactionType)
      : undefined;
  
  // Promise.all dispara as duas requisições ao Python em paralelo (mais rápido que aguardar uma por vez).
  const [summary, transactions] = await Promise.all([
    getSummary({ month, year }),
    getTransactions({ month, year, type }),
  ]);

  return (
    <div className="space-y-8">
      {/* Client Component que altera a URL (?month=...&year=...&type=...) */}
      <TransactionFilters />

      {/* Cards de Resumo */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-5">
          <p className="text-sm text-zinc-400">Entradas</p>
          <p className="mt-2 text-2xl font-semibold text-emerald-400">
            {formatCurrency(summary.total_deposit)}
          </p>
        </div>

        <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-5">
          <p className="text-sm text-zinc-400">Saídas</p>
          <p className="mt-2 text-2xl font-semibold text-rose-400">
            {formatCurrency(summary.total_expense)}
          </p>
        </div>

        <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-5">
          <p className="text-sm text-zinc-400">Saldo</p>
          <p
            className={`mt-2 text-2xl font-semibold ${
              summary.balance >= 0 ? "text-zinc-100" : "text-rose-400"
            }`}
          >
            {formatCurrency(summary.balance)}
          </p>
        </div>
      </section>

      {/* Client Component de formulário conectado à Server Action createTransactionAction */}
      <TransactionForm />

      {/* Gastos por Categoria: Object.entries transforma o dicionário {"Cat": valor} em array iterável */}
      <section className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
        <h2 className="mb-4 text-lg font-semibold">Gastos por Categoria</h2>
        <ul className="divide-y divide-zinc-800">
          {Object.entries(summary.by_category).map(([category, amount]) => (
            <li
              key={category}
              className="flex items-center justify-between py-3"
            >
              <p className="font-medium text-zinc-400">{category}</p>
              <p className="font-medium">{formatCurrency(amount)}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* Lista de Transações */}
      <section className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
        <h2 className="mb-4 text-lg font-semibold">Transações</h2>

        {transactions.length === 0 ? (
          <p className="text-sm text-zinc-400">
            Nenhuma transação cadastrada ainda.
          </p>
        ) : (
          <ul className="divide-y divide-zinc-800">
            {transactions.map((t) => (
              <li key={t.id} className="flex items-center justify-between py-3">
                <div>
                  <p className="font-medium">{t.title}</p>
                  <p className="text-xs text-zinc-400">
                    {t.category} • {formatDate(t.transaction_date)}
                  </p>
                </div>

                <span
                  className={`font-semibold ${
                    t.type === "deposit" ? "text-emerald-400" : "text-rose-400"
                  }`}
                >
                  {t.type === "deposit" ? "+" : "-"} {formatCurrency(t.amount)}
                </span>
                <DeleteButton id={t.id} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

// Componente de entrada da rota "/": renderiza o header instantaneamente e faz Streaming do conteúdo dinâmico.
export default function Home({ searchParams}: {
  searchParams: Promise<SearchParams>;
}) {
  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100 p-6 md:p-10">
      <div className="mx-auto max-w-5xl space-y-8">
        <header>
          <h1 className="text-3xl font-bold tracking-tight">
            Finanças Pessoais
          </h1>
          <p className="text-sm text-zinc-400">
            Next.js App Router + Python FastAPI
          </p>
        </header>

        {/* Suspense exibe o fallback enquanto DashboardContent aguarda a resposta da API Python */}
        <Suspense fallback={<p className="text-sm text-zinc-400">Carregando finanças...</p>}>
          <DashboardContent searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}