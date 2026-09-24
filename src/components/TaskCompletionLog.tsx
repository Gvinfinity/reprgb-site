import Dialog from "./Dialog";
import { useEffect, useState } from "react";
import { useHouse } from "../state/HouseContext";
import { formatDate, validDuration, taskWeightLabel } from "../lib/house";
import { HouseTask, TaskCompletion } from "../models/House";

function CompletionRow({
  task,
  record,
}: {
  task: HouseTask;
  record: TaskCompletion;
}) {
  const { updateCompletionDuration, reopenTask, pending, user, people } =
    useHouse();
  const [confirmReopen, setConfirmReopen] = useState(false);
  const latest = task.completions[task.completions.length - 1];
  const canReopen =
    latest?.id === record.id &&
    task.status !== "archived" &&
    (task.status === "completed" || task.dueDate > record.scheduledDate) &&
    user &&
    (user.role === "admin" ||
      (user.residentId === record.residentId &&
        (!task.assigneeId || task.assigneeId === user.residentId)));
  const [value, setValue] = useState(record.durationMinutes?.toString() || "");
  const [saved, setSaved] = useState("");
  const [dirty, setDirty] = useState(false),
    [version, setVersion] = useState(record.version);
  useEffect(() => {
    if (!dirty) {
      setValue(record.durationMinutes?.toString() || "");
      setVersion(record.version);
    }
  }, [record.durationMinutes, record.version, dirty]);
  const minutes = value === "" ? null : Number(value);
  const changed = minutes !== record.durationMinutes;
  return (
    <article className="completion-record">
      <div>
        <h3>{record.taskSnapshot?.name || task.name}</h3>
        <p>
          {record.taskSnapshot?.area || task.area} ·{" "}
          {people.find((person) => person.id === record.residentId)?.name ||
            "Morador"}
        </p>
        <p>
          Concluída em{" "}
          {new Intl.DateTimeFormat("pt-BR", {
            timeZone: "America/Sao_Paulo",
            dateStyle: "short",
            timeStyle: "short",
          }).format(new Date(record.completedAt))}
        </p>
        {record.taskSnapshot?.weightHours != null && (
          <p>{taskWeightLabel(record.taskSnapshot.weightHours)}</p>
        )}
        <p>Prazo: {formatDate(record.scheduledDate, { year: "numeric" })}</p>
      </div>
      {user &&
      (user.role === "admin" || user.residentId === record.residentId) ? (
        <form
          onSubmit={async (event) => {
            event.preventDefault();
            if (!validDuration(minutes)) return;
            if (
              !(await updateCompletionDuration(
                task.id,
                record.id,
                minutes,
                version,
              ))
            )
              return;
            setDirty(false);
            setSaved("Tempo salvo.");
          }}
        >
          <label className="field">
            Peso (minutos)
            <input
              aria-label={`Peso de ${task.name}, ${record.scheduledDate}`}
              type="number"
              min="1"
              step="1"
              placeholder="Não registrado"
              value={value}
              onChange={(event) => {
                setDirty(true);
                setValue(event.target.value);
                setSaved("");
              }}
            />
          </label>
          <button
            className="button small"
            disabled={!changed || !validDuration(minutes)}
          >
            Salvar tempo
          </button>
          <span role="status">{saved}</span>
        </form>
      ) : (
        <p>
          Peso:{" "}
          {record.durationMinutes === null
            ? "Não registrado"
            : record.durationMinutes + " min"}
        </p>
      )}
      {canReopen && (
        <button className="button small" onClick={() => setConfirmReopen(true)}>
          Voltar para tarefas a fazer
        </button>
      )}
      {confirmReopen && (
        <Dialog title="Reabrir tarefa?" onClose={() => setConfirmReopen(false)}>
          <p>
            {task.name} voltará à lista sem responsável, com o prazo original de{" "}
            {formatDate(record.scheduledDate, { year: "numeric" })}. Se esse
            prazo já passou, aparecerá como atrasada. O histórico e a
            periodicidade serão preservados.
          </p>
          <div className="form-actions">
            <button className="button" onClick={() => setConfirmReopen(false)}>
              Cancelar
            </button>
            <button
              className="button primary"
              disabled={pending}
              onClick={async () => {
                if (await reopenTask(task.id, task.version)) {
                  setConfirmReopen(false);
                  setSaved("Tarefa devolvida para a lista de tarefas a fazer.");
                }
              }}
            >
              Reabrir tarefa
            </button>
          </div>
        </Dialog>
      )}
    </article>
  );
}
export default function TaskCompletionLog() {
  const { tasks } = useHouse();
  const [open, setOpen] = useState(false);
  const records = tasks
    .flatMap((task) => task.completions.map((record) => ({ task, record })))
    .sort((a, b) => b.record.completedAt.localeCompare(a.record.completedAt));
  const recorded = records.filter(
    (item) => item.record.durationMinutes !== null,
  );
  return (
    <section className="completion-log">
      <button
        className="button"
        aria-expanded={open}
        aria-controls="completion-history"
        onClick={() => setOpen(!open)}
      >
        {open ? "Ocultar concluídas" : "Mostrar concluídas"} ({records.length})
      </button>
      {open && (
        <div id="completion-history">
          <h2>Histórico de conclusões</h2>
          <p>
            {records.length} conclusões · Peso registrado:{" "}
            {recorded.reduce(
              (sum, item) => sum + (item.record.durationMinutes || 0),
              0,
            )}{" "}
            min · {records.length - recorded.length} sem tempo registrado
          </p>
          {!records.length && <p>Nenhuma tarefa concluída.</p>}
          {records.map(({ task, record }) => (
            <CompletionRow key={record.id} task={task} record={record} />
          ))}
        </div>
      )}
    </section>
  );
}
