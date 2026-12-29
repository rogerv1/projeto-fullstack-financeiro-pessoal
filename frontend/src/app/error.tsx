// Error Boundary nativo do Next.js App Router (obrigatório ser Client Component).
// É exibido automaticamente sempre que ocorrer um erro na rota (ex: servidor Python desligado).
"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";

export default function Error({
  error,
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  const router = useRouter();
  // useTransition controla o estado de carregamento (isPending) enquanto tenta recuperar a página.
  const [isPending, startTransition] = useTransition();

  // Combina router.refresh() (re-executa Server Components) + reset() (limpa o erro na tela).
  function handleReset() {
    startTransition(() => {
      router.refresh();
      reset();
    });
  }

  return (
    <div className="flex flex-col items-center justify-center gap-4 rounded-xl border border-zinc-800 bg-zinc-900 p-6 text-center">
      <h1 className="text-lg font-semibold">Ocorreu um erro!</h1>
      <p className="text-sm text-zinc-400">{error.message}</p>
      <p className="text-xs text-zinc-500">
        Verifique se o servidor Python está rodando na porta 8000.
      </p>
      <button
        onClick={handleReset}
        disabled={isPending}
        className="mt-2 rounded-lg bg-blue-500 px-4 py-2 text-white hover:bg-blue-600 disabled:opacity-50"
      >
        {isPending ? "Tentando novamente..." : "Tentar Novamente"}
      </button>
    </div>
  );
}