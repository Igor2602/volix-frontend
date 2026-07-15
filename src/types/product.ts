/**
 * Formato cru de um produto — segue o `data.json` (campos em pt-BR).
 * `preco` pode vir como número ou string BR ("1.299,90"); `custo` pode ser null.
 */
export interface Product {
  id: string;
  nome: string;
  preco: number | string;
  custo: number | null;
  demanda: number;
}

export type ProductStatus = "profit" | "loss" | "incomplete";

/**
 * Produto com os indicadores já calculados, pronto para exibição.
 * Valores em `null` significam "não aplicável" (ex.: custo ausente, preço 0).
 * `margin` é percentual (já multiplicado por 100).
 */
export interface ProductRow {
  id: string;
  nome: string;
  preco: number;
  custo: number | null;
  demanda: number;
  revenue: number | null;
  profit: number | null;
  margin: number | null;
  status: ProductStatus;
}

/** Totais consolidados do catálogo. `consolidatedMargin` é percentual (×100). */
export interface CatalogTotals {
  totalRevenue: number;
  totalProfit: number;
  consolidatedMargin: number;
}
