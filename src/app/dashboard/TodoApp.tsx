"use client";

import { useEffect, useState } from "react";

type List = { id: string; name: string };
type Todo = { id: string; listId: string; title: string; completed: boolean };

async function api<T>(url: string, method = "GET", body?: unknown): Promise<T> {
  const res = await fetch(url, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? "Request failed. Refresh and try again.");
  return data as T;
}

export default function TodoApp({ initialLists }: { initialLists: List[] }) {
  const [lists, setLists] = useState(initialLists);
  const [selected, setSelected] = useState(initialLists[0].id);
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const current = lists.find((l) => l.id === selected);
  const visible = todos.filter((t) => t.listId === selected);

  useEffect(() => {
    let stale = false;
    setLoading(true);
    setTodos([]);
    api<Todo[]>(`/api/todos?listId=${selected}`)
      .then((rows) => { if (!stale) setTodos(rows); })
      .catch((e: Error) => { if (!stale) setError(e.message); })
      .finally(() => { if (!stale) setLoading(false); });
    return () => { stale = true; };
  }, [selected]);

  async function run(action: () => Promise<void>) {
    setError("");
    try { await action(); } catch (e) { setError((e as Error).message); }
  }

  function add(e: React.FormEvent<HTMLFormElement>, save: (value: string) => Promise<void>) {
    e.preventDefault();
    const form = e.currentTarget;
    const value = String(new FormData(form).get("value")).trim();
    if (value) run(async () => { await save(value); form.reset(); });
  }

  const createList = (name: string) => api<List>("/api/lists", "POST", { name }).then((list) => {
    setLists((all) => [...all, list]);
    setSelected(list.id);
  });

  const createTodo = (title: string) => api<Todo>("/api/todos", "POST", { listId: selected, title })
    .then((todo) => setTodos((all) => [...all, todo]));

  function rename() {
    const name = window.prompt("Rename list", current?.name)?.trim();
    if (!name) return;
    run(async () => {
      const list = await api<List>(`/api/lists/${selected}`, "PATCH", { name });
      setLists((all) => all.map((l) => (l.id === list.id ? list : l)));
    });
  }

  function removeList() {
    if (!window.confirm(`Delete "${current?.name}" and all its tasks?`)) return;
    run(async () => {
      await api(`/api/lists/${selected}`, "DELETE");
      const rest = lists.filter((l) => l.id !== selected);
      setLists(rest);
      setSelected(rest[0].id);
    });
  }

  const toggle = (todo: Todo) => run(async () => {
    const next = await api<Todo>(`/api/todos/${todo.id}`, "PATCH", { completed: !todo.completed });
    setTodos((all) => all.map((t) => (t.id === next.id ? next : t)));
  });

  const remove = (id: string) => run(async () => {
    await api(`/api/todos/${id}`, "DELETE");
    setTodos((all) => all.filter((t) => t.id !== id));
  });

  return (
    <div className="mt-4 grid gap-6 md:grid-cols-[16rem_1fr]">
      <aside className="space-y-3">
        <nav aria-label="Lists" className="flex gap-1 overflow-x-auto md:flex-col">
          {lists.map((l) => (
            <button key={l.id} onClick={() => { setError(""); setSelected(l.id); }} aria-current={l.id === selected}
              className={`shrink-0 truncate rounded-md px-3 py-2 text-left ${l.id === selected ? "bg-emerald-500 font-semibold text-slate-950" : "hover:bg-slate-900"}`}>
              {l.name}
            </button>
          ))}
        </nav>
        <form onSubmit={(e) => add(e, createList)} className="flex gap-2">
          <input className="field" name="value" aria-label="New list name" placeholder="New list" maxLength={80} />
          <button className="ghost">Create</button>
        </form>
      </aside>

      <main className="min-w-0">
        <div className="flex items-center gap-2">
          <h2 className="mr-auto truncate text-2xl font-bold">{current?.name}</h2>
          <button className="ghost" onClick={rename}>Rename</button>
          <button className="ghost" onClick={removeList} disabled={lists.length <= 1}>Delete</button>
        </div>
        <form key={selected} onSubmit={(e) => add(e, createTodo)} className="my-4 flex gap-2">
          <input className="field" name="value" aria-label="New task" placeholder="Add a task" maxLength={500} />
          <button className="btn">Add</button>
        </form>
        {error && <p role="alert" className="mb-3 text-sm text-rose-400">{error}</p>}
        {loading ? <p className="text-slate-400">Loading tasks…</p> : !visible.length && <p className="text-slate-400">No tasks yet. Add one above.</p>}
        <ul className="divide-y divide-slate-800">
          {visible.map((t) => (
            <li key={t.id} className="flex items-center gap-3 py-3">
              <label className="flex min-w-0 flex-1 items-center gap-3">
                <input type="checkbox" className="size-5 shrink-0 accent-emerald-500" checked={t.completed} onChange={() => toggle(t)} />
                <span className={`break-words min-w-0 ${t.completed ? "text-slate-500 line-through" : ""}`}>{t.title}</span>
              </label>
              <button className="text-sm text-slate-400 hover:text-rose-400" aria-label={`Delete ${t.title}`} onClick={() => remove(t.id)}>Delete</button>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}
