import { describe, it, expect } from "vitest";
import userEvent from "@testing-library/user-event";
import { screen, renderWithProviders } from "@/test/test-utils";
import { ProductsTable } from "@/components/dashboard/products-table";
import type { ProductRow } from "@/types/product";

const rows: ProductRow[] = [
  { id: "A", nome: "Alpha", preco: 100, custo: 60, demanda: 1, margin: 40, revenue: 100, profit: 40, status: "profit" },
  { id: "B", nome: "Beta", preco: 100, custo: 90, demanda: 1, margin: 10, revenue: 100, profit: 10, status: "profit" },
  { id: "C", nome: "Gamma", preco: 149, custo: null, demanda: 1, margin: null, revenue: null, profit: null, status: "incomplete" },
];

describe("ProductsTable — busca e ordenação", () => {
  it("filtra as linhas pela busca por nome", async () => {
    const user = userEvent.setup();
    renderWithProviders(<ProductsTable rows={rows} />);

    await user.type(screen.getByLabelText("Buscar produto por nome"), "alp");

    expect(screen.getByText("Alpha")).toBeInTheDocument();
    expect(screen.queryByText("Beta")).not.toBeInTheDocument();
  });

  it("ordena por margem ao clicar no cabeçalho", async () => {
    const user = userEvent.setup();
    renderWithProviders(<ProductsTable rows={rows} />);

    await user.click(screen.getByRole("button", { name: /Margem/ }));

    const dataRows = screen.getAllByRole("row").slice(1);
    // desc: Alpha (40), Beta (10), Gamma (incompleto) no fim.
    expect(dataRows[0]).toHaveTextContent("Alpha");
    expect(dataRows[dataRows.length - 1]).toHaveTextContent("Gamma");
  });

  it("renderiza campos null como traço", () => {
    renderWithProviders(<ProductsTable rows={rows} />);
    const gammaRow = screen.getByText("Gamma").closest("tr");
    expect(gammaRow).not.toBeNull();
    expect(gammaRow).toHaveTextContent("—");
  });
});

describe("ProductsTable — paginação", () => {
  const many: ProductRow[] = Array.from({ length: 12 }, (_, i) => ({
    id: `P${i}`,
    nome: `Produto ${String(i).padStart(2, "0")}`,
    preco: 100,
    custo: 50,
    demanda: 1,
    margin: 50,
    revenue: 100,
    profit: 50,
    status: "profit",
  }));

  it("mostra 10 linhas por padrão", () => {
    renderWithProviders(<ProductsTable rows={many} />);
    // 1 header + 10 body
    expect(screen.getAllByRole("row")).toHaveLength(11);
  });

  it("troca para 5 itens por página", async () => {
    const user = userEvent.setup();
    renderWithProviders(<ProductsTable rows={many} />);
    await user.click(screen.getByRole("button", { name: "5" }));
    expect(screen.getAllByRole("row")).toHaveLength(6);
  });

  it("navega para a próxima página", async () => {
    const user = userEvent.setup();
    renderWithProviders(<ProductsTable rows={many} />);
    await user.click(screen.getByRole("button", { name: "Próxima página" }));
    // página 2: 2 linhas restantes + header
    expect(screen.getAllByRole("row")).toHaveLength(3);
  });
});
