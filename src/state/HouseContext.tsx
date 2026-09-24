import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
  ReactNode,
} from "react";
import { HouseTask, CreateTaskInput, Screening } from "../models/House";
import { Quote } from "../models/Quote";
import { Camera } from "../models/Camera";
import { AuthUser, authService } from "../services/authService";
import { api, apiMessage } from "../services/api";
import { houseDate } from "../lib/house";
export interface Resident {
  id: string;
  name: string;
  color?: string | null;
  active: boolean;
  isHousemate: boolean;
}
interface HouseState {
  tasks: HouseTask[];
  quotes: Quote[];
  screenings: Screening[];
  people: Resident[];
  cameras: Camera[];
  user: AuthUser | null;
  today: string;
  warning: string;
  loading: boolean;
  pending: boolean;
  refresh: () => Promise<void>;
  logout: () => Promise<void>;
  assignTask: (id: string, assigneeId: string | null) => Promise<boolean>;
  addTask: (
    input: CreateTaskInput,
    id?: string,
    expectedVersion?: number,
  ) => Promise<boolean>;
  reopenTask: (id: string, expectedVersion?: number) => Promise<boolean>;
  archiveTask: (id: string) => Promise<boolean>;
  finishTask: (
    id: string,
    residentId: string,
    minutes?: number | null,
    expectedVersion?: number,
  ) => Promise<boolean>;
  updateCompletionDuration: (
    taskId: string,
    completionId: string,
    minutes: number | null,
    expectedVersion?: number,
  ) => Promise<boolean>;
  saveQuote: (quote: Quote) => Promise<boolean>;
  deleteQuote: (id: string) => Promise<boolean>;
  saveScreening: (screening: Screening) => Promise<boolean>;
}
const Context = createContext<HouseState | null>(null);
export function HouseProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<{
    tasks: HouseTask[];
    quotes: Quote[];
    screenings: Screening[];
    people: Resident[];
    cameras: Camera[];
  }>({ tasks: [], quotes: [], screenings: [], people: [], cameras: [] });
  const [user, setUser] = useState<AuthUser | null>(null),
    [warning, setWarning] = useState(""),
    [loading, setLoading] = useState(true),
    [pending, setPending] = useState(false),
    [today, setToday] = useState(houseDate);
  const sequence = useRef(0),
    busy = useRef(false);
  const refresh = useCallback(async () => {
    const ticket = ++sequence.current;
    try {
      const me = (await api.get<AuthUser | null>("/me")).data;
      if (ticket !== sequence.current) return;
      setUser(me);
      if (!me) setData((current) => ({ ...current, cameras: [] }));
      const [tasks, quotes, screenings, people, cameras] = await Promise.all([
        api.get("/tasks"),
        api.get("/quotes"),
        api.get("/screenings"),
        api.get("/residents"),
        me ? api.get("/cameras") : Promise.resolve({ data: [] }),
      ]);
      if (ticket === sequence.current) {
        setData({
          tasks: tasks.data,
          quotes: quotes.data,
          screenings: screenings.data,
          people: people.data,
          cameras: cameras.data,
        });
        setWarning("");
      }
    } catch (error) {
      if (ticket === sequence.current) setWarning(apiMessage(error));
    } finally {
      if (ticket === sequence.current) setLoading(false);
    }
  }, []);
  useEffect(() => {
    void refresh();
    const update = () => {
      setToday(houseDate());
      if (!document.hidden && !busy.current) void refresh();
    };
    const timer = window.setInterval(update, 30000);
    window.addEventListener("focus", update);
    return () => {
      ++sequence.current;
      window.clearInterval(timer);
      window.removeEventListener("focus", update);
    };
  }, [refresh]);
  async function mutate(action: () => Promise<unknown>): Promise<boolean> {
    if (busy.current) return false;
    busy.current = true;
    setPending(true);
    setWarning("");
    try {
      await action();
      await refresh();
      return true;
    } catch (error) {
      const message = apiMessage(error);
      await refresh();
      setWarning(message);
      return false;
    } finally {
      busy.current = false;
      setPending(false);
    }
  }
  const taskVersion = (id: string) =>
    data.tasks.find((t) => t.id === id)?.version ?? -1;
  const value: HouseState = {
    ...data,
    user,
    warning,
    loading,
    pending,
    today,
    refresh,
    logout: async () => {
      if (await mutate(() => authService.logout())) {
        setUser(null);
        setData((c) => ({ ...c, cameras: [] }));
      }
    },
    assignTask: (id, assigneeId) =>
      mutate(() =>
        api.patch("/tasks/" + id + "/assignment", {
          assigneeId,
          version: taskVersion(id),
        }),
      ),
    addTask: (input, id, expected) =>
      mutate(() =>
        id
          ? api.patch("/tasks/" + id, {
              ...input,
              version: expected ?? taskVersion(id),
            })
          : api.post("/tasks", input),
      ),
    reopenTask: (id, expected) =>
      mutate(() =>
        api.post("/tasks/" + id + "/reopen", {
          version: expected ?? taskVersion(id),
        }),
      ),
    archiveTask: (id) =>
      mutate(() =>
        api.post("/tasks/" + id + "/archive", { version: taskVersion(id) }),
      ),
    finishTask: (id, residentId, durationMinutes = null, expected) =>
      mutate(() =>
        api.post(
          "/tasks/" + id + "/completions",
          { residentId, durationMinutes, version: expected ?? taskVersion(id) },
          { headers: { "Idempotency-Key": crypto.randomUUID() } },
        ),
      ),
    updateCompletionDuration: (taskId, id, durationMinutes, expectedVersion) =>
      mutate(() =>
        api.patch("/completions/" + id, {
          durationMinutes,
          version:
            expectedVersion ??
            data.tasks
              .find((t) => t.id === taskId)
              ?.completions.find((c) => c.id === id)?.version ??
            0,
        }),
      ),
    saveQuote: (quote) =>
      mutate(() =>
        data.quotes.some((q) => q.id === quote.id)
          ? api.put("/quotes/" + quote.id, quote)
          : api.post("/quotes", quote),
      ),
    deleteQuote: (id) => mutate(() => api.delete("/quotes/" + id)),
    saveScreening: (screening) =>
      mutate(() =>
        data.screenings.some((s) => s.id === screening.id)
          ? api.put("/screenings/" + screening.id, screening)
          : api.post("/screenings", screening),
      ),
  };
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
export const useOptionalHouse = () => useContext(Context);
export function useHouse() {
  const h = useContext(Context);
  if (!h) throw new Error("HouseProvider ausente");
  return h;
}
