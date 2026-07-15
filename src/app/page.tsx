import { TodoList } from "@/components/todo-list";

export default function Home() {
  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-8 p-8">
      <div>
        <h1 className="text-2xl font-bold">Volix Teste</h1>
        <p className="text-sm text-gray-500">
          Next.js + TypeScript + React Query + Vitest
        </p>
      </div>
      <section>
        <h2 className="mb-4 text-lg font-semibold">Todos</h2>
        <TodoList />
      </section>
    </main>
  );
}
