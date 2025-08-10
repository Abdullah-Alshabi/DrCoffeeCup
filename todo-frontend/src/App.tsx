import { useEffect, useMemo, useState } from "react";
import "./index.css";
import TaskItem from "./components/TaskItem";
import type { Task } from "./types";
import { createTask, deleteTask, fetchTasks, searchTasks, updateTask } from "./api";

export default function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<{ title: string; description: string }>({ title: "", description: "" });

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const data = await fetchTasks();
        setTasks(data);
      } catch (e) {
        setError("Failed to load tasks");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const filtered = useMemo(() => {
    if (!query.trim()) return tasks;
    const q = query.toLowerCase();
    return tasks.filter(t => t.title.toLowerCase().includes(q));
  }, [tasks, query]);

  async function handleToggleComplete(task: Task) {
    const optimistic = tasks.map(t => (t.id === task.id ? { ...t, completed: !t.completed } : t));
    setTasks(optimistic);
    try {
      await updateTask(task.id, { completed: !task.completed });
    } catch {
      setTasks(tasks); // rollback
    }
  }

  async function handleDelete(task: Task) {
    const prev = tasks;
    setTasks(tasks.filter(t => t.id !== task.id));
    try {
      await deleteTask(task.id);
    } catch {
      setTasks(prev);
    }
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim()) return;
    try {
      const created = await createTask({ title: form.title.trim(), description: form.description.trim() });
      setTasks([created, ...tasks]);
      setForm({ title: "", description: "" });
      setShowForm(false);
    } catch {
      setError("Failed to create task");
    }
  }

  async function handleRemoteSearch() {
    try {
      const results = await searchTasks(query);
      setTasks(results);
    } catch {
      // ignore; fallback to local filter already applied
    }
  }

  return (
    <div className="min-h-screen">
      <header className="max-w-3xl mx-auto pt-10 pb-6">
        <h1 className="text-2xl font-bold">My Tasks</h1>
        <div className="mt-4 flex gap-2">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tasks..."
            className="flex-1 rounded-lg border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-rose-400 bg-white"
          />
          <button onClick={handleRemoteSearch} className="rounded-lg bg-rose-500 text-white px-4">Search</button>
        </div>
      </header>

      <main className="max-w-3xl mx-auto pb-24 px-3 md:px-0">
        {loading && <p className="text-slate-500">Loading...</p>}
        {error && <p className="text-rose-600">{error}</p>}
        <div className="space-y-4">
          {filtered.map(task => (
            <TaskItem key={task.id} task={task} onEdit={() => setShowForm(true)} onToggleComplete={handleToggleComplete} onDelete={handleDelete} />
          ))}
        </div>
      </main>

      {/* Floating button */}
      <button
        onClick={() => setShowForm(true)}
        className="fixed bottom-8 left-1/2 -translate-x-1/2 md:left-auto md:right-8 md:translate-x-0 h-14 w-14 rounded-full bg-rose-500 text-white text-3xl shadow-lg flex items-center justify-center"
        aria-label="Add task"
      >
        +
      </button>

      {showForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4">
          <form onSubmit={handleCreate} className="bg-white rounded-xl p-6 w-full max-w-md space-y-4">
            <h2 className="text-lg font-semibold">Add a task</h2>
            <input
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              placeholder="Title"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-rose-400"
            />
            <textarea
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              placeholder="Description"
              rows={4}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-rose-400"
            />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 rounded-lg border">Cancel</button>
              <button type="submit" className="px-4 py-2 rounded-lg bg-rose-500 text-white">Save</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
