"use client";

import { SearchInput } from "./search-input";
import { useCatalogTable, type SortDirection } from "@/hooks/use-catalog-table";
import { formatBRL, formatPercent } from "@/utils/currency";
import type { CatalogRow } from "@/types/product";

const statusColor: Record<CatalogRow["status"], string> = {
  profit: "text-green-600",
  loss: "text-red-600",
  incomplete: "text-gray-400",
};

function sortIndicator(direction: SortDirection | null): string {
  if (direction === "desc") return "▼";
  if (direction === "asc") return "▲";
  return "";
}

export function CatalogTable({ rows }: { rows: CatalogRow[] }) {
  const { search, setSearch, sortDirection, toggleSort, visibleRows } =
    useCatalogTable(rows);

  return (
    <div className="flex flex-col gap-4">
      <SearchInput value={search} onChange={setSearch} />
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-left text-gray-500">
              <th className="py-2">Produto</th>
              <th className="py-2 text-right">Preço</th>
              <th className="py-2 text-right">Custo</th>
              <th className="py-2 text-right">
                <button
                  type="button"
                  onClick={toggleSort}
                  className="font-semibold hover:text-gray-900"
                >
                  Margem {sortIndicator(sortDirection)}
                </button>
              </th>
              <th className="py-2 text-right">Receita</th>
              <th className="py-2 text-right">Lucro</th>
            </tr>
          </thead>
          <tbody>
            {visibleRows.map((row) => (
              <tr key={row.id} className="border-b last:border-0">
                <td className="py-2">{row.nome}</td>
                <td className="py-2 text-right">{formatBRL(row.preco)}</td>
                <td className="py-2 text-right">{formatBRL(row.custo)}</td>
                <td className={`py-2 text-right ${statusColor[row.status]}`}>
                  {formatPercent(row.margem)}
                </td>
                <td className="py-2 text-right">{formatBRL(row.receita)}</td>
                <td className={`py-2 text-right ${statusColor[row.status]}`}>
                  {formatBRL(row.lucro)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
