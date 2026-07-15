import { useMemo, useState } from "react";
import type { ProductRow } from "@/types/product";

export type SortDirection = "asc" | "desc";

export const PAGE_SIZE_OPTIONS = [5, 10, 20] as const;
export type PageSize = (typeof PAGE_SIZE_OPTIONS)[number];

/**
 * Estado de UI da tabela: busca por nome (case-insensitive), ordenação por
 * margem (toggle desc/asc, incompletos sempre no fim) e paginação. Filtro e
 * ordenação não mutam o array original.
 */
export function useCatalogTable(rows: ProductRow[]) {
  const [search, setSearchState] = useState("");
  const [sortDirection, setSortDirection] = useState<SortDirection | null>(null);
  const [pageSize, setPageSizeState] = useState<PageSize>(10);
  const [page, setPage] = useState(1);

  const setSearch = (value: string) => {
    setSearchState(value);
    setPage(1);
  };

  const toggleSort = () => {
    setSortDirection((prev) => (prev === "desc" ? "asc" : "desc"));
    setPage(1);
  };

  const setPageSize = (size: PageSize) => {
    setPageSizeState(size);
    setPage(1);
  };

  const filteredSorted = useMemo(() => {
    const term = search.trim().toLowerCase();
    const filtered = term
      ? rows.filter((row) => row.nome.toLowerCase().includes(term))
      : rows;

    if (sortDirection === null) return filtered;

    return [...filtered].sort((a, b) => {
      // Incompletos (margem null) sempre no fim, independentemente da direção.
      if (a.margin === null && b.margin === null) return 0;
      if (a.margin === null) return 1;
      if (b.margin === null) return -1;
      return sortDirection === "desc" ? b.margin - a.margin : a.margin - b.margin;
    });
  }, [rows, search, sortDirection]);

  const total = filteredSorted.length;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const currentPage = Math.min(page, pageCount);

  const visibleRows = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredSorted.slice(start, start + pageSize);
  }, [filteredSorted, currentPage, pageSize]);

  const goToPage = (target: number) =>
    setPage(Math.min(Math.max(1, target), pageCount));

  return {
    search,
    setSearch,
    sortDirection,
    toggleSort,
    pageSize,
    setPageSize,
    page: currentPage,
    pageCount,
    goToPage,
    total,
    visibleRows,
  };
}
