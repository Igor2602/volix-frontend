import { useQuery, type UseQueryResult } from "@tanstack/react-query";
import { buildCatalog, getTopProfit } from "@/services/catalog.service";
import type { CatalogRow, CatalogSummary } from "@/types/product";

export interface CatalogData {
  rows: CatalogRow[];
  summary: CatalogSummary;
  topProfit: CatalogRow[];
}

export const catalogKeys = {
  all: ["catalog"] as const,
} as const;

export function useCatalog(): UseQueryResult<CatalogData, Error> {
  return useQuery<CatalogData, Error>({
    queryKey: catalogKeys.all,
    queryFn: async () => {
      const { rows, summary } = buildCatalog();
      return { rows, summary, topProfit: getTopProfit(rows) };
    },
  });
}
