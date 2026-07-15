import { describe, it, expect } from "vitest";
import userEvent from "@testing-library/user-event";
import { screen, renderWithProviders } from "@/test/test-utils";
import { CatalogTable } from "@/components/dashboard/catalog-table";
import type { CatalogRow } from "@/types/product";

const rows: CatalogRow[] = [
  { id: "A", nome: "Alpha", preco: 100, custo: 60, demanda: 1, margem: 0.4, receita: 100, lucro: 40, status: "profit" },
  { id: "B", nome: "Beta", preco: 100, custo: 90, demanda: 1, margem: 0.1, receita: 100, lucro: 10, status: "profit" },
  { id: "C", nome: "Gamma", preco: 149, custo: null, demanda: 1, margem: null, receita: null, lucro: null, status: "incomplete" },
];

describe("CatalogTable", () => {
  it("filtra as linhas pela busca por nome", async () => {
    const user = userEvent.setup();
    renderWithProviders(<CatalogTable rows={rows} />);

    await user.type(screen.getByLabelText("Buscar produto por nome"), "alp");

    expect(screen.getByText("Alpha")).toBeInTheDocument();
    expect(screen.queryByText("Beta")).not.toBeInTheDocument();
  });

  it("ordena por margem ao clicar no cabeçalho", async () => {
    const user = userEvent.setup();
    renderWithProviders(<CatalogTable rows={rows} />);

    await user.click(screen.getByRole("button", { name: /Margem/ }));

    const dataRows = screen.getAllByRole("row").slice(1); // pula o header
    // Primeiro clique = desc: Alpha (0.4), Beta (0.1), Gamma (incompleto) no fim.
    expect(dataRows[0]).toHaveTextContent("Alpha");
    expect(dataRows[dataRows.length - 1]).toHaveTextContent("Gamma");
  });

  it("renderiza campos null como traço", () => {
    renderWithProviders(<CatalogTable rows={rows} />);
    const gammaRow = screen.getByText("Gamma").closest("tr");
    expect(gammaRow).not.toBeNull();
    expect(gammaRow).toHaveTextContent("—");
  });
});
