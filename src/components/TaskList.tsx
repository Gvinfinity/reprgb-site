import { useState } from "react";
import { Check, ArrowRight, CalendarDays } from "lucide-react";
import { HouseTask } from "../models/House";
import {
  dueLabel,
  formatDate,
  recurrenceLabel,
  taskWeightLabel,
} from "../lib/house";
import { useHouse } from "../state/HouseContext";
import TaskCompletionDialog from "./TaskCompletionDialog";
import { StatusBadge } from "./UI";
export default function TaskList({
  tasks,
  compact = false,
}: {
  tasks: HouseTask[];
  compact?: boolean;
}) {
  const { today, user, people } = useHouse();
  const [selected, setSelected] = useState<HouseTask | null>(null);
  const [notice, setNotice] = useState("");
  return (
    <>
      <div className={`task-list ${compact ? "compact" : ""}`}>
        {tasks.map((task) => {
          const last = task.completions[task.completions.length - 1];
          const person = people.find((item) => item.id === last?.residentId);
          const overdue = task.dueDate < today;
          return (
            <article className="task-row" key={task.id}>
              {(user?.role === "admin" ||
                (user?.residentId && task.assigneeId === user.residentId)) && (
                <button
                  className="task-check"
                  aria-label={`Concluir: ${task.name}`}
                  onClick={() => {
                    setSelected(task);
                  }}
                >
                  <Check size={17} />
                </button>
              )}
              <div className="task-main">
                <h3>{task.name}</h3>
                <p>
                  {people.find((person) => person.id === task.assigneeId)
                    ?.name || "Sem responsável"}
                  <span>·</span>
                  {recurrenceLabel(task.recurrence)}
                </p>
                {task.weightHours != null && (
                  <p>{taskWeightLabel(task.weightHours)}</p>
                )}
                {!compact && (
                  <div className="last-completion">
                    {last ? (
                      <>
                        Última vez:{" "}
                        {formatDate(last.completedAt, { year: "numeric" })} por{" "}
                        <strong>{person?.name || "Morador"}</strong>
                      </>
                    ) : (
                      "Ainda não realizada"
                    )}
                  </div>
                )}
              </div>
              <div className="task-due">
                <StatusBadge
                  tone={overdue ? "red" : task.dueDate === today ? "blue" : ""}
                >
                  {dueLabel(task.dueDate, today)}
                </StatusBadge>
                {!compact && (
                  <span className="due-date">
                    <CalendarDays size={13} />
                    {formatDate(task.dueDate)}
                  </span>
                )}
              </div>
              {!compact &&
                (user?.role === "admin" ||
                  (user?.residentId &&
                    task.assigneeId === user.residentId)) && (
                  <button
                    className="icon-button task-arrow"
                    aria-label={`Registrar conclusão: ${task.name}`}
                    onClick={() => {
                      setSelected(task);
                    }}
                  >
                    <ArrowRight size={18} />
                  </button>
                )}
            </article>
          );
        })}
      </div>
      <div role="status" className="completion-notice">
        {notice}
      </div>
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
