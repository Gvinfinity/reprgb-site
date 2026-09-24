import { useState } from "react";
import { useHouse } from "../state/HouseContext";
import { dayNumber, weekdays, validRecurrence } from "../lib/house";
import {
  HouseTask,
  TaskLocation,
  TaskRecurrence,
  taskLocations,
} from "../models/House";
import Dialog from "./Dialog";
export default function TaskForm({
  assigneeId,
  task,
  onClose,
  onCreated,
}: {
  assigneeId: string | null;
  task?: HouseTask;
  onClose: () => void;
  onCreated: () => void;
}) {
  const { today, addTask, user, people } = useHouse();
  const [name, setName] = useState(task?.name || "");
  const [area, setArea] = useState<TaskLocation>(
    task?.area || TaskLocation.House,
  );
  const [owner, setOwner] = useState(task?.assigneeId || assigneeId || "");
  const [dueDate, setDueDate] = useState(task?.dueDate || today);
  const [days, setDays] = useState(
    task?.recurrence.kind === "weekly"
      ? task.recurrence.weekdays
      : [dayNumber(task?.dueDate || today)],
  );
  const [period, setPeriod] = useState<TaskRecurrence["kind"]>(
    task?.recurrence.kind || "weekly",
  );
  const [everyDays, setEveryDays] = useState(
    task?.recurrence.kind === "interval" ? task.recurrence.everyDays : 7,
  );
  const [weight, setWeight] = useState(task?.weightHours?.toString() || "");
  const weightHours = weight === "" ? null : Number(weight);
  const validWeight =
    weightHours === null ||
    (Number.isFinite(weightHours) && weightHours >= 0 && weightHours <= 10000);
  const [scheduleChanged, setScheduleChanged] = useState(false);
  const recurrence: TaskRecurrence =
    task && !scheduleChanged
      ? task.recurrence
      : period === "interval"
        ? { kind: period, everyDays, anchorDate: dueDate }
        : period === "weekly"
          ? { kind: period, weekdays: days }
          : period === "monthly"
            ? { kind: period, dayOfMonth: Number(dueDate.slice(8)) }
            : period === "fortnightly"
              ? { kind: period, anchorDate: dueDate }
              : { kind: "once" };
  const dateMatches = !!dueDate && validRecurrence(recurrence, dueDate);
  if (user?.role !== "admin") return null;
  return (
    <Dialog
      title={task ? "Editar tarefa" : "Adicionar tarefa"}
      onClose={onClose}
    >
      <form
        onSubmit={async (event) => {
          event.preventDefault();
          if (!name.trim() || !area.trim() || !dateMatches || !validWeight)
            return;
          const saved = await addTask(
            {
              name,
              weightHours,
              area,
              assigneeId: owner || null,
              dueDate,
              recurrence,
            },
            task?.id,
            task?.version,
          );
          if (saved) onCreated();
        }}
      >
        <label className="field">
          Tarefa
          <input
            required
            maxLength={120}
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </label>
        <label className="field">
          Peso de referência (horas)
          <input
            type="number"
            min="0"
            max="10000"
            step="any"
            value={weight}
            onChange={(event) => setWeight(event.target.value)}
          />
        </label>
        <p className="form-hint">
          Peso cadastrado da tarefa. O tempo real de cada conclusão continua
          sendo registrado separadamente em minutos.
        </p>
        <label className="field">
          Local
          <select
            value={area}
            onChange={(event) => setArea(event.target.value as TaskLocation)}
          >
            {taskLocations.map((location) => (
              <option key={location}>{location}</option>
            ))}
          </select>
        </label>
        <label className="field">
          Responsável
          <select
            value={owner}
            onChange={(event) => setOwner(event.target.value)}
          >
            <option value="">Sem responsável</option>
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
          Primeiro prazo
          <input
            type="date"
            required
            value={dueDate}
            onChange={(event) => {
              const value = event.target.value;
              setScheduleChanged(true);
              setDueDate(value);
              if (value) setDays([dayNumber(value)]);
            }}
          />
        </label>
        <label className="field">
          Periodicidade
          <select
            value={period}
            onChange={(event) => (
              setScheduleChanged(true),
              setPeriod(event.target.value as TaskRecurrence["kind"])
            )}
          >
            <option value="once">Única (excepcional)</option>
            <option value="interval">A cada N dias</option>
            <option value="weekly">Semanal</option>
            <option value="fortnightly">A cada 2 semanas</option>
            <option value="monthly">Mensal</option>
          </select>
        </label>
        {period === "interval" && (
          <label className="field">
            Intervalo (dias)
            <input
              required
              type="number"
              min="1"
              max="36500"
              step="1"
              value={everyDays}
              onChange={(e) => {
                setScheduleChanged(true);
                setEveryDays(Number(e.target.value));
              }}
            />
          </label>
        )}
        {period === "weekly" && (
          <fieldset className="weekday-field">
            <legend>Repetir semanalmente</legend>
            <div>
              {weekdays.map((label, index) => (
                <label key={label}>
                  <input
                    type="checkbox"
                    checked={days.includes(index + 1)}
                    onChange={(event) => (
                      setScheduleChanged(true),
                      setDays((current) =>
                        event.target.checked
                          ? [...current, index + 1].sort()
                          : current.filter((day) => day !== index + 1),
                      )
                    )}
                  />
                  {label}
                </label>
              ))}
            </div>
          </fieldset>
        )}
        <p className="form-hint">
          {period === "once"
            ? "A tarefa será arquivada após a conclusão."
            : "Os prazos seguem datas fixas, mesmo quando a conclusão atrasa."}{" "}
          {period === "monthly" &&
            "Em meses mais curtos, o prazo será no último dia do mês."}
        </p>
        {!dateMatches && (
          <p className="form-hint red" role="alert">
            Confira o intervalo e a correspondência do primeiro prazo com a
            programação.
          </p>
        )}
        <div className="form-actions">
          <button type="button" className="button" onClick={onClose}>
            Cancelar
          </button>
          <button
            className="button primary"
            disabled={
              !name.trim() || !area.trim() || !dateMatches || !validWeight
            }
          >
            {task ? "Salvar tarefa" : "Criar tarefa"}
          </button>
        </div>
      </form>
    </Dialog>
  );
}
