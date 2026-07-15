# Dashboard de Rentabilidade do Catálogo — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Construir um painel que mostra receita, lucro e margem por produto, destaca lucro vs. prejuízo, resume o consolidado e ranqueia os 10 maiores lucros mensais.

**Architecture:** Camada de service pura normaliza o `data.json` (sujo) em `CatalogRow[]` + `CatalogSummary`, aplicando as regras de negócio. Um hook React Query (`useCatalog`) expõe os dados; um hook de UI (`useCatalogTable`) cuida de busca/ordenação. Componentes de apresentação (cards, tabela, gráfico Recharts) consomem esses dados. Home (`page.tsx`) renderiza um container client `Dashboard`.

**Tech Stack:** Next.js 16 (App Router), TypeScript strict, React Query (@tanstack/react-query), Recharts, Vitest + Testing Library, Tailwind.

## Global Constraints

- TypeScript `strict` + `noUncheckedIndexedAccess` já ativos — sem `any`, todo valor ausente é `| null` explícito.
- Todos os valores monetários formatados em pt-BR: `Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })`.
- Valores `null` sempre renderizados como `"—"`.
- Margem armazenada como fração (ex.: `0.4`), formatada com `style: 'percent'`.
- Fórmulas mensais: `receita = preço×demanda`, `lucro = (preço−custo)×demanda`, `margem = (preço−custo)/preço`.
- Import de alias `@/*` → `src/*`.
- Cada commit termina com o trailer `Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>`.
- Testes rodam com `npm run test` (vitest run) ou `npx vitest run <arquivo>`.

---

### Task 1: Utilitário `parsePrice`

**Files:**
- Create: `src/utils/parse-price.ts`
- Test: `src/utils/parse-price.test.ts`

**Interfaces:**
- Consumes: nada.
- Produces: `parsePrice(value: number | string): number`.

- [ ] **Step 1: Write the failing test**

```ts
// src/utils/parse-price.test.ts
import { describe, it, expect } from "vitest";
import { parsePrice } from "@/utils/parse-price";

describe("parsePrice", () => {
  it("retorna número inalterado", () => {
    expect(parsePrice(129.9)).toBe(129.9);
    expect(parsePrice(0)).toBe(0);
  });

  it("converte string BR com separador de milhar", () => {
    expect(parsePrice("1.299,90")).toBe(1299.9);
  });

  it("converte string BR sem milhar", () => {
    expect(parsePrice("249,90")).toBe(249.9);
  });

  it("lança erro para string inválida", () => {
    expect(() => parsePrice("abc")).toThrow();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/utils/parse-price.test.ts`
Expected: FAIL — `parsePrice` não existe / módulo não encontrado.

- [ ] **Step 3: Write minimal implementation**

```ts
// src/utils/parse-price.ts
export function parsePrice(value: number | string): number {
  if (typeof value === "number") return value;
  const normalized = value.replace(/\./g, "").replace(",", ".");
  const parsed = Number(normalized);
  if (Number.isNaN(parsed)) {
    throw new Error(`Preço inválido: ${value}`);
  }
  return parsed;
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/utils/parse-price.test.ts`
Expected: PASS (4 testes).

- [ ] **Step 5: Commit**

```bash
git add src/utils/parse-price.ts src/utils/parse-price.test.ts
git commit -m "feat: parsePrice para número e string BR

Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>"
```

---

### Task 2: Utilitário de formatação `currency`

**Files:**
- Create: `src/utils/currency.ts`
- Test: `src/utils/currency.test.ts`

**Interfaces:**
- Consumes: nada.
- Produces: `formatBRL(value: number | null): string`, `formatPercent(value: number | null): string`.

- [ ] **Step 1: Write the failing test**

```ts
// src/utils/currency.test.ts
import { describe, it, expect } from "vitest";
import { formatBRL, formatPercent } from "@/utils/currency";

describe("formatBRL", () => {
  it("formata valor em reais pt-BR", () => {
    expect(formatBRL(1299.9)).toContain("1.299,90");
    expect(formatBRL(1299.9)).toContain("R$");
  });

  it("formata valor negativo", () => {
    expect(formatBRL(-7100)).toContain("7.100,00");
  });

  it("retorna traço para null", () => {
    expect(formatBRL(null)).toBe("—");
  });
});

describe("formatPercent", () => {
  it("formata fração como percentual pt-BR", () => {
    expect(formatPercent(0.4)).toBe("40,0%");
  });

  it("retorna traço para null", () => {
    expect(formatPercent(null)).toBe("—");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/utils/currency.test.ts`
Expected: FAIL — módulo não encontrado.

- [ ] **Step 3: Write minimal implementation**

```ts
// src/utils/currency.ts
const brlFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

const percentFormatter = new Intl.NumberFormat("pt-BR", {
  style: "percent",
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

export function formatBRL(value: number | null): string {
  if (value === null) return "—";
  return brlFormatter.format(value);
}

export function formatPercent(value: number | null): string {
  if (value === null) return "—";
  return percentFormatter.format(value);
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/utils/currency.test.ts`
Expected: PASS (5 testes).

> Nota: `Intl` usa espaço não-quebrável entre `R$` e o número; por isso os testes usam `toContain` nos dígitos, não igualdade exata da string inteira.

- [ ] **Step 5: Commit**

```bash
git add src/utils/currency.ts src/utils/currency.test.ts
git commit -m "feat: formatBRL e formatPercent em pt-BR

Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>"
```

---

### Task 3: Tipos + `catalog.service`

**Files:**
- Create: `src/types/product.ts`
- Create: `src/services/catalog.service.ts`
- Test: `src/services/catalog.service.test.ts`

**Interfaces:**
- Consumes: `parsePrice` (Task 1); `src/services/data.json` (existente).
- Produces:
  - `RawProduct`, `ProductStatus = 'profit' | 'loss' | 'incomplete'`, `CatalogRow`, `CatalogSummary` (tipos).
  - `normalizeProduct(raw: RawProduct): CatalogRow`
  - `buildCatalog(raw?: RawProduct[]): { rows: CatalogRow[]; summary: CatalogSummary }`
  - `getTopProfit(rows: CatalogRow[], limit?: number): CatalogRow[]`

- [ ] **Step 1: Write the types**

```ts
// src/types/product.ts
export interface RawProduct {
  id: string;
  nome: string;
  preco: number | string;
  custo: number | null;
  demanda: number;
}

export type ProductStatus = "profit" | "loss" | "incomplete";

export interface CatalogRow {
  id: string;
  nome: string;
  preco: number | null;
  custo: number | null;
  demanda: number;
  margem: number | null;
  receita: number | null;
  lucro: number | null;
  status: ProductStatus;
}

export interface CatalogSummary {
  receitaTotal: number;
  lucroTotal: number;
  margemConsolidada: number;
}
```

- [ ] **Step 2: Write the failing test**

```ts
// src/services/catalog.service.test.ts
import { describe, it, expect } from "vitest";
import {
  normalizeProduct,
  buildCatalog,
  getTopProfit,
} from "@/services/catalog.service";
import type { RawProduct } from "@/types/product";

const normal: RawProduct = { id: "N", nome: "Normal", preco: 100, custo: 60, demanda: 10 };
const brString: RawProduct = { id: "S", nome: "BR", preco: "1.299,90", custo: 720, demanda: 2 };
const noCost: RawProduct = { id: "C", nome: "SemCusto", preco: 149, custo: null, demanda: 430 };
const brinde: RawProduct = { id: "B", nome: "Brinde", preco: 0, custo: 2.5, demanda: 3000 };
const loss: RawProduct = { id: "L", nome: "Prejuizo", preco: 179.9, custo: 205, demanda: 260 };

describe("normalizeProduct", () => {
  it("calcula receita, lucro, margem e status profit", () => {
    const row = normalizeProduct(normal);
    expect(row.receita).toBe(1000);
    expect(row.lucro).toBe(400);
    expect(row.margem).toBeCloseTo(0.4);
    expect(row.status).toBe("profit");
  });

  it("parseia preço em string BR", () => {
    const row = normalizeProduct(brString);
    expect(row.preco).toBe(1299.9);
    expect(row.receita).toBe(2599.8);
  });

  it("marca custo null como incomplete com campos null", () => {
    const row = normalizeProduct(noCost);
    expect(row.status).toBe("incomplete");
    expect(row.margem).toBeNull();
    expect(row.receita).toBeNull();
    expect(row.lucro).toBeNull();
    expect(row.preco).toBe(149);
  });

  it("trata brinde (preço 0) como prejuízo com margem null", () => {
    const row = normalizeProduct(brinde);
    expect(row.receita).toBe(0);
    expect(row.lucro).toBe(-7500);
    expect(row.margem).toBeNull();
    expect(row.status).toBe("loss");
  });

  it("marca custo > preço como loss com margem negativa", () => {
    const row = normalizeProduct(loss);
    expect(row.lucro).toBeCloseTo(-6526);
    expect(row.margem).toBeLessThan(0);
    expect(row.status).toBe("loss");
  });
});

describe("buildCatalog", () => {
  it("consolida apenas linhas não-incomplete", () => {
    const { rows, summary } = buildCatalog([normal, noCost, brinde]);
    expect(rows).toHaveLength(3);
    expect(summary.receitaTotal).toBe(1000); // normal 1000 + brinde 0
    expect(summary.lucroTotal).toBe(-7100); // normal 400 + brinde -7500
    expect(summary.margemConsolidada).toBeCloseTo(-7.1);
  });
});

describe("getTopProfit", () => {
  it("ordena por lucro desc e exclui incomplete", () => {
    const { rows } = buildCatalog([normal, noCost, brinde, loss]);
    const top = getTopProfit(rows);
    expect(top).toHaveLength(3); // noCost excluído
    expect(top[0]?.id).toBe("N"); // maior lucro
    expect(top.some((r) => r.id === "C")).toBe(false);
  });

  it("respeita o limite", () => {
    const { rows } = buildCatalog([normal, brinde, loss]);
    expect(getTopProfit(rows, 1)).toHaveLength(1);
  });
});
```

- [ ] **Step 3: Run test to verify it fails**

Run: `npx vitest run src/services/catalog.service.test.ts`
Expected: FAIL — `catalog.service` não existe.

- [ ] **Step 4: Write the service implementation**

```ts
// src/services/catalog.service.ts
import rawData from "./data.json";
import { parsePrice } from "@/utils/parse-price";
import type {
  CatalogRow,
  CatalogSummary,
  ProductStatus,
  RawProduct,
} from "@/types/product";

export function normalizeProduct(raw: RawProduct): CatalogRow {
  const preco = parsePrice(raw.preco);
  const { id, nome, custo, demanda } = raw;

  // Custo ausente: não dá para calcular margem/lucro → linha incompleta.
  if (custo === null) {
    return {
      id,
      nome,
      preco,
      custo: null,
      demanda,
      margem: null,
      receita: null,
      lucro: null,
      status: "incomplete",
    };
  }

  const receita = preco * demanda;
  const lucro = (preco - custo) * demanda;
  // Preço 0 (brinde) → margem indefinida (evita divisão por zero).
  const margem = preco > 0 ? (preco - custo) / preco : null;
  const status: ProductStatus = lucro >= 0 ? "profit" : "loss";

  return { id, nome, preco, custo, demanda, margem, receita, lucro, status };
}

export function buildCatalog(
  raw: RawProduct[] = rawData as unknown as RawProduct[],
): { rows: CatalogRow[]; summary: CatalogSummary } {
  const rows = raw.map(normalizeProduct);
  const included = rows.filter((row) => row.status !== "incomplete");

  const receitaTotal = included.reduce((acc, row) => acc + (row.receita ?? 0), 0);
  const lucroTotal = included.reduce((acc, row) => acc + (row.lucro ?? 0), 0);
  const margemConsolidada = receitaTotal > 0 ? lucroTotal / receitaTotal : 0;

  return { rows, summary: { receitaTotal, lucroTotal, margemConsolidada } };
}

export function getTopProfit(rows: CatalogRow[], limit = 10): CatalogRow[] {
  return rows
    .filter((row) => row.status !== "incomplete")
    .sort((a, b) => (b.lucro ?? 0) - (a.lucro ?? 0))
    .slice(0, limit);
}
```

- [ ] **Step 5: Run test to verify it passes**

Run: `npx vitest run src/services/catalog.service.test.ts`
Expected: PASS (todos os describes).

- [ ] **Step 6: Commit**

```bash
git add src/types/product.ts src/services/catalog.service.ts src/services/catalog.service.test.ts
git commit -m "feat: catalog service com regras de rentabilidade

Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>"
```

---

### Task 4: Hook `useCatalog` (React Query)

**Files:**
- Create: `src/hooks/use-catalog.ts`
- Test: `src/hooks/use-catalog.test.tsx`

**Interfaces:**
- Consumes: `buildCatalog`, `getTopProfit` (Task 3); `CatalogRow`, `CatalogSummary` (Task 3).
- Produces:
  - `CatalogData = { rows: CatalogRow[]; summary: CatalogSummary; topProfit: CatalogRow[] }`
  - `catalogKeys` (query keys)
  - `useCatalog(): UseQueryResult<CatalogData, Error>`

- [ ] **Step 1: Write the failing test**

```tsx
// src/hooks/use-catalog.test.tsx
import { describe, it, expect } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { useCatalog } from "@/hooks/use-catalog";

function wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

describe("useCatalog", () => {
  it("retorna rows, summary e topProfit do catálogo real", async () => {
    const { result } = renderHook(() => useCatalog(), { wrapper });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data?.rows).toHaveLength(20);
    expect(result.current.data?.topProfit.length).toBeLessThanOrEqual(10);
    expect(result.current.data?.summary.receitaTotal).toBeGreaterThan(0);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/hooks/use-catalog.test.tsx`
Expected: FAIL — `use-catalog` não existe.

- [ ] **Step 3: Write minimal implementation**

```ts
// src/hooks/use-catalog.ts
import { useQuery, type UseQueryResult } from "@tanstack/react-query";
import { buildCatalog, getTopProfit } from "@/services/catalog.service";
import type { CatalogRow, CatalogSummary } from "@/types/product";

export interface CatalogData {
  rows: CatalogRow[];
  summary: CatalogSummary;
  topProfit: CatalogRow[];
}

export const catalogKeys = {
  all: ["catalog"] as const,
} as const;

export function useCatalog(): UseQueryResult<CatalogData, Error> {
  return useQuery<CatalogData, Error>({
    queryKey: catalogKeys.all,
    queryFn: async () => {
      const { rows, summary } = buildCatalog();
      return { rows, summary, topProfit: getTopProfit(rows) };
    },
  });
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/hooks/use-catalog.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/hooks/use-catalog.ts src/hooks/use-catalog.test.tsx
git commit -m "feat: hook useCatalog com React Query

Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>"
```

---

### Task 5: Hook `useCatalogTable` (busca + ordenação)

**Files:**
- Create: `src/hooks/use-catalog-table.ts`
- Test: `src/hooks/use-catalog-table.test.tsx`

**Interfaces:**
- Consumes: `CatalogRow` (Task 3).
- Produces:
  - `SortDirection = 'asc' | 'desc'`
  - `useCatalogTable(rows: CatalogRow[])` → `{ search: string; setSearch: (v: string) => void; sortDirection: SortDirection | null; toggleSort: () => void; visibleRows: CatalogRow[] }`

- [ ] **Step 1: Write the failing test**

```tsx
// src/hooks/use-catalog-table.test.tsx
import { describe, it, expect } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useCatalogTable } from "@/hooks/use-catalog-table";
import type { CatalogRow } from "@/types/product";

const rows: CatalogRow[] = [
  { id: "A", nome: "Alpha", preco: 100, custo: 60, demanda: 1, margem: 0.4, receita: 100, lucro: 40, status: "profit" },
  { id: "B", nome: "Beta", preco: 100, custo: 90, demanda: 1, margem: 0.1, receita: 100, lucro: 10, status: "profit" },
  { id: "C", nome: "Gamma", preco: 149, custo: null, demanda: 1, margem: null, receita: null, lucro: null, status: "incomplete" },
];

describe("useCatalogTable", () => {
  it("sem interação retorna todas as linhas na ordem original", () => {
    const { result } = renderHook(() => useCatalogTable(rows));
    expect(result.current.visibleRows.map((r) => r.id)).toEqual(["A", "B", "C"]);
  });

  it("filtra por nome (case-insensitive)", () => {
    const { result } = renderHook(() => useCatalogTable(rows));
    act(() => result.current.setSearch("alp"));
    expect(result.current.visibleRows.map((r) => r.id)).toEqual(["A"]);
  });

  it("ordena por margem desc no primeiro clique, incompletos no fim", () => {
    const { result } = renderHook(() => useCatalogTable(rows));
    act(() => result.current.toggleSort());
    expect(result.current.sortDirection).toBe("desc");
    expect(result.current.visibleRows.map((r) => r.id)).toEqual(["A", "B", "C"]);
  });

  it("alterna para asc no segundo clique, incompletos ainda no fim", () => {
    const { result } = renderHook(() => useCatalogTable(rows));
    act(() => result.current.toggleSort());
    act(() => result.current.toggleSort());
    expect(result.current.sortDirection).toBe("asc");
    expect(result.current.visibleRows.map((r) => r.id)).toEqual(["B", "A", "C"]);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/hooks/use-catalog-table.test.tsx`
Expected: FAIL — `use-catalog-table` não existe.

- [ ] **Step 3: Write minimal implementation**

```ts
// src/hooks/use-catalog-table.ts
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
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/hooks/use-catalog-table.test.tsx`
Expected: PASS (4 testes).

- [ ] **Step 5: Commit**

```bash
git add src/hooks/use-catalog-table.ts src/hooks/use-catalog-table.test.tsx
git commit -m "feat: hook useCatalogTable com busca e ordenação por margem

Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>"
```

---

### Task 6: Componente `SummaryCards`

**Files:**
- Create: `src/components/dashboard/summary-cards.tsx`
- Test: `src/components/dashboard/summary-cards.test.tsx`

**Interfaces:**
- Consumes: `CatalogSummary` (Task 3); `formatBRL`, `formatPercent` (Task 2).
- Produces: `SummaryCards({ summary }: { summary: CatalogSummary })`.

- [ ] **Step 1: Write the failing test**

```tsx
// src/components/dashboard/summary-cards.test.tsx
import { describe, it, expect } from "vitest";
import { screen, renderWithProviders } from "@/test/test-utils";
import { SummaryCards } from "@/components/dashboard/summary-cards";

describe("SummaryCards", () => {
  it("exibe receita, lucro e margem formatados", () => {
    renderWithProviders(
      <SummaryCards
        summary={{ receitaTotal: 1000, lucroTotal: -7100, margemConsolidada: -7.1 }}
      />,
    );
    expect(screen.getByText("Receita total")).toBeInTheDocument();
    expect(screen.getByText("Lucro total")).toBeInTheDocument();
    expect(screen.getByText("Margem consolidada")).toBeInTheDocument();
    expect(screen.getByText(/7\.100,00/)).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/components/dashboard/summary-cards.test.tsx`
Expected: FAIL — componente não existe.

- [ ] **Step 3: Write minimal implementation**

```tsx
// src/components/dashboard/summary-cards.tsx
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
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/components/dashboard/summary-cards.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/components/dashboard/summary-cards.tsx src/components/dashboard/summary-cards.test.tsx
git commit -m "feat: SummaryCards com receita, lucro e margem consolidada

Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>"
```

---

### Task 7: Componentes `SearchInput` + `CatalogTable`

**Files:**
- Create: `src/components/dashboard/search-input.tsx`
- Create: `src/components/dashboard/catalog-table.tsx`
- Test: `src/components/dashboard/catalog-table.test.tsx`

**Interfaces:**
- Consumes: `useCatalogTable`, `SortDirection` (Task 5); `formatBRL`, `formatPercent` (Task 2); `CatalogRow` (Task 3).
- Produces:
  - `SearchInput({ value, onChange }: { value: string; onChange: (v: string) => void })`
  - `CatalogTable({ rows }: { rows: CatalogRow[] })`

- [ ] **Step 1: Write the failing test**

```tsx
// src/components/dashboard/catalog-table.test.tsx
import { describe, it, expect } from "vitest";
import userEvent from "@testing-library/user-event";
import { screen, renderWithProviders } from "@/test/test-utils";
import { CatalogTable } from "@/components/dashboard/catalog-table";
import type { CatalogRow } from "@/types/product";

const rows: CatalogRow[] = [
  { id: "A", nome: "Alpha", preco: 100, custo: 60, demanda: 1, margem: 0.4, receita: 100, lucro: 40, status: "profit" },
  { id: "B", nome: "Beta", preco: 100, custo: 90, demanda: 1, margem: 0.1, receita: 100, lucro: 10, status: "profit" },
  { id: "C", nome: "Gamma", preco: 149, custo: null, demanda: 1, margem: null, receita: null, lucro: null, status: "incomplete" },
];

describe("CatalogTable", () => {
  it("filtra as linhas pela busca por nome", async () => {
    const user = userEvent.setup();
    renderWithProviders(<CatalogTable rows={rows} />);

    await user.type(screen.getByLabelText("Buscar produto por nome"), "alp");

    expect(screen.getByText("Alpha")).toBeInTheDocument();
    expect(screen.queryByText("Beta")).not.toBeInTheDocument();
  });

  it("ordena por margem ao clicar no cabeçalho", async () => {
    const user = userEvent.setup();
    renderWithProviders(<CatalogTable rows={rows} />);

    await user.click(screen.getByRole("button", { name: /Margem/ }));

    const dataRows = screen.getAllByRole("row").slice(1); // pula o header
    // Primeiro clique = desc: Alpha (0.4), Beta (0.1), Gamma (incompleto) no fim.
    expect(dataRows[0]).toHaveTextContent("Alpha");
    expect(dataRows[dataRows.length - 1]).toHaveTextContent("Gamma");
  });

  it("renderiza campos null como traço", () => {
    renderWithProviders(<CatalogTable rows={rows} />);
    const gammaRow = screen.getByText("Gamma").closest("tr");
    expect(gammaRow).not.toBeNull();
    expect(gammaRow).toHaveTextContent("—");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/components/dashboard/catalog-table.test.tsx`
Expected: FAIL — componentes não existem.

- [ ] **Step 3: Write `SearchInput`**

```tsx
// src/components/dashboard/search-input.tsx
export function SearchInput({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <input
      type="search"
      placeholder="Buscar por nome..."
      value={value}
      onChange={(event) => onChange(event.target.value)}
      aria-label="Buscar produto por nome"
      className="w-full max-w-xs rounded-md border border-gray-300 px-3 py-2 text-sm"
    />
  );
}
```

- [ ] **Step 4: Write `CatalogTable`**

```tsx
// src/components/dashboard/catalog-table.tsx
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
```

- [ ] **Step 5: Run test to verify it passes**

Run: `npx vitest run src/components/dashboard/catalog-table.test.tsx`
Expected: PASS (3 testes).

- [ ] **Step 6: Commit**

```bash
git add src/components/dashboard/search-input.tsx src/components/dashboard/catalog-table.tsx src/components/dashboard/catalog-table.test.tsx
git commit -m "feat: CatalogTable com busca e ordenação por margem

Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>"
```

---

### Task 8: Componente `TopProfitChart` (Recharts)

**Files:**
- Modify: `package.json` (adiciona `recharts`)
- Create: `src/components/dashboard/top-profit-chart.tsx`

**Interfaces:**
- Consumes: `CatalogRow` (Task 3); `formatBRL` (Task 2); `recharts`.
- Produces: `TopProfitChart({ rows }: { rows: CatalogRow[] })`.

> Sem teste unitário: Recharts usa `ResponsiveContainer` (mede o DOM) e não renderiza de forma confiável em jsdom. A validação é feita pelo `npm run build` na Task 9. A lógica de dados (top 10) já é coberta em `getTopProfit` (Task 3).

- [ ] **Step 1: Install recharts**

Run: `npm install recharts`
Expected: `recharts` adicionado a `dependencies`.

- [ ] **Step 2: Write the component**

```tsx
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
          <Tooltip formatter={(value: number) => formatBRL(value)} />
          <Bar dataKey="lucro" fill="#16a34a" name="Lucro mensal" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
```

- [ ] **Step 3: Verify type-check passes**

Run: `npx tsc --noEmit`
Expected: sem erros.

- [ ] **Step 4: Commit**

```bash
git add package.json package-lock.json src/components/dashboard/top-profit-chart.tsx
git commit -m "feat: TopProfitChart com Recharts (barras horizontais)

Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>"
```

---

### Task 9: Container `Dashboard`, wiring da home e limpeza dos arquivos de demo

**Files:**
- Create: `src/components/dashboard/dashboard.tsx`
- Modify: `src/app/page.tsx`
- Delete: `src/services/todos.service.ts`, `src/hooks/use-todos.ts`, `src/components/todo-list.tsx`, `src/components/todo-list.test.tsx`, `src/types/todo.ts`

**Interfaces:**
- Consumes: `useCatalog` (Task 4); `SummaryCards` (Task 6); `CatalogTable` (Task 7); `TopProfitChart` (Task 8).
- Produces: `Dashboard()` (default export da home via `page.tsx`).

- [ ] **Step 1: Write the `Dashboard` container**

```tsx
// src/components/dashboard/dashboard.tsx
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
```

- [ ] **Step 2: Rewrite `page.tsx`**

```tsx
// src/app/page.tsx
import { Dashboard } from "@/components/dashboard/dashboard";

export default function Home() {
  return <Dashboard />;
}
```

- [ ] **Step 3: Delete demo files**

Run:
```bash
rm src/services/todos.service.ts src/hooks/use-todos.ts src/components/todo-list.tsx src/components/todo-list.test.tsx src/types/todo.ts
```

- [ ] **Step 4: Full verification suite**

Run: `npm run test`
Expected: PASS — todas as suites (parse-price, currency, catalog.service, use-catalog, use-catalog-table, summary-cards, catalog-table). Nenhuma referência a `todos`.

Run: `npx tsc --noEmit`
Expected: sem erros (nenhum import quebrado dos arquivos removidos).

Run: `npm run lint`
Expected: sem erros.

Run: `npm run build`
Expected: build de produção conclui; rota `/` gerada. Valida o render do Recharts no build.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat: dashboard de rentabilidade na home e remoção dos arquivos de demo

Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>"
```

---

## Self-Review

**Spec coverage:**
- §3.1 parsePrice → Task 1. ✅
- §3.2 fórmulas → Task 3 (`normalizeProduct`). ✅
- §3.3 normalização (normal/incomplete/brinde/loss) → Task 3 (testes cobrem os 4 casos). ✅
- §3.4 resumo consolidado → Task 3 (`buildCatalog`). ✅
- §3.5 top 10 → Task 3 (`getTopProfit`). ✅
- §4 tipos → Task 3. ✅
- §5 estrutura de arquivos → Tasks 1–9 seguem os caminhos exatos. ✅
- §6 React Query → Task 4. ✅
- §7 SummaryCards → Task 6; CatalogTable/SearchInput → Task 7; TopProfitChart → Task 8; comportamento de busca/sort/cor/"—" coberto. ✅
- §8 formatação pt-BR → Task 2. ✅
- §9 estratégia de testes → todas as suites listadas têm tasks (parse-price, catalog.service, currency, use-catalog-table, catalog-table, summary-cards). ✅
- §10 recharts → Task 8. ✅

**Placeholder scan:** Sem TBD/TODO; todo passo de código traz o código completo.

**Type consistency:** `CatalogRow`/`CatalogSummary`/`ProductStatus` definidos na Task 3 e usados de forma idêntica nas Tasks 4–9. `useCatalogTable` retorna `visibleRows`/`toggleSort`/`sortDirection` consumidos exatamente assim na Task 7. `CatalogData` (Task 4) usado no `Dashboard` (Task 9). `formatBRL`/`formatPercent` (Task 2) com assinatura `(number | null) => string` usados de forma consistente.
