export enum TaskLocation {
  House = "Casa toda",
  Kitchen = "Cozinha",
  LivingRoom = "Sala de estar",
  Bathrooms = "Banheiros",
  Yard = "Quintal",
  Entrance = "Entrada",
  Hallway = "Corredor",
  Other = "Outro",
  Garage = "Garagem",
  Laundry = "Área de serviço",
  DiningRoom = "Sala de jantar",
}
export const taskLocations = Object.values(TaskLocation);

export type TaskRecurrence =
  | { kind: "once" }
  | { kind: "interval"; everyDays: number; anchorDate: string }
  | { kind: "weekly"; weekdays: number[] }
  | { kind: "fortnightly"; anchorDate: string }
  | { kind: "monthly"; dayOfMonth: number };

export interface TaskCompletion {
  version?: number;
  taskSnapshot?: { name: string; area: string; weightHours?: number | null };
  id: string;
  scheduledDate: string;
  completedAt: string;
  residentId: string;
  durationMinutes: number | null; // Also the weight; null means not recorded.
}
export interface HouseTask {
  weightHours?: number | null;
  version?: number;
  id: string;
  name: string;
  area: TaskLocation;
  assigneeId: string | null;
  recurrence: TaskRecurrence;
  dueDate: string;
  status: "pending" | "completed" | "archived";
  completions: TaskCompletion[];
}
export type CreateTaskInput = Pick<
  HouseTask,
  "name" | "area" | "assigneeId" | "dueDate" | "recurrence" | "weightHours"
>;

export interface Screening {
  version?: number;
  movieId?: string;
  tmdbId?: number;
  id: string;
  title: string;
  year: number;
  genre: string;
  duration: number;
  synopsis: string;
  posterUrl?: string;
  status: "upcoming" | "past";
  scheduledAt?: string;
}
