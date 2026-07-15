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
