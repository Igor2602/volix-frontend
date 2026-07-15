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
