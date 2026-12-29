// Client Component que sincroniza os filtros com a URL (/?month=...&year=...&type=...).
// Guardar estado na URL permite manter os filtros após F5 e compartilhá-los com Server Components.
"use client";

import { useRouter, useSearchParams } from "next/navigation";

const MONTHS = [
    { value: 1, label: "Janeiro" },
    { value: 2, label: "Fevereiro" },
    { value: 3, label: "Março" },
    { value: 4, label: "Abril" },
    { value: 5, label: "Maio" },
    { value: 6, label: "Junho" },
    { value: 7, label: "Julho" },
    { value: 8, label: "Agosto" },
    { value: 9, label: "Setembro" },
    { value: 10, label: "Outubro" },
    { value: 11, label: "Novembro" },
    { value: 12, label: "Dezembro" }
]

export function TransactionFilters() {
    const router = useRouter();
    // Lê os parâmetros atuais diretamente da barra de endereço do navegador.
    const searchParams = useSearchParams();

    const currentMonth = searchParams.get("month") ?? "";
    const currentYear = searchParams.get("year") ?? "";
    const currentType = searchParams.get("type") ?? "";

    // Clona os filtros atuais, atualiza (ou remove) apenas a chave alterada e navega para a nova URL.
    function updateFilter(key: string, value: string) {
        const params = new URLSearchParams(searchParams.toString());

        if (value) {
            params.set(key, value);
        } else {
            params.delete(key);
        }

        const query = params.toString();
        // router.push dispara nova renderização do Server Component page.tsx com os novos searchParams.
        router.push(query ? `/?${query}` : "/");
    }

    // Controla a exibição do botão "Limpar filtros" somente quando algum filtro está ativo.
    const hasFilters = Boolean(currentMonth || currentYear || currentType);

    return (
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-zinc-800 bg-zinc-900 p-4">
        <select
          value={currentMonth}
          onChange={(e) => updateFilter("month", e.target.value)}
          className="rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm outline-none focus:border-emerald-500"
        >
          <option value="">Todos os meses</option>
          {MONTHS.map((m) => (
            <option key={m.value} value={m.value}>
              {m.label}
            </option>
          ))}
        </select>

        <select
          value={currentYear}
          onChange={(e) => updateFilter("year", e.target.value)}
          className="rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm outline-none focus:border-emerald-500"
        >
          <option value="">Todos os anos</option>
          <option value="2025">2025</option>
          <option value="2026">2026</option>
          <option value="2027">2027</option>
        </select>

        <select
          value={currentType}
          onChange={(e) => updateFilter("type", e.target.value)}
          className="rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm outline-none focus:border-emerald-500"
        >
          <option value="">Todos os tipos</option>
          <option value="deposit">Somente Entradas</option>
          <option value="expense">Somente Saídas</option>
        </select>

        {hasFilters && (
          <button
            onClick={() => router.push("/")}
            className="rounded-lg border border-zinc-700 px-3 py-2 text-sm text-zinc-300 hover:bg-zinc-800"
          >
            Limpar filtros
          </button>
        )}
      </div>
    );
}