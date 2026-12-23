import { getSummary, getTransactions } from "@/lib/api";
import { formatCurrency, formatDate } from "@/lib/format";

export default async function Home() {
  // Busca os dois endpoints em PARALELO no servidor!
  const [summary, transactions] = await Promise.all([
    getSummary(),
    getTransactions(),
  ]);

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100 p-6 md:p-10">
      <div className="mx-auto max-w-5xl space-y-8">
        <header>
          <h1 className="text-3xl font-bold tracking-tight">
            Finanças Pessoais
          </h1>
          <p className="text-sm text-zinc-400">
            Next.js App Router + Python FastAPI ({summary.count} transações)
          </p>
        </header>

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

        {/* Gastos por Categoria! */}
        <section className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
          <h2 className="mb-4 text-lg font-semibold">Gastos por Categoria</h2>
          <ul className="divide-y divide-zinc-800">
            {Object.entries(summary.by_category).map(([category, amount]) => (
              <li key={category} className="flex items-center justify-between py-3">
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
                <li
                  key={t.id}
                  className="flex items-center justify-between py-3"
                >
                  <div>
                    <p className="font-medium">{t.title}</p>
                    <p className="text-xs text-zinc-400">
                      {t.category} • {formatDate(t.transaction_date)}
                    </p>
                  </div>

                  <span
                    className={`font-semibold ${
                      t.type === "deposit"
                        ? "text-emerald-400"
                        : "text-rose-400"
                    }`}
                  >
                    {t.type === "deposit" ? "+" : "-"}{" "}
                    {formatCurrency(t.amount)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}