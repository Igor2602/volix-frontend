import { describe, it, expect } from "vitest";
import { formatCurrency, formatPercent } from "@/lib/format";

describe("formatCurrency", () => {
  it("formata em reais pt-BR", () => {
    expect(formatCurrency(1299.9)).toContain("1.299,90");
    expect(formatCurrency(1299.9)).toContain("R$");
  });
  it("formata negativo", () => {
    expect(formatCurrency(-7100)).toContain("7.100,00");
  });
  it("null vira traço", () => {
    expect(formatCurrency(null)).toBe("—");
  });
});

describe("formatPercent", () => {
  it("recebe valor já em percentual e acrescenta %", () => {
    expect(formatPercent(40)).toBe("40,0%");
    expect(formatPercent(44.6)).toBe("44,6%");
  });
  it("null vira traço", () => {
    expect(formatPercent(null)).toBe("—");
  });
});
