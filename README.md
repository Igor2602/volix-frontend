# Volix — Dashboard de Rentabilidade do Catálogo

Painel que mostra **quais produtos geram lucro, quais operam no prejuízo e onde
o resultado está concentrado**, a partir de preço, custo e demanda mensal de
cada produto.

- **Cards de resumo:** receita total, lucro total e margem consolidada.
- **Gráfico:** top 10 produtos por lucro mensal (barras horizontais).
- **Tabela:** um produto por linha (nome, preço, custo, margem, receita, lucro),
  com busca por nome, ordenação por margem e paginação (5/10/20).

## Links

- **Demo (Vercel):** https://volix-frontend-eight.vercel.app/
- **`main`** — resultado final desenvolvido.
- **`time-limit-snapshot`** — estado no momento em que foi pedido para parar o
  teste (referência de "antes/depois").

## Tecnologias

| Tecnologia | Uso |
|-----------|-----|
| **Next.js 16 (App Router)** | Framework React, roteamento e build |
| **TypeScript (strict)** | Tipagem forte de ponta a ponta |
| **React Query** | Camada de dados assíncrona (pronta para trocar por API) |
| **Recharts** | Gráfico de barras |
| **Tailwind CSS v4** | Estilização por tokens |
| **Vitest + Testing Library** | Testes unitários e de componente |

### Por que essas bibliotecas

- **React Query**: mesmo com dado local (`data.json`), isola o acesso a dados
  num hook (`useCatalog`). Trocar para uma API real depois é mudar só a
  `queryFn` — o resto do app não muda. Traz cache e estados de loading/erro de
  graça.
- **Recharts**: API declarativa em React, `ResponsiveContainer` pronto e leve
  para um gráfico de barras — sem configuração de canvas manual.
- **Tailwind v4**: tokens de tema em CSS (`@theme`) e estilos co-localizados,
  sem CSS global espalhado.
- **Vitest**: mesmo runner do ecossistema Vite, rápido, compatível com
  Testing Library e com `jsdom`.
- **Tabela sem biblioteca de tabela**: a tabela é HTML puro estilizado (sem
  data-grid), como pede o desafio — busca, ordenação e paginação são
  implementadas à mão no hook `useCatalogTable`.

## Prioridades e decisões de desenvolvimento

A prioridade número um foi a **correção das regras de negócio sobre dados
sujos**: o `data.json` mistura preços como número e como string BR, custos
`null` e um produto com preço `0`, então a primeira decisão foi concentrar toda
a regra em funções puras e testadas (`src/lib/calculations.ts`), garantindo que
nenhum `NaN` ou divisão por zero chegue à interface e que a margem consolidada
use `lucro total ÷ receita total` (não a média das margens). Em seguida vieram
**tipagem forte** (TypeScript `strict`, valores ausentes sempre `null` explícito,
zero `any`) e **separação de responsabilidades** em camadas — cálculo puro →
serviço que monta o catálogo → hooks (React Query + estado de UI) →
apresentação — para que os componentes ficassem finos, reutilizáveis e fáceis de
testar. Só depois disso investi na **experiência visual e responsividade**
(design coeso, cards que não estouram via container queries, tabela com busca,
ordenação, paginação e acessibilidade), validando os breakpoints com Playwright.
As decisões de produto sobre os dados sujos (custo `null` fora dos consolidados,
preço `0` como prejuízo com margem `—`) estão detalhadas abaixo; a régua foi
sempre **priorizar correção e clareza antes de sofisticação**.

## Como executar

```bash
npm install
npm run dev        # http://localhost:3000
```

Outros comandos:

```bash
npm run build      # build de produção
npm run test       # testes
npm run lint       # eslint
```

## Regras de cálculo

```
receita = preço × demanda
lucro   = (preço − custo) × demanda
margem  = ((preço − custo) / preço) × 100
margem consolidada = lucro total / receita total × 100
```

## Decisões tomadas

O `data.json` tem particularidades que exigiram decisões explícitas:

- **Preço em string BR** (`"1.299,90"`, `"249,90"`): convertido para `number`
  com `parsePrice` **antes** de qualquer cálculo (remove o separador de milhar
  `.` e troca a vírgula decimal por ponto).
- **Custo `null`** (ex.: *Hub USB-C*, *Smartwatch Básico*): não dá para calcular
  lucro nem margem de forma confiável, então esses produtos aparecem na tabela
  com `—` e **ficam fora do resumo consolidado e do gráfico**.
- **Preço `0`** (ex.: *Brinde Adesivos*): a margem seria uma divisão por zero,
  então é exibida como `—`. O produto continua contando como **prejuízo**
  (lucro = −custo × demanda), pois há custo de aquisição.
- **`NaN`/`Infinity` nunca chegam à interface**: toda divisão é guardada
  (preço 0 e receita 0), e valores não aplicáveis viram `null` no modelo e `—`
  na tela.
- **Formatação pt-BR** com `Intl.NumberFormat` (`R$ 1.234,56` e `23,4%`).

### Por que a margem consolidada usa lucro total / receita total

A margem consolidada é calculada como **`lucro total ÷ receita total × 100`**, e
**não** como a média aritmética das margens individuais.

A média das margens trata todos os produtos com o mesmo peso — um item que vende
5 unidades pesaria igual a um que vende 5.000. Isso distorce o resultado do
negócio. Usar os totais dá a **margem ponderada pelo volume**: reflete quanto do
faturamento real do catálogo virou lucro. É a métrica correta para "qual a
rentabilidade do catálogo como um todo".

Exemplo: um produto com margem de 80% mas receita minúscula não deve mascarar
vários produtos de margem baixa que concentram o faturamento — a média diria 
que está tudo ótimo; a margem consolidada mostra a realidade.

## Estrutura

Ver [`CLAUDE.md`](./CLAUDE.md) para a arquitetura completa e as convenções.
Resumidamente: regra de negócio pura em `src/lib/calculations.ts`, montagem do
catálogo em `src/services/catalog.ts`, dados via `src/hooks`, e UI em
`src/components` (primitivos reutilizáveis em `ui/`, composição em `dashboard/`).
