import { useState } from "react";
import { HouseTask } from "../models/House";
import { useHouse } from "../state/HouseContext";
import { formatDate, validDuration, taskWeightLabel } from "../lib/house";
import Dialog from "./Dialog";

export default function TaskCompletionDialog({
  task,
  onClose,
  onCompleted,
}: {
  task: HouseTask;
  onClose: () => void;
  onCompleted: () => void;
}) {
  const { finishTask, user, people } = useHouse();
  const [resident, setResident] = useState(
    user?.role === "resident" ? user.residentId || "" : task.assigneeId || "",
  );
  const [duration, setDuration] = useState("");
  const minutes = duration === "" ? null : Number(duration);
  const valid = !!resident && validDuration(minutes);
  if (!user || (user.role !== "admin" && task.assigneeId !== user.residentId))
    return null;
  return (
    <Dialog title="Concluir tarefa" onClose={onClose}>
      <form
        onSubmit={async (event) => {
          event.preventDefault();
          if (!valid) return;
          if (!(await finishTask(task.id, resident, minutes, task.version)))
            return;
          onCompleted();
        }}
      >
        <p className="dialog-description">
          {task.name} · agendada para {formatDate(task.dueDate)}
        </p>
        <p className="form-hint">{taskWeightLabel(task.weightHours)}</p>
        <label className="field">
          Quem fez a tarefa?
          <select
            required
            disabled={user.role === "resident"}
            value={resident}
            onChange={(event) => setResident(event.target.value)}
          >
            <option value="">Selecione um morador</option>
            {people
              .filter((person) => person.isHousemate && person.active)
              .map((person) => (
                <option key={person.id} value={person.id}>
                  {person.name}
                </option>
              ))}
          </select>
        </label>
        <label className="field">
          Tempo gasto (minutos)
          <input
            type="number"
            min="1"
            step="1"
            value={duration}
            onChange={(event) => setDuration(event.target.value)}
          />
        </label>
        <p className="form-hint">
          O tempo registrado é o peso desta conclusão. Você pode preencher ou
          corrigir esse valor no histórico.
        </p>
        <p className="form-hint">
          {task.recurrence.kind === "once"
            ? "Esta tarefa será arquivada no histórico."
            : "O próximo prazo segue a programação fixa da tarefa."}
        </p>
        <div className="form-actions">
          <button type="button" className="button" onClick={onClose}>
            Cancelar
          </button>
          <button className="button primary" disabled={!valid}>
            Registrar conclusão
          </button>
        </div>
      </form>
    </Dialog>
  );
}
