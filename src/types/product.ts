export interface RawProduct {
  id: string;
  nome: string;
  preco: number | string;
  custo: number | null;
  demanda: number;
}

export type ProductStatus = "profit" | "loss" | "incomplete";

export interface CatalogRow {
  id: string;
  nome: string;
  preco: number | null;
  custo: number | null;
  demanda: number;
  margem: number | null;
  receita: number | null;
  lucro: number | null;
  status: ProductStatus;
}

export interface CatalogSummary {
  receitaTotal: number;
  lucroTotal: number;
  margemConsolidada: number;
}
