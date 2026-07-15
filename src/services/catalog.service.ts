import rawData from "./data.json";
import { parsePrice } from "@/utils/parse-price";
import type {
  CatalogRow,
  CatalogSummary,
  ProductStatus,
  RawProduct,
} from "@/types/product";

export function normalizeProduct(raw: RawProduct): CatalogRow {
  const preco = parsePrice(raw.preco);
  const { id, nome, custo, demanda } = raw;

  // Custo ausente: não dá para calcular margem/lucro → linha incompleta.
  if (custo === null) {
    return {
      id,
      nome,
      preco,
      custo: null,
      demanda,
      margem: null,
      receita: null,
      lucro: null,
      status: "incomplete",
    };
  }

  const receita = preco * demanda;
  const lucro = (preco - custo) * demanda;
  // Preço 0 (brinde) → margem indefinida (evita divisão por zero).
  const margem = preco > 0 ? (preco - custo) / preco : null;
  const status: ProductStatus = lucro >= 0 ? "profit" : "loss";

  return { id, nome, preco, custo, demanda, margem, receita, lucro, status };
}

export function buildCatalog(
  raw: RawProduct[] = rawData as unknown as RawProduct[],
): { rows: CatalogRow[]; summary: CatalogSummary } {
  const rows = raw.map(normalizeProduct);
  const included = rows.filter((row) => row.status !== "incomplete");

  const receitaTotal = included.reduce((acc, row) => acc + (row.receita ?? 0), 0);
  const lucroTotal = included.reduce((acc, row) => acc + (row.lucro ?? 0), 0);
  const margemConsolidada = receitaTotal > 0 ? lucroTotal / receitaTotal : 0;

  return { rows, summary: { receitaTotal, lucroTotal, margemConsolidada } };
}

export function getTopProfit(rows: CatalogRow[], limit = 10): CatalogRow[] {
  return rows
    .filter((row) => row.status !== "incomplete")
    .sort((a, b) => (b.lucro ?? 0) - (a.lucro ?? 0))
    .slice(0, limit);
}
