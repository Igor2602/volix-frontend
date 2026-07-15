import { describe, it, expect } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useCatalogTable } from "@/hooks/use-catalog-table";
import type { ProductRow } from "@/types/product";

// Ordem de inserção diferente de qualquer ordenação por margem, com a linha
// incompleta (Gamma) no meio, para que os testes de ordenação sejam discriminantes.
const rows: ProductRow[] = [
  { id: "B", nome: "Beta", preco: 100, custo: 90, demanda: 1, margin: 10, revenue: 100, profit: 10, status: "profit" },
  { id: "C", nome: "Gamma", preco: 149, custo: null, demanda: 1, margin: null, revenue: null, profit: null, status: "incomplete" },
  { id: "A", nome: "Alpha", preco: 100, custo: 60, demanda: 1, margin: 40, revenue: 100, profit: 40, status: "profit" },
];

describe("useCatalogTable — busca e ordenação", () => {
  it("sem interação retorna todas as linhas na ordem original", () => {
    const { result } = renderHook(() => useCatalogTable(rows));
    expect(result.current.visibleRows.map((r) => r.id)).toEqual(["B", "C", "A"]);
  });

  it("filtra por nome (case-insensitive)", () => {
    const { result } = renderHook(() => useCatalogTable(rows));
    act(() => result.current.setSearch("ALP"));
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

  it("não muta o array original ao ordenar", () => {
    const snapshot = rows.map((r) => r.id);
    const { result } = renderHook(() => useCatalogTable(rows));
    act(() => result.current.toggleSort());
    expect(rows.map((r) => r.id)).toEqual(snapshot);
  });
});

describe("useCatalogTable — paginação", () => {
  const many: ProductRow[] = Array.from({ length: 12 }, (_, i) => ({
    id: `P${i}`,
    nome: `Produto ${i}`,
    preco: 100,
    custo: 50,
    demanda: 1,
    margin: 50,
    revenue: 100,
    profit: 50,
    status: "profit",
  }));

  it("padrão de 10 itens por página", () => {
    const { result } = renderHook(() => useCatalogTable(many));
    expect(result.current.pageSize).toBe(10);
    expect(result.current.visibleRows).toHaveLength(10);
    expect(result.current.pageCount).toBe(2);
    expect(result.current.total).toBe(12);
  });

  it("navega para a próxima página", () => {
    const { result } = renderHook(() => useCatalogTable(many));
    act(() => result.current.goToPage(2));
    expect(result.current.page).toBe(2);
    expect(result.current.visibleRows).toHaveLength(2);
  });

  it("muda o tamanho da página para 5 e reseta para a página 1", () => {
    const { result } = renderHook(() => useCatalogTable(many));
    act(() => result.current.goToPage(2));
    act(() => result.current.setPageSize(5));
    expect(result.current.pageSize).toBe(5);
    expect(result.current.page).toBe(1);
    expect(result.current.visibleRows).toHaveLength(5);
    expect(result.current.pageCount).toBe(3);
  });

  it("busca reseta a paginação", () => {
    const { result } = renderHook(() => useCatalogTable(many));
    act(() => result.current.goToPage(2));
    act(() => result.current.setSearch("Produto 1"));
    expect(result.current.page).toBe(1);
  });
});
