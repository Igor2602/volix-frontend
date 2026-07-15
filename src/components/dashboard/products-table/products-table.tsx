"use client";

import { SearchInput } from "@/components/ui/search-input";
import { Pagination } from "@/components/ui/pagination";
import {
  PAGE_SIZE_OPTIONS,
  useCatalogTable,
  type PageSize,
  type SortDirection,
} from "@/hooks/use-catalog-table";
import { formatCurrency, formatPercent } from "@/lib/format";
import type { ProductRow } from "@/types/product";

const dotColor: Record<ProductRow["status"], string> = {
  profit: "bg-profit",
  loss: "bg-loss",
  incomplete: "bg-faint",
};

const valueColor: Record<ProductRow["status"], string> = {
  profit: "text-profit",
  loss: "text-loss",
  incomplete: "text-faint",
};

function ariaSortValue(direction: SortDirection | null) {
  if (direction === "asc") return "ascending" as const;
  if (direction === "desc") return "descending" as const;
  return "none" as const;
}

function SortCaret({ direction }: { direction: SortDirection | null }) {
  return (
    <span
      aria-hidden
      className="inline-flex flex-col text-[0.6rem] leading-[0.55]"
    >
      <span className={direction === "asc" ? "text-ink" : "text-faint/60"}>▲</span>
      <span className={direction === "desc" ? "text-ink" : "text-faint/60"}>▼</span>
    </span>
  );
}

export function ProductsTable({ rows }: { rows: ProductRow[] }) {
  const {
    search,
    setSearch,
    sortDirection,
    toggleSort,
    pageSize,
    setPageSize,
    page,
    pageCount,
    goToPage,
    total,
    visibleRows,
  } = useCatalogTable(rows);

  return (
    <div className="overflow-hidden rounded-2xl border border-hairline bg-surface shadow-[0_1px_3px_rgba(28,24,19,0.04)]">
      <div className="border-b border-hairline p-4">
        <SearchInput value={search} onChange={setSearch} />
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[660px] border-collapse text-sm">
          <thead>
            <tr className="text-[0.68rem] uppercase tracking-[0.14em] text-muted">
              <th className="py-3 pl-4 pr-3 text-left font-semibold">Produto</th>
              <th className="px-3 py-3 text-right font-semibold">Preço</th>
              <th className="px-3 py-3 text-right font-semibold">Custo</th>
              <th
                aria-sort={ariaSortValue(sortDirection)}
                className="px-3 py-3 text-right font-semibold"
              >
                <button
                  type="button"
                  onClick={toggleSort}
                  className="ml-auto inline-flex cursor-pointer items-center gap-1.5 uppercase tracking-[0.14em] transition-colors hover:text-ink"
                >
                  Margem
                  <SortCaret direction={sortDirection} />
                </button>
              </th>
              <th className="px-3 py-3 text-right font-semibold">Receita</th>
              <th className="py-3 pl-3 pr-4 text-right font-semibold">Lucro</th>
            </tr>
          </thead>
          <tbody>
            {visibleRows.map((row) => (
              <tr
                key={row.id}
                className="border-t border-hairline/70 transition-colors hover:bg-paper/60"
              >
                <td className="py-3 pl-4 pr-3">
                  <span className="flex items-center gap-2.5">
                    <span
                      aria-hidden
                      className={`h-1.5 w-1.5 shrink-0 rounded-full ${dotColor[row.status]}`}
                    />
                    <span className="font-medium text-ink">{row.nome}</span>
                  </span>
                </td>
                <td className="nums px-3 py-3 text-right text-muted">
                  {formatCurrency(row.preco)}
                </td>
                <td className="nums px-3 py-3 text-right text-muted">
                  {formatCurrency(row.custo)}
                </td>
                <td
                  className={`nums px-3 py-3 text-right font-medium ${valueColor[row.status]}`}
                >
                  {formatPercent(row.margin)}
                </td>
                <td className="nums px-3 py-3 text-right text-ink">
                  {formatCurrency(row.revenue)}
                </td>
                <td
                  className={`nums py-3 pl-3 pr-4 text-right font-semibold ${valueColor[row.status]}`}
                >
                  {formatCurrency(row.profit)}
                </td>
              </tr>
            ))}
            {visibleRows.length === 0 && (
              <tr>
                <td colSpan={6} className="py-12 text-center text-sm text-faint">
                  Nenhum produto encontrado.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Pagination
        page={page}
        pageCount={pageCount}
        total={total}
        pageSize={pageSize}
        pageSizeOptions={PAGE_SIZE_OPTIONS}
        onPageChange={goToPage}
        onPageSizeChange={(size) => setPageSize(size as PageSize)}
      />
    </div>
  );
}
