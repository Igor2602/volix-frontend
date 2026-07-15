import { useMemo, useState } from "react";
import type { CatalogRow } from "@/types/product";

export type SortDirection = "asc" | "desc";

export function useCatalogTable(rows: CatalogRow[]) {
  const [search, setSearch] = useState("");
  const [sortDirection, setSortDirection] = useState<SortDirection | null>(null);

  const toggleSort = () =>
    setSortDirection((prev) => (prev === "desc" ? "asc" : "desc"));

  const visibleRows = useMemo(() => {
    const term = search.trim().toLowerCase();
    const filtered = term
      ? rows.filter((row) => row.nome.toLowerCase().includes(term))
      : rows;

    if (sortDirection === null) return filtered;

    return [...filtered].sort((a, b) => {
      // Incompletos (margem null) sempre no fim, independentemente da direção.
      if (a.margem === null && b.margem === null) return 0;
      if (a.margem === null) return 1;
      if (b.margem === null) return -1;
      return sortDirection === "desc" ? b.margem - a.margem : a.margem - b.margem;
    });
  }, [rows, search, sortDirection]);

  return { search, setSearch, sortDirection, toggleSort, visibleRows };
}
