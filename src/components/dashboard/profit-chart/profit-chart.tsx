"use client";

import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatCurrency } from "@/lib/format";
import type { ProductRow } from "@/types/product";

interface ChartDatum {
  nome: string;
  lucro: number;
}

// Formatação compacta apenas para os ticks do eixo (ex.: "R$ 105 mil").
const compact = new Intl.NumberFormat("pt-BR", {
  notation: "compact",
  maximumFractionDigits: 1,
});

function ChartTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: ReadonlyArray<{ payload?: ChartDatum }>;
}) {
  const datum = active ? payload?.[0]?.payload : undefined;
  if (!datum) return null;
  return (
    <div className="rounded-lg border border-hairline bg-surface px-3 py-2 shadow-[0_8px_24px_rgba(28,24,19,0.12)]">
      <p className="text-xs font-medium text-ink">{datum.nome}</p>
      <p className="nums text-sm font-semibold text-profit">
        {formatCurrency(datum.lucro)}
      </p>
    </div>
  );
}

export function ProfitChart({ rows }: { rows: ProductRow[] }) {
  const data: ChartDatum[] = rows.map((row) => ({
    nome: row.nome,
    lucro: row.profit ?? 0,
  }));

  if (data.length === 0) {
    return (
      <div className="flex h-[300px] items-center justify-center rounded-2xl border border-hairline bg-surface text-sm text-faint">
        Sem dados para exibir.
      </div>
    );
  }

  return (
    <div className="h-[460px] w-full rounded-2xl border border-hairline bg-surface p-4 shadow-[0_1px_3px_rgba(28,24,19,0.04)] sm:p-5">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 4, right: 20, bottom: 4, left: 8 }}
          barCategoryGap={9}
        >
          <XAxis
            type="number"
            tickFormatter={(value: number) => `R$ ${compact.format(value)}`}
            tick={{ fill: "#a89e8e", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            type="category"
            dataKey="nome"
            width={150}
            tick={{ fill: "#786f63", fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            cursor={{ fill: "rgba(28,24,19,0.04)" }}
            content={<ChartTooltip />}
          />
          <Bar dataKey="lucro" fill="#0c6b4d" radius={[0, 5, 5, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
