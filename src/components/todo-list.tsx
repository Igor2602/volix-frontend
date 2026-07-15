"use client";

import { useTodos } from "@/hooks/use-todos";

export function TodoList() {
  const { data, isLoading, isError } = useTodos();

  if (isLoading) return <p>Carregando...</p>;
  if (isError) return <p>Erro ao carregar todos.</p>;

  return (
    <ul className="flex flex-col gap-2">
      {data?.map((todo) => (
        <li key={todo.id} className="flex items-center gap-2">
          <input type="checkbox" checked={todo.completed} readOnly />
          <span>{todo.title}</span>
        </li>
      ))}
    </ul>
  );
}
