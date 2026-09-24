import { CSSProperties, DragEvent, useRef, useState } from "react";
import { CalendarDays, Check, GripVertical, Plus, Repeat2 } from "lucide-react";
import { HouseTask } from "../models/House";
import { useHouse } from "../state/HouseContext";
import {
  dueLabel,
  formatDate,
  recurrenceLabel,
  taskWeightLabel,
} from "../lib/house";
import { StatusBadge } from "./UI";
import TaskForm from "./TaskForm";
import Dialog from "./Dialog";
import TaskCompletionDialog from "./TaskCompletionDialog";

export const TASK_DRAG_TYPE = "application/x-reprgb-task";
export default function TaskBoard({
  tasks,
  onAdd,
}: {
  tasks: HouseTask[];
  onAdd: (assigneeId: string | null) => void;
}) {
  const { assignTask, today, user, archiveTask, people } = useHouse();
  const [editing, setEditing] = useState<HouseTask | null>(null);
  const [removing, setRemoving] = useState<HouseTask | null>(null);
  const admin = user?.role === "admin";
  const [dragging, setDragging] = useState<string | null>(null);
  const [dropTarget, setDropTarget] = useState<string | null>(null);
  const [selected, setSelected] = useState<HouseTask | null>(null);
  const [poolOpen, setPoolOpen] = useState(true);
  const [notice, setNotice] = useState("");
  const boardRef = useRef<HTMLDivElement>(null);
  const columns = people
    .filter(
      (person) =>
        (person.isHousemate && person.active) ||
        tasks.some((task) => task.assigneeId === person.id),
    )
    .map((person) => ({
      id: person.id,
      name: person.name + (person.active ? "" : " (histórico)"),
      active: person.active && person.isHousemate,
      color: person.color || "#9eafff",
    }));
  const unassigned = tasks.filter((task) => !task.assigneeId);
  const move = async (task: HouseTask, columnId: string) => {
    const assigneeId = columnId === "unassigned" ? null : columnId;
    if (
      !user ||
      (!admin &&
        assigneeId !== user.residentId &&
        !(assigneeId === null && task.assigneeId === user.residentId))
    )
      return;
    if (task.assigneeId === assigneeId) return;
    if (!(await assignTask(task.id, assigneeId))) return;
    if (assigneeId === null) setPoolOpen(true);
    setNotice(
      `${task.name}: responsável alterado para ${columnId === "unassigned" ? "Sem responsável" : columns.find((column) => column.id === columnId)?.name}.`,
    );
    // A reassignment remounts the card in another column. Keep keyboard users
    // on the moved card instead of leaving focus on the document body.
    window.requestAnimationFrame(() => {
      const card = Array.from(
        boardRef.current?.querySelectorAll<HTMLElement>("[data-task-id]") || [],
      ).find((element) => element.dataset.taskId === task.id);
      card?.scrollIntoView?.({ block: "nearest", inline: "nearest" });
      card
        ?.querySelector<HTMLElement>("select, .task-assignment-action")
        ?.focus({ preventScroll: true });
    });
  };
  const dropHandlers = (columnId: string) => ({
    onDragOver: (event: DragEvent<HTMLElement>) => {
      if (
        !user ||
        (!admin &&
          columnId !== user.residentId &&
          !(
            columnId === "unassigned" &&
            tasks.some(
              (task) =>
                task.id === dragging && task.assigneeId === user.residentId,
            )
          )) ||
        !event.dataTransfer.types.includes(TASK_DRAG_TYPE)
      )
        return;
      event.preventDefault();
      event.dataTransfer.dropEffect = "move";
      setDropTarget(columnId);
    },
    onDragLeave: (event: DragEvent<HTMLElement>) => {
      if (
        !(event.relatedTarget instanceof Node) ||
        !event.currentTarget.contains(event.relatedTarget)
      )
        setDropTarget(null);
    },
    onDrop: (event: DragEvent<HTMLElement>) => {
      event.preventDefault();
      const task = tasks.find(
        (item) => item.id === event.dataTransfer.getData(TASK_DRAG_TYPE),
      );
      if (task) move(task, columnId);
      setDragging(null);
      setDropTarget(null);
    },
  });
  const renderCard = (task: HouseTask, compact = false) => {
    const last = task.completions[task.completions.length - 1];
    const lastPerson = people.find((person) => person.id === last?.residentId);
    return (
      <article
        key={task.id}
        data-task-id={task.id}
        aria-label={task.name}
        className={`board-card ${compact ? "pool-card" : ""} ${dragging === task.id ? "dragging" : ""}`}
        draggable={!!user}
        onDragStart={(event) => {
          event.dataTransfer.setData(TASK_DRAG_TYPE, task.id);
          event.dataTransfer.effectAllowed = "move";
          setDragging(task.id);
        }}
        onDragEnd={() => {
          setDragging(null);
          setDropTarget(null);
        }}
      >
        <div className="board-card-tags">
          <span className="area-tag">{task.area}</span>
          <GripVertical size={16} aria-hidden="true" />
        </div>
        <div className="board-card-title">
          {(admin ||
            (user?.residentId && task.assigneeId === user.residentId)) && (
            <button
              className="task-check"
              aria-label={`Concluir: ${task.name}`}
              onClick={() => {
                setSelected(task);
              }}
            >
              <Check size={16} />
            </button>
          )}
          <h3>{task.name}</h3>
        </div>
        <StatusBadge
          tone={
            task.dueDate < today ? "red" : task.dueDate === today ? "blue" : ""
          }
        >
          {dueLabel(task.dueDate, today)}
        </StatusBadge>
        <div className="board-card-schedule">
          <span>
            <CalendarDays size={14} />
            {formatDate(task.dueDate, { year: "numeric" })}
          </span>
          <span>
            <Repeat2 size={14} />
            {recurrenceLabel(task.recurrence)}
          </span>
        </div>
        <p className="board-card-history">
          {taskWeightLabel(task.weightHours)}
        </p>
        <p className="board-card-history">
          {last ? (
            <>
              Última conclusão: <strong>{lastPerson?.name || "Morador"}</strong>
              <br />
              {formatDate(last.completedAt, { year: "numeric" })}
            </>
          ) : (
            "Ainda não realizada"
          )}
        </p>
        {admin ? (
          <label className="board-assignee">
            Responsável
            <select
              aria-label={`Responsável por ${task.name}`}
              value={task.assigneeId || "unassigned"}
              onChange={(event) => move(task, event.target.value)}
            >
              <option value="unassigned">Sem responsável</option>
              {people
                .filter((person) => person.isHousemate && person.active)
                .map((person) => (
                  <option key={person.id} value={person.id}>
                    {person.name}
                  </option>
                ))}
            </select>
          </label>
        ) : user?.role === "resident" && task.assigneeId !== user.residentId ? (
          <button
            className="button small task-assignment-action"
            onClick={() => move(task, user.residentId!)}
          >
            Assumir tarefa
          </button>
        ) : user?.role === "resident" && task.assigneeId === user.residentId ? (
          <button
            className="button small task-assignment-action"
            onClick={() => move(task, "unassigned")}
          >
            Devolver para tarefas a fazer
          </button>
        ) : null}
        {admin && (
          <div className="form-actions">
            <button className="button small" onClick={() => setEditing(task)}>
              Editar tarefa
            </button>
            <button className="button small" onClick={() => setRemoving(task)}>
              Remover tarefa
            </button>
          </div>
        )}
      </article>
    );
  };
  return (
    <>
      <p className="board-instructions">
        {admin
          ? "Arraste tarefas entre moradores ou para a lista sem responsável."
          : user
            ? "Assuma tarefas na sua coluna. Se não puder concluir, devolva para Tarefas a fazer pelo botão ou arrastando o cartão."
            : "Entre como morador para assumir e concluir tarefas."}
      </p>
      <div role="status" className="board-notice">
        {notice}
      </div>
      <div ref={boardRef} className="task-planner">
        <section
          className={`task-pool ${dropTarget === "unassigned" ? "drop-target" : ""}`}
          aria-label="Tarefas a fazer"
          {...dropHandlers("unassigned")}
        >
          <header className="task-pool-heading">
            <div>
              <h2>
                Tarefas a fazer{" "}
                <span className="column-count">{unassigned.length}</span>
              </h2>
              <p>Sem responsável</p>
            </div>
            <button
              className="button small"
              aria-expanded={poolOpen}
              aria-controls="unassigned-task-list"
              onClick={() => setPoolOpen(!poolOpen)}
            >
              {poolOpen ? "Ocultar tarefas a fazer" : "Mostrar tarefas a fazer"}
            </button>
            {admin && (
              <button
                className="button small"
                onClick={() => {
                  setPoolOpen(true);
                  onAdd(null);
                }}
              >
                <Plus size={16} />
                Adicionar tarefa
              </button>
            )}
          </header>
          <div
            id="unassigned-task-list"
            className="board-cards"
            style={poolOpen ? undefined : { display: "none" }}
            hidden={!poolOpen}
          >
            {unassigned.map((task) => renderCard(task, true))}
            {!unassigned.length && (
              <p className="column-empty">
                Nenhuma tarefa sem responsável neste filtro. Arraste uma tarefa
                para cá para redistribuí-la.
              </p>
            )}
          </div>
        </section>
        <div
          className="task-board"
          role="region"
          aria-label="Quadro de tarefas por morador"
          tabIndex={0}
        >
          {columns.map((column) => {
            const assigned = tasks.filter(
              (task) => task.assigneeId === column.id,
            );
            return (
              <section
                key={column.id}
                aria-label={`Tarefas de ${column.name}`}
                className={`board-column ${dropTarget === column.id ? "drop-target" : ""}`}
                style={{ "--resident-color": column.color } as CSSProperties}
                {...dropHandlers(column.id)}
              >
                <header className="board-column-heading">
                  <span className="board-avatar">{column.name.charAt(0)}</span>
                  <h2>{column.name}</h2>
                  <span className="column-count">{assigned.length}</span>
                </header>
                {admin && column.active && (
                  <button
                    className="board-add"
                    onClick={() => onAdd(column.id)}
                    aria-label={`Adicionar tarefa para ${column.name}`}
                  >
                    <Plus size={16} />
                    Adicionar tarefa
                  </button>
                )}
                <div className="board-cards">
                  {assigned.map((task) => renderCard(task))}
                  {!assigned.length && (
                    <p className="column-empty">
                      Arraste tarefas para este morador.
                    </p>
                  )}
                </div>
              </section>
            );
          })}
        </div>
      </div>
      {editing && admin && (
        <TaskForm
          task={editing}
          assigneeId={editing.assigneeId}
          onClose={() => setEditing(null)}
          onCreated={() => {
            setEditing(null);
            setNotice("Tarefa atualizada.");
          }}
        />
      )}
      {removing && admin && (
        <Dialog title="Remover tarefa?" onClose={() => setRemoving(null)}>
          <p>
            {removing.name} deixará o quadro. O histórico de conclusões será
            preservado.
          </p>
          <div className="form-actions">
            <button className="button" onClick={() => setRemoving(null)}>
              Cancelar
            </button>
            <button
              className="button primary"
              onClick={async () => {
                if (!(await archiveTask(removing.id))) return;
                setRemoving(null);
                setNotice("Tarefa removida do quadro.");
              }}
            >
              Confirmar remoção
            </button>
          </div>
        </Dialog>
      )}
      {selected && user && (
        <TaskCompletionDialog
          task={selected}
          onClose={() => setSelected(null)}
          onCompleted={() => {
            setNotice(selected.name + ": conclusão registrada.");
            setSelected(null);
          }}
        />
      )}
    </>
  );
}
