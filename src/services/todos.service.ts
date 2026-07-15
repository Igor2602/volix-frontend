import type { Todo } from "@/types/todo";
import { httpGet } from "@/utils/http";

const BASE_URL = "https://jsonplaceholder.typicode.com";

export function fetchTodos(): Promise<Todo[]> {
  return httpGet<Todo[]>(`${BASE_URL}/todos?_limit=5`);
}
