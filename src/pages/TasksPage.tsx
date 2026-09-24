import { useState } from "react";
import { Columns3, Plus, Search } from "lucide-react";
import { useHouse } from "../state/HouseContext";
import { isThisWeek } from "../lib/house";
import TaskCompletionLog from "../components/TaskCompletionLog";
import TaskBoard from "../components/TaskBoard";
import TaskForm from "../components/TaskForm";
import { PageHeading } from "../components/UI";
export default function TasksPage() {
  const { tasks, today, user } = useHouse();
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [creating, setCreating] = useState<{
    assigneeId: string | null;
  } | null>(null);
  const [notice, setNotice] = useState("");
  const normalized = (value: string) =>
    value
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLocaleLowerCase("pt-BR");
  const pending = tasks.filter((task) => task.status === "pending");
  const filtered = pending
    .filter(
      (task) =>
        (filter === "overdue"
          ? task.dueDate < today
          : filter === "week"
            ? isThisWeek(task, today)
            : true) &&
        normalized(`${task.name} ${task.area}`).includes(
          normalized(query.trim()),
        ),
    )
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  return (
    <div className="tasks-page">
      <PageHeading
        title="Tarefas"
        action={
          user?.role === "admin" && (
            <button
              className="button primary"
              onClick={() => setCreating({ assigneeId: null })}
            >
              <Plus size={17} />
              Nova tarefa
            </button>
          )
        }
      />
      <div className="board-view-heading">
        <span>
          <Columns3 size={18} />
          Quadro por morador
        </span>
        <span>
          {pending.length} tarefas ·{" "}
          {pending.filter((task) => task.dueDate < today).length} atrasadas
        </span>
      </div>
      <div className="toolbar board-toolbar">
        <label className="search-field">
          <Search size={17} />
          <span className="sr-only">Buscar tarefas</span>
          <input
            type="search"
            placeholder="Buscar tarefa ou local"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
        <div className="filter-tabs" aria-label="Filtrar tarefas">
          {[
            ["all", "Todas"],
            ["week", "Esta semana"],
            ["overdue", "Atrasadas"],
          ].map(([value, label]) => (
            <button
              key={value}
              aria-pressed={filter === value}
              className={filter === value ? "active" : ""}
              onClick={() => setFilter(value)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <div role="status" className="board-notice">
        {notice}
      </div>
      <TaskCompletionLog />
      <TaskBoard
        tasks={filtered}
        onAdd={(assigneeId) => setCreating({ assigneeId })}
      />
      {creating && user?.role === "admin" && (
        <TaskForm
          assigneeId={creating.assigneeId}
          onClose={() => setCreating(null)}
          onCreated={() => {
            setCreating(null);
            setFilter("all");
            setQuery("");
            setNotice("Tarefa criada.");
          }}
        />
      )}
    </div>
  );
}
