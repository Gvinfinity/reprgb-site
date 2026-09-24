import { Quote } from "../models/Quote";
import {
  HouseTask,
  Screening,
  TaskCompletion,
  TaskLocation,
  taskLocations,
} from "../models/House";
import {
  validCalendarDate,
  validDuration,
  validRecurrence,
} from "../lib/house";
import { mockPeople, mockQuotes, seedTasks, seedScreenings } from "./mockData";
export interface DemoData {
  version: 3;
  quotes: Quote[];
  tasks: HouseTask[];
  screenings: Screening[];
}
export const STORAGE_KEY = "reprgb.demo.v3";
export const PREVIOUS_STORAGE_KEY = "reprgb.demo.v2";
export const LEGACY_STORAGE_KEY = "reprgb.demo.v1";
const seed = (): DemoData => ({
  version: 3,
  quotes: mockQuotes.map((q) => ({ ...q })),
  tasks: seedTasks(),
  screenings: seedScreenings(),
});
const validTimestamp = (value: unknown): value is string =>
  typeof value === "string" && Number.isFinite(Date.parse(value));
// Legacy shapes are read only at this boundary; components use the current model.
type StoredTask = Omit<HouseTask, "area" | "completions"> & {
  area: string;
  weekdays?: number[];
  completions: TaskCompletion[];
};
export function loadDemo(): { data: DemoData; warning: string } {
  try {
    const stored =
      localStorage.getItem(STORAGE_KEY) ??
      localStorage.getItem(PREVIOUS_STORAGE_KEY) ??
      localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!stored) return { data: seed(), warning: "" };
    const data = JSON.parse(stored) as {
      version: number;
      quotes: Quote[];
      tasks: StoredTask[];
      screenings: Screening[];
    };
    if (
      ![1, 2, 3].includes(data.version) ||
      !Array.isArray(data.quotes) ||
      !Array.isArray(data.tasks) ||
      !Array.isArray(data.screenings) ||
      !data.quotes.every(
        (q) =>
          q &&
          typeof q.id === "string" &&
          typeof q.text === "string" &&
          typeof q.author === "string" &&
          (!q.date || validCalendarDate(q.date)),
      ) ||
      !data.screenings.every(
        (s) =>
          s &&
          typeof s.id === "string" &&
          typeof s.title === "string" &&
          typeof s.genre === "string" &&
          typeof s.synopsis === "string" &&
          Number.isFinite(s.year) &&
          Number.isFinite(s.duration) &&
          ["past", "upcoming"].includes(s.status) &&
          (!s.scheduledAt || validTimestamp(s.scheduledAt)) &&
          (!s.posterUrl || typeof s.posterUrl === "string"),
      )
    )
      throw new Error("Invalid demo");
    const tasks: HouseTask[] = data.tasks.map((task) => {
      if (
        !task ||
        typeof task.id !== "string" ||
        typeof task.name !== "string" ||
        typeof task.area !== "string" ||
        !validCalendarDate(task.dueDate) ||
        !Array.isArray(task.completions)
      )
        throw new Error("Invalid task");
      const recurrence =
        data.version < 3
          ? { kind: "weekly" as const, weekdays: task.weekdays || [] }
          : task.recurrence;
      const status = data.version < 3 ? "pending" : task.status;
      if (
        !validRecurrence(recurrence, task.dueDate) ||
        !["pending", "completed", "archived"].includes(status) ||
        (status === "completed" && recurrence.kind !== "once")
      )
        throw new Error("Invalid schedule");
      const area =
        task.area === "Casa"
          ? TaskLocation.House
          : taskLocations.includes(task.area as TaskLocation)
            ? (task.area as TaskLocation)
            : TaskLocation.Other;
      const completions = task.completions.map((completion, index) => {
        if (
          !completion ||
          !validCalendarDate(completion.scheduledDate) ||
          !validTimestamp(completion.completedAt) ||
          typeof completion.residentId !== "string"
        )
          throw new Error("Invalid completion");
        if (
          data.version === 3 &&
          (typeof completion.id !== "string" ||
            !validDuration(completion.durationMinutes))
        )
          throw new Error("Invalid duration");
        return {
          ...completion,
          id: data.version < 3 ? `${task.id}:legacy:${index}` : completion.id,
          durationMinutes: data.version < 3 ? null : completion.durationMinutes,
        };
      });
      return {
        id: task.id,
        name: task.name,
        area,
        assigneeId: mockPeople.some((person) => person.id === task.assigneeId)
          ? task.assigneeId
          : null,
        recurrence,
        dueDate: task.dueDate,
        status,
        completions,
      };
    });
    return {
      data: {
        version: 3,
        quotes: data.quotes,
        screenings: data.screenings,
        tasks,
      },
      warning: "",
    };
  } catch {
    return {
      data: seed(),
      warning:
        "Não foi possível recuperar os dados salvos. Uma nova demonstração foi carregada.",
    };
  }
}
export function saveDemo(data: DemoData): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}
