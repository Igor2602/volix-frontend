import { useQuery, type UseQueryResult } from "@tanstack/react-query";
import { buildCatalog, topByProfit } from "@/services/catalog";
import type { CatalogTotals, ProductRow } from "@/types/product";

export interface CatalogData {
  rows: ProductRow[];
  totals: CatalogTotals;
  topProfit: ProductRow[];
}

export const catalogKeys = {
  all: ["catalog"] as const,
} as const;

export function useCatalog(): UseQueryResult<CatalogData, Error> {
  return useQuery<CatalogData, Error>({
    queryKey: catalogKeys.all,
    queryFn: async () => {
      const { rows, totals } = buildCatalog();
      return { rows, totals, topProfit: topByProfit(rows) };
    },
  });
}
