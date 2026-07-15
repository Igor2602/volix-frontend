// src/components/dashboard/top-profit-chart.tsx
"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatBRL } from "@/utils/currency";
import type { CatalogRow } from "@/types/product";

export function TopProfitChart({ rows }: { rows: CatalogRow[] }) {
  const data = rows.map((row) => ({ nome: row.nome, lucro: row.lucro ?? 0 }));

  if (data.length === 0) {
    return <p className="text-sm text-gray-500">Sem dados para exibir.</p>;
  }

  return (
    <div className="h-[420px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ left: 24, right: 24 }}>
          <CartesianGrid strokeDasharray="3 3" horizontal={false} />
          <XAxis type="number" tickFormatter={(value: number) => formatBRL(value)} />
          <YAxis type="category" dataKey="nome" width={140} />
          <Tooltip formatter={(value) => formatBRL(Number(value))} />
          <Bar dataKey="lucro" fill="#16a34a" name="Lucro mensal" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
