"use client";

import { useCatalog } from "@/hooks/use-catalog";
import { SummaryCards } from "./summary-cards";
import { CatalogTable } from "./catalog-table";
import { TopProfitChart } from "./top-profit-chart";

export function Dashboard() {
  const { data, isLoading, isError } = useCatalog();

  if (isLoading) {
    return <p className="p-8 text-gray-500">Carregando catálogo...</p>;
  }
  if (isError || !data) {
    return <p className="p-8 text-red-600">Erro ao carregar o catálogo.</p>;
  }

  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-8 p-6">
      <header>
        <h1 className="text-2xl font-bold">Rentabilidade do Catálogo</h1>
        <p className="text-sm text-gray-500">
          Receita, lucro e margem por produto (valores mensais)
        </p>
      </header>

      <SummaryCards summary={data.summary} />

      <section>
        <h2 className="mb-4 text-lg font-semibold">Top 10 — maior lucro mensal</h2>
        <TopProfitChart rows={data.topProfit} />
      </section>

      <section>
        <h2 className="mb-4 text-lg font-semibold">Catálogo</h2>
        <CatalogTable rows={data.rows} />
      </section>
    </main>
  );
}
