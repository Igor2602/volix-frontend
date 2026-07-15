# Dashboard de Rentabilidade do Catálogo — Design

**Data:** 2026-07-15
**Status:** Aprovado

## 1. Objetivo

Painel que responde a três perguntas a partir do catálogo de produtos:

1. Quais produtos **geram lucro**.
2. Quais **operam no prejuízo**.
3. **Onde o resultado está concentrado** (ranking dos maiores lucros).

Cada produto possui preço de venda, custo unitário de aquisição e demanda mensal (unidades vendidas por mês). Todos os indicadores são derivados desses três campos.

## 2. Entrada de dados

Fonte: `src/services/data.json` (20 produtos, estático/local). O JSON contém "sujeira" que define as regras de negócio:

| Campo | Situação | Exemplos |
|-------|----------|----------|
| `preco` | número **ou** string BR | `129.9`; `"1.299,90"` (P02); `"249,90"` (P10) |
| `preco` | zero | `0` (P06 Brinde Adesivos) |
| `custo` | `null` | P04 Hub USB-C, P15 Smartwatch Básico |
| `custo` | maior que o preço | P12 Power Bank (custo 205 > preço 179,90) |

## 3. Regras de negócio (camada de service)

Toda a lógica de normalização e cálculo vive no service. Entrada suja → saída normalizada e fortemente tipada.

### 3.1. Parse de preço

`parsePrice(value: number | string): number`

- Número → retorna como está.
- String no formato BR: remove separador de milhar `.` e troca decimal `,` por `.` → `"1.299,90"` vira `1299.9`.

### 3.2. Fórmulas (valores mensais)

- `receita = preço × demanda`
- `lucro = (preço − custo) × demanda`
- `margem% = (preço − custo) / preço` (margem sobre o preço de venda)

### 3.3. Normalização por produto → `CatalogRow`

| Caso | Regra | `status` |
|------|-------|----------|
| Normal | receita, lucro e margem calculados; lucro ≥ 0 | `profit` |
| Normal com prejuízo | idem; lucro < 0 (ex.: P12 custo > preço) | `loss` |
| `custo: null` (P04, P15) | `margem`, `receita`, `lucro` = `null` (exibidos como "—"). **Excluído** do resumo consolidado e do gráfico | `incomplete` |
| `preco: 0` (P06 brinde) | `receita = 0`; `lucro = −custo × demanda` (prejuízo real); `margem = null` ("—", evita divisão por zero). **Incluído** no resumo | `loss` |

### 3.4. Resumo consolidado

Calculado **apenas** sobre linhas com `status ≠ incomplete`:

- `receitaTotal = Σ receita`
- `lucroTotal = Σ lucro`
- `margemConsolidada = lucroTotal / receitaTotal`

### 3.5. Top 10 (concentração do resultado)

Linhas com `status ≠ incomplete`, ordenadas por `lucro` decrescente, cortadas nas 10 primeiras.

## 4. Tipos (`src/types/product.ts`)

- `RawProduct` — shape cru do JSON: `{ id: string; nome: string; preco: number | string; custo: number | null; demanda: number }`.
- `ProductStatus = 'profit' | 'loss' | 'incomplete'`.
- `CatalogRow` — normalizado: `id`, `nome`, `preco: number | null`, `custo: number | null`, `demanda: number`, `margem: number | null`, `receita: number | null`, `lucro: number | null`, `status: ProductStatus`.
- `CatalogSummary` — `{ receitaTotal: number; lucroTotal: number; margemConsolidada: number }`.

## 5. Arquitetura de arquivos

Respeita a estrutura já existente (`components`, `hooks`, `services`, `types`, `utils`).

```
src/
├── types/product.ts              # RawProduct, CatalogRow, CatalogSummary, ProductStatus
├── utils/
│   ├── parse-price.ts            # parsePrice (número | string BR)
│   └── currency.ts               # formatBRL, formatPercent (Intl pt-BR), "—" para null
├── services/
│   ├── data.json                 # (existente)
│   └── catalog.service.ts        # normalizeProduct, buildCatalog, getTopProfit
├── hooks/
│   ├── use-catalog.ts            # React Query → { rows, summary, topProfit }
│   └── use-catalog-table.ts      # estado de busca + ordenação por margem (useMemo)
├── components/
│   └── dashboard/
│       ├── summary-cards.tsx     # 3 cards: receita, lucro, margem
│       ├── catalog-table.tsx     # tabela + header clicável (margem) + cor por status
│       ├── search-input.tsx      # busca por nome
│       └── top-profit-chart.tsx  # Recharts BarChart horizontal
└── app/page.tsx                  # compõe o dashboard
```

## 6. Camada de dados em runtime

`useCatalog()` usa React Query: a `queryFn` chama o service, que importa e processa o `data.json`, retornando `{ rows, summary, topProfit }`. Mantém a arquitetura React Query da stack e deixa pronto para trocar por uma API real futuramente (basta alterar a `queryFn`).

## 7. Componentes e comportamento

### SummaryCards
Três cards: Receita total, Lucro total, Margem consolidada. Valores em R$/% no formato pt-BR. Lucro negativo destacado em vermelho.

### CatalogTable
Uma linha por produto com colunas: nome, preço, custo, margem %, receita, lucro.

- **Busca**: filtra por nome, client-side, case-insensitive.
- **Ordenação**: clique no cabeçalho da coluna **Margem** alterna ascendente/descendente. Linhas `incomplete` (margem `null`) vão sempre para o fim, independentemente da direção.
- **Cor por status**: `profit` verde, `loss` vermelho, `incomplete` cinza.
- Valores `null` renderizados como "—".

### SearchInput
Input controlado de busca por nome; alimenta o filtro da tabela via `use-catalog-table`.

### TopProfitChart
Recharts `BarChart` com `layout="vertical"` (barras horizontais para acomodar nomes longos). Eixo Y = nome do produto, eixo X = lucro mensal. Tooltip com valor formatado em R$. Top 10 por lucro.

## 8. Formatação monetária

`Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })` para valores em R$. Margem em percentual pt-BR. Qualquer valor `null` → `"—"`.

## 9. Estratégia de testes (Vitest, TDD)

- `parse-price.test.ts` — número; string BR com milhar (`"1.299,90"`), sem milhar (`"249,90"`), decimais.
- `catalog.service.test.ts` — cada caso da §3.3 (normal profit, normal loss custo>preço, custo null → incomplete, brinde preço 0), resumo consolidado (§3.4) e top 10 (§3.5).
- `currency.test.ts` — formatação R$, percentual e `"—"` para `null`.
- `use-catalog-table.test.ts` — busca filtra por nome; ordenação por margem alterna direção; incompletos no fim.
- `catalog-table.test.tsx` / `summary-cards.test.tsx` — render e interação (sort/busca) com `renderWithProviders`.

## 10. Dependência nova

Adicionar `recharts` às dependências do projeto.

## 11. Fora de escopo (YAGNI)

- Persistência ou edição de produtos.
- Filtros além de busca por nome e ordenação por margem.
- Paginação (catálogo de 20 itens).
- Múltiplos períodos / séries temporais (demanda é mensal fixa).
