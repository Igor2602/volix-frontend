# Volix — Regras do Projeto

Dashboard de análise de rentabilidade de um catálogo de produtos.

## Stack

- **Next.js 16** (App Router) + **React 19** + **TypeScript strict**
- **@tanstack/react-query** — camada de dados assíncrona
- **Recharts** — gráfico de barras
- **Tailwind CSS v4** (tokens em `@theme`, `src/app/globals.css`)
- **Vitest** + Testing Library — testes

> Atenção: esta versão do Next tem breaking changes. Antes de mexer em APIs do
> framework, consulte `node_modules/next/dist/docs/` (ver `AGENTS.md`).

## Comandos

```bash
npm run dev            # servidor de desenvolvimento
npm run build          # build de produção
npm run test           # testes (vitest run)
npm run test:watch     # testes em watch
npm run lint           # eslint
npx tsc --noEmit       # type-check
node scripts/responsive-check.mjs   # smoke responsivo com Playwright
```

## Estrutura

```
src/
├── types/product.ts        # Product (dado cru), ProductRow (calculado), CatalogTotals
├── lib/
│   ├── calculations.ts     # funções PURAS de cálculo (revenue/profit/margin/…)
│   └── format.ts           # formatCurrency / formatPercent (pt-BR)
├── utils/parse-price.ts    # parse de preço número | string BR
├── services/catalog.ts     # buildCatalog / buildRow / topByProfit (usa data.json)
├── hooks/
│   ├── use-catalog.ts       # React Query → { rows, totals, topProfit }
│   └── use-catalog-table.ts # busca + ordenação + paginação (estado de UI)
├── components/
│   ├── ui/                  # primitivos REUTILIZÁVEIS e agnósticos de domínio
│   │   ├── stat-card.tsx
│   │   ├── search-input.tsx
│   │   └── pagination.tsx
│   └── dashboard/           # composição desta tela
│       ├── dashboard.tsx    # container (chama useCatalog)
│       ├── section-head.tsx
│       ├── summary-cards.tsx
│       ├── products-table.tsx
│       └── profit-chart.tsx
└── app/                     # layout + page (page.tsx renderiza <Dashboard/>)
```

## Regras de negócio (NÃO alterar sem pedido explícito)

- `receita = preço × demanda`
- `lucro = (preço − custo) × demanda`
- `margem = ((preço − custo) / preço) × 100`
- `margem consolidada = lucro total / receita total × 100` — **usa os totais**, NUNCA a média das margens individuais.

Tratamento de dados sujos (`data.json`):

- Preço pode vir como **string BR** (`"1.299,90"`) → `parsePrice` converte antes de calcular.
- **`custo: null`** → sem lucro nem margem; produto fica **fora** dos totais e do gráfico (`status: "incomplete"`).
- **`preço: 0`** → margem indefinida exibida como `"—"` (evita divisão por zero); o produto ainda conta como prejuízo (lucro = −custo × demanda).
- **Nunca** deve chegar `NaN`/`Infinity` na interface. Divisões guardadas (`preço 0`, `receita 0`).

## Convenções

- **API de cálculo em inglês** (`revenue`, `profit`, `margin`, `totalRevenue`, `totalProfit`, `consolidatedMargin`); os **campos do dado seguem o `data.json` em pt-BR** (`nome`, `preco`, `custo`, `demanda`).
- `margin`/`consolidatedMargin` retornam o **percentual já ×100** (ex.: `47.6`). `formatPercent` só acrescenta `%`.
- Valores não aplicáveis são `null` no modelo e `"—"` na tela.
- Monetário sempre pt-BR via `Intl.NumberFormat` (`formatCurrency`).
- **TypeScript strict**, `noUncheckedIndexedAccess`: sem `any`, todo ausente é `| null` explícito.
- **Funções de cálculo puras** (sem efeitos colaterais) e componentes **prop-driven** — pensados para reuso com outros dados.
- **TDD**: escreva o teste antes; testes verificam comportamento real (não mocks triviais).
- Tailwind: use os tokens (`bg-surface`, `text-ink`, `text-profit`, `text-loss`, `border-hairline`, …) definidos em `globals.css`.

## Camadas (separação de responsabilidades)

`lib/calculations` (regra pura) → `services/catalog` (monta linhas + totais a partir do `data.json`) → `hooks` (React Query + estado de UI) → `components/dashboard` (apresentação) usando `components/ui` (primitivos). A regra de negócio vive **só** em `lib/calculations`; não duplicar fórmulas nos componentes.
