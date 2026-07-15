import { useQuery, type UseQueryResult } from "@tanstack/react-query";
import { fetchTodos } from "@/services/todos.service";
import type { Todo } from "@/types/todo";

export const todosKeys = {
  all: ["todos"] as const,
} as const;

export function useTodos(): UseQueryResult<Todo[], Error> {
  return useQuery({
    queryKey: todosKeys.all,
    queryFn: fetchTodos,
  });
}
