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
