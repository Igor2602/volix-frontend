const brlFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

const percentFormatter = new Intl.NumberFormat("pt-BR", {
  style: "percent",
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

export function formatBRL(value: number | null): string {
  if (value === null) return "—";
  return brlFormatter.format(value);
}

export function formatPercent(value: number | null): string {
  if (value === null) return "—";
  return percentFormatter.format(value);
}
