import { describe, it, expect } from "vitest";
import { screen, renderWithProviders } from "@/test/test-utils";
import { SummaryCards } from "@/components/dashboard/summary-cards";

describe("SummaryCards", () => {
  it("exibe receita, lucro e margem formatados", () => {
    renderWithProviders(
      <SummaryCards
        totals={{
          totalRevenue: 1000,
          totalProfit: -7100,
          consolidatedMargin: -710,
        }}
      />,
    );
    expect(screen.getByText("Receita total")).toBeInTheDocument();
    expect(screen.getByText("Lucro total")).toBeInTheDocument();
    expect(screen.getByText("Margem consolidada")).toBeInTheDocument();
    expect(screen.getByText(/7\.100,00/)).toBeInTheDocument();
  });

  it("aplica cor de prejuízo (text-loss) em valores negativos", () => {
    renderWithProviders(
      <SummaryCards
        totals={{
          totalRevenue: 1000,
          totalProfit: -7100,
          consolidatedMargin: -710,
        }}
      />,
    );
    expect(screen.getByText(/7\.100,00/)).toHaveClass("text-loss");
    expect(screen.getByText(/710,0%/)).toHaveClass("text-loss");
  });
});
