// Helpers puros de formatação para exibir moedas e datas no padrão brasileiro.

// Formata números para Real brasileiro (ex: 1250.5 -> "R$ 1.250,50") usando a API nativa Intl.
export function formatCurrency(value: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}

// Converte "YYYY-MM-DD" para "DD/MM/YYYY" sem usar new Date(), evitando bugs de fuso horário (UTC-3).
export function formatDate(dateStr: string): string {
    const [year, month, day] = dateStr.split("-");

    return `${day}/${month}/${year}`;
}