export function parsePrice(value: number | string): number {
  if (typeof value === "number") return value;
  const normalized = value.replace(/\./g, "").replace(",", ".");
  const parsed = Number(normalized);
  if (Number.isNaN(parsed)) {
    throw new Error(`Preço inválido: ${value}`);
  }
  return parsed;
}
