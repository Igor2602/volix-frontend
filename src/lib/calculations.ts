import { parsePrice } from "@/utils/parse-price";
import type { Product } from "@/types/product";

/**
 * Funções puras de cálculo de rentabilidade. Todas operam sobre o produto cru
 * (preço pode ser string BR) e não têm efeitos colaterais — reutilizáveis com
 * qualquer conjunto de produtos que siga o tipo `Product`.
 *
 * Regras de negócio:
 *   receita = preço × demanda
 *   lucro   = (preço − custo) × demanda
 *   margem  = ((preço − custo) / preço) × 100
 *   margem consolidada = lucro total / receita total × 100
 */

/** Receita mensal. Não depende do custo. */
export function revenue(product: Product): number {
  return parsePrice(product.preco) * product.demanda;
}

/** Lucro mensal. `null` quando o custo não está cadastrado. */
export function profit(product: Product): number | null {
  if (product.custo === null) return null;
  return (parsePrice(product.preco) - product.custo) * product.demanda;
}

/**
 * Margem percentual (×100). `null` quando não é calculável:
 * custo ausente ou preço 0 (evita divisão por zero).
 */
export function margin(product: Product): number | null {
  if (product.custo === null) return null;
  const preco = parsePrice(product.preco);
  if (preco === 0) return null;
  return ((preco - product.custo) / preco) * 100;
}

/** Produtos sem custo cadastrado ficam fora dos consolidados. */
function withCost(products: Product[]): Product[] {
  return products.filter((product) => product.custo !== null);
}

export function totalRevenue(products: Product[]): number {
  return withCost(products).reduce((sum, product) => sum + revenue(product), 0);
}

export function totalProfit(products: Product[]): number {
  return withCost(products).reduce(
    (sum, product) => sum + (profit(product) ?? 0),
    0,
  );
}

/**
 * Margem consolidada = lucro total / receita total × 100.
 * Usa os TOTAIS (não a média das margens individuais). `0` quando não há
 * receita, evitando divisão por zero.
 */
export function consolidatedMargin(products: Product[]): number {
  const rev = totalRevenue(products);
  if (rev === 0) return 0;
  return (totalProfit(products) / rev) * 100;
}
