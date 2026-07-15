import { formatBRL, formatPercent } from "@/utils/currency";
import type { CatalogSummary } from "@/types/product";

export function SummaryCards({ summary }: { summary: CatalogSummary }) {
  const cards = [
    { label: "Receita total", value: formatBRL(summary.receitaTotal), negative: false },
    { label: "Lucro total", value: formatBRL(summary.lucroTotal), negative: summary.lucroTotal < 0 },
    {
      label: "Margem consolidada",
      value: formatPercent(summary.margemConsolidada),
      negative: summary.margemConsolidada < 0,
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      {cards.map((card) => (
        <div key={card.label} className="rounded-lg border border-gray-200 p-4">
          <p className="text-sm text-gray-500">{card.label}</p>
          <p
            className={`text-2xl font-bold ${
              card.negative ? "text-red-600" : "text-gray-900"
            }`}
          >
            {card.value}
          </p>
        </div>
      ))}
    </div>
  );
}
