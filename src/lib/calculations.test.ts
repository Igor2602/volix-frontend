import { describe, it, expect } from "vitest";
import {
  revenue,
  profit,
  margin,
  totalRevenue,
  totalProfit,
  consolidatedMargin,
} from "@/lib/calculations";
import type { Product } from "@/types/product";

const normal: Product = { id: "N", nome: "Normal", preco: 100, custo: 60, demanda: 10 };
const brString: Product = { id: "S", nome: "BR", preco: "1.299,90", custo: 720, demanda: 2 };
const noCost: Product = { id: "C", nome: "SemCusto", preco: 149, custo: null, demanda: 430 };
const brinde: Product = { id: "B", nome: "Brinde", preco: 0, custo: 2.5, demanda: 3000 };
const loss: Product = { id: "L", nome: "Prejuizo", preco: 179.9, custo: 205, demanda: 260 };

describe("revenue", () => {
  it("preço × demanda", () => {
    expect(revenue(normal)).toBe(1000);
    expect(revenue(brinde)).toBe(0);
  });
  it("parseia preço em string BR", () => {
    expect(revenue(brString)).toBeCloseTo(2599.8);
  });
});

describe("profit", () => {
  it("(preço − custo) × demanda", () => {
    expect(profit(normal)).toBe(400);
    expect(profit(loss)).toBeCloseTo(-6526);
  });
  it("null quando custo ausente", () => {
    expect(profit(noCost)).toBeNull();
  });
  it("brinde (preço 0) gera prejuízo do custo", () => {
    expect(profit(brinde)).toBe(-7500);
  });
});

describe("margin (percentual ×100)", () => {
  it("((preço − custo) / preço) × 100", () => {
    expect(margin(normal)).toBeCloseTo(40);
    expect(margin(brString)).toBeCloseTo(44.6, 1);
  });
  it("null quando custo ausente", () => {
    expect(margin(noCost)).toBeNull();
  });
  it("null quando preço 0 (evita divisão por zero)", () => {
    expect(margin(brinde)).toBeNull();
  });
  it("negativa quando custo > preço", () => {
    expect(margin(loss)).toBeLessThan(0);
  });
});

describe("totais consolidados", () => {
  const products = [normal, noCost, brinde];

  it("totalRevenue exclui produtos sem custo", () => {
    // normal 1000 + brinde 0 (noCost fora)
    expect(totalRevenue(products)).toBe(1000);
  });
  it("totalProfit exclui produtos sem custo", () => {
    // normal 400 + brinde -7500
    expect(totalProfit(products)).toBe(-7100);
  });
  it("consolidatedMargin usa lucro total / receita total × 100", () => {
    expect(consolidatedMargin(products)).toBeCloseTo(-710);
  });
  it("consolidatedMargin não divide por zero (receita 0 → 0)", () => {
    expect(consolidatedMargin([brinde])).toBe(0);
    expect(consolidatedMargin([noCost])).toBe(0);
    expect(consolidatedMargin([])).toBe(0);
  });
});
