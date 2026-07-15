import { StatCard, type StatTone } from "@/components/ui/stat-card";
import { formatCurrency, formatPercent } from "@/lib/format";
import type { CatalogTotals } from "@/types/product";

function signedTone(value: number): StatTone {
  return value < 0 ? "negative" : "positive";
}

export function SummaryCards({ totals }: { totals: CatalogTotals }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      <StatCard
        index={0}
        label="Receita total"
        value={formatCurrency(totals.totalRevenue)}
        caption="Faturamento mensal do catálogo"
        tone="neutral"
      />
      <StatCard
        index={1}
        label="Lucro total"
        value={formatCurrency(totals.totalProfit)}
        caption="Após custos de aquisição"
        tone={signedTone(totals.totalProfit)}
      />
      <StatCard
        index={2}
        label="Margem consolidada"
        value={formatPercent(totals.consolidatedMargin)}
        caption="Lucro ÷ receita do catálogo"
        tone={signedTone(totals.consolidatedMargin)}
      />
    </div>
  );
}
