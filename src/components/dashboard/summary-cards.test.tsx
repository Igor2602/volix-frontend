import { describe, it, expect } from "vitest";
import { screen, renderWithProviders } from "@/test/test-utils";
import { SummaryCards } from "@/components/dashboard/summary-cards";

describe("SummaryCards", () => {
  it("exibe receita, lucro e margem formatados", () => {
    renderWithProviders(
      <SummaryCards
        summary={{ receitaTotal: 1000, lucroTotal: -7100, margemConsolidada: -7.1 }}
      />,
    );
    expect(screen.getByText("Receita total")).toBeInTheDocument();
    expect(screen.getByText("Lucro total")).toBeInTheDocument();
    expect(screen.getByText("Margem consolidada")).toBeInTheDocument();
    expect(screen.getByText(/7\.100,00/)).toBeInTheDocument();
  });
});
