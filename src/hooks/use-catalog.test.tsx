import { describe, it, expect } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { useCatalog } from "@/hooks/use-catalog";

function wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

describe("useCatalog", () => {
  it("retorna rows, summary e topProfit do catálogo real", async () => {
    const { result } = renderHook(() => useCatalog(), { wrapper });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data?.rows).toHaveLength(20);
    expect(result.current.data?.topProfit.length).toBeLessThanOrEqual(10);
    expect(result.current.data?.summary.receitaTotal).toBeGreaterThan(0);
  });
});
