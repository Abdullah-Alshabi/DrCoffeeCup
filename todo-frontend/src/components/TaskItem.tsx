import type { Task } from "../types";

interface Props {
  task: Task;
  onEdit(task: Task): void;
  onToggleComplete(task: Task): void;
  onDelete(task: Task): void;
}

export default function TaskItem({ task, onEdit, onToggleComplete, onDelete }: Props) {
  return (
    <div className="bg-white shadow rounded-xl p-5 flex items-start gap-4">
      <div className="text-rose-500 text-xl">💧</div>
      <div className="flex-1">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className={`font-semibold text-lg ${task.completed ? "line-through text-slate-400" : ""}`}>{task.title}</h3>
            {task.description && (
              <p className="text-slate-500 mt-1 break-words">
                {task.description}
              </p>
            )}
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <button className="text-slate-500 hover:text-slate-800" title="Edit" onClick={() => onEdit(task)}>✎</button>
            <button className="text-emerald-600 hover:text-emerald-700" title="Toggle complete" onClick={() => onToggleComplete(task)}>✓</button>
            <button className="text-slate-500 hover:text-rose-600" title="Delete" onClick={() => onDelete(task)}>🗑</button>
          </div>
        </div>
        <div className="mt-3">
          {task.createdAt && (
            <span className="inline-flex items-center text-xs bg-slate-100 text-slate-600 px-3 py-1 rounded-md">
              {new Date(task.createdAt).toLocaleDateString()}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}