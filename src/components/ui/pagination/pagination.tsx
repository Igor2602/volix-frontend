export interface PaginationProps {
  page: number;
  pageCount: number;
  total: number;
  pageSize: number;
  pageSizeOptions: readonly number[];
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}

/** Janela compacta de páginas: 1 … (atual−1, atual, atual+1) … última. */
function pageWindow(current: number, count: number): (number | "ellipsis")[] {
  if (count <= 7) {
    return Array.from({ length: count }, (_, i) => i + 1);
  }
  const pages: (number | "ellipsis")[] = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(count - 1, current + 1);
  if (start > 2) pages.push("ellipsis");
  for (let p = start; p <= end; p++) pages.push(p);
  if (end < count - 1) pages.push("ellipsis");
  pages.push(count);
  return pages;
}

const arrowClasses =
  "flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-hairline text-muted transition-colors hover:border-ink/20 hover:text-ink disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:border-hairline disabled:hover:text-muted";

/**
 * Controle de paginação genérico e controlado, no estilo editorial do painel:
 * seletor de itens por página (pílula deslizante), intervalo atual e navegação
 * por número de página com janela compacta.
 */
export function Pagination({
  page,
  pageCount,
  total,
  pageSize,
  pageSizeOptions,
  onPageChange,
  onPageSizeChange,
}: PaginationProps) {
  const firstItem = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const lastItem = Math.min(page * pageSize, total);
  const pages = pageWindow(page, pageCount);

  return (
    <div className="flex flex-col gap-4 border-t border-hairline px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
      {/* Itens por página */}
      <div className="flex items-center gap-2.5 text-xs">
        <span className="text-faint">Por página</span>
        <div className="inline-flex items-center gap-0.5 rounded-full border border-hairline bg-paper/50 p-0.5">
          {pageSizeOptions.map((size) => {
            const active = pageSize === size;
            return (
              <button
                key={size}
                type="button"
                onClick={() => onPageSizeChange(size)}
                aria-pressed={active}
                className={`nums cursor-pointer rounded-full px-2.5 py-1 transition-colors ${
                  active
                    ? "bg-ink text-surface shadow-[0_1px_2px_rgba(28,24,19,0.15)]"
                    : "text-muted hover:text-ink"
                }`}
              >
                {size}
              </button>
            );
          })}
        </div>
      </div>

      {/* Intervalo + navegação */}
      <div className="flex items-center justify-between gap-4 text-xs sm:justify-end">
        <span className="nums text-faint">
          {firstItem}–{lastItem}
          <span className="mx-1 text-hairline">/</span>
          {total}
        </span>

        <nav aria-label="Paginação" className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onPageChange(page - 1)}
            disabled={page <= 1}
            aria-label="Página anterior"
            className={arrowClasses}
          >
            ←
          </button>

          {pages.map((entry, i) =>
            entry === "ellipsis" ? (
              <span
                key={`ellipsis-${i}`}
                aria-hidden
                className="px-1 text-faint"
              >
                …
              </span>
            ) : (
              <button
                key={entry}
                type="button"
                onClick={() => onPageChange(entry)}
                aria-label={`Página ${entry}`}
                aria-current={entry === page ? "page" : undefined}
                className={`nums flex h-8 min-w-8 cursor-pointer items-center justify-center rounded-lg px-2 transition-colors ${
                  entry === page
                    ? "bg-ink text-surface"
                    : "text-muted hover:bg-paper hover:text-ink"
                }`}
              >
                {entry}
              </button>
            ),
          )}

          <button
            type="button"
            onClick={() => onPageChange(page + 1)}
            disabled={page >= pageCount}
            aria-label="Próxima página"
            className={arrowClasses}
          >
            →
          </button>
        </nav>
      </div>
    </div>
  );
}
