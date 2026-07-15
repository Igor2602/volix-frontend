/**
 * Formatação pt-BR reutilizável. `null` sempre vira "—".
 * `formatPercent` recebe o valor JÁ em percentual (ex.: 47.6 → "47,6%").
 */

const currencyFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

const percentFormatter = new Intl.NumberFormat("pt-BR", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

export function formatCurrency(value: number | null): string {
  if (value === null) return "—";
  return currencyFormatter.format(value);
}

export function formatPercent(value: number | null): string {
  if (value === null) return "—";
  return `${percentFormatter.format(value)}%`;
}
