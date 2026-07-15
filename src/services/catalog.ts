import productsData from "./data.json";
import { parsePrice } from "@/utils/parse-price";
import {
  consolidatedMargin,
  margin,
  profit,
  revenue,
  totalProfit,
  totalRevenue,
} from "@/lib/calculations";
import type {
  CatalogTotals,
  Product,
  ProductRow,
  ProductStatus,
} from "@/types/product";

/** Converte um produto cru na linha calculada exibida na tabela. */
export function buildRow(product: Product): ProductRow {
  const preco = parsePrice(product.preco);

  // Custo ausente: sem lucro nem margem → linha incompleta, fora dos totais.
  if (product.custo === null) {
    return {
      id: product.id,
      nome: product.nome,
      preco,
      custo: null,
      demanda: product.demanda,
      revenue: null,
      profit: null,
      margin: null,
      status: "incomplete",
    };
  }

  const rowProfit = profit(product);
  const status: ProductStatus = (rowProfit ?? 0) >= 0 ? "profit" : "loss";

  return {
    id: product.id,
    nome: product.nome,
    preco,
    custo: product.custo,
    demanda: product.demanda,
    revenue: revenue(product),
    profit: rowProfit,
    margin: margin(product),
    status,
  };
}

/**
 * Monta o catálogo (linhas + totais). Recebe os produtos por parâmetro
 * (default: `data.json`), então serve para qualquer fonte de dados.
 */
export function buildCatalog(
  products: Product[] = productsData as unknown as Product[],
): { rows: ProductRow[]; totals: CatalogTotals } {
  return {
    rows: products.map(buildRow),
    totals: {
      totalRevenue: totalRevenue(products),
      totalProfit: totalProfit(products),
      consolidatedMargin: consolidatedMargin(products),
    },
  };
}

/** Top N produtos por lucro mensal (desc), excluindo incompletos. */
export function topByProfit(rows: ProductRow[], limit = 10): ProductRow[] {
  return rows
    .filter((row) => row.status !== "incomplete")
    .sort((a, b) => (b.profit ?? 0) - (a.profit ?? 0))
    .slice(0, limit);
}
