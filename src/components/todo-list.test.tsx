import { describe, it, expect, vi, beforeEach } from "vitest";
import { screen, waitFor, renderWithProviders } from "@/test/test-utils";
import { TodoList } from "@/components/todo-list";
import * as todosService from "@/services/todos.service";

describe("TodoList", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("renderiza os todos retornados pelo service", async () => {
    vi.spyOn(todosService, "fetchTodos").mockResolvedValue([
      { id: 1, title: "Estudar Vitest", completed: false },
      { id: 2, title: "Configurar React Query", completed: true },
    ]);

    renderWithProviders(<TodoList />);

    expect(screen.getByText("Carregando...")).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText("Estudar Vitest")).toBeInTheDocument();
    });
    expect(screen.getByText("Configurar React Query")).toBeInTheDocument();
  });

  it("exibe mensagem de erro quando o service falha", async () => {
    vi.spyOn(todosService, "fetchTodos").mockRejectedValue(new Error("boom"));

    renderWithProviders(<TodoList />);

    await waitFor(() => {
      expect(screen.getByText("Erro ao carregar todos.")).toBeInTheDocument();
    });
  });
});
