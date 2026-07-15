"use client";

import { useCatalog } from "@/hooks/use-catalog";
import { SectionHead } from "./section-head";
import { SummaryCards } from "./summary-cards";
import { ProductsTable } from "./products-table";
import { ProfitChart } from "./profit-chart";

function Hero() {
  return (
    <header className="rise">
      <p className="flex items-center gap-2 text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-accent">
        <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-accent" />
        Volix · Análise de catálogo
      </p>
      <h1 className="mt-4 font-display text-4xl font-medium tracking-tight text-ink sm:text-5xl">
        Rentabilidade do Catálogo
      </h1>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
        Onde o resultado se concentra — receita, lucro e margem por produto, em
        valores mensais.
      </p>
    </header>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <main className="relative z-0 mx-auto flex w-full max-w-6xl flex-col gap-12 px-5 py-10 sm:px-8 sm:py-16">
      {children}
    </main>
  );
}

export function Dashboard() {
  const { data, isLoading, isError } = useCatalog();

  if (isLoading) {
    return (
      <Shell>
        <Hero />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-36 animate-pulse rounded-2xl border border-hairline bg-surface"
            />
          ))}
        </div>
        <div className="h-[460px] animate-pulse rounded-2xl border border-hairline bg-surface" />
      </Shell>
    );
  }

  if (isError || !data) {
    return (
      <Shell>
        <Hero />
        <div className="rounded-2xl border border-loss/30 bg-loss-soft p-6 text-loss">
          <p className="font-medium">Não foi possível carregar o catálogo.</p>
          <p className="mt-1 text-sm text-loss/80">
            Verifique a fonte de dados e tente novamente.
          </p>
        </div>
      </Shell>
    );
  }

  return (
    <Shell>
      <Hero />

      <section>
        <SectionHead index="01" eyebrow="Resumo" title="Consolidado do catálogo" />
        <SummaryCards totals={data.totals} />
      </section>

      <section>
        <SectionHead
          index="02"
          eyebrow="Concentração"
          title="Top 10 — maior lucro mensal"
        />
        <ProfitChart rows={data.topProfit} />
      </section>

      <section>
        <SectionHead index="03" eyebrow="Detalhe" title="Catálogo completo" />
        <ProductsTable rows={data.rows} />
      </section>
    </Shell>
  );
}
