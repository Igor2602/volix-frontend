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
