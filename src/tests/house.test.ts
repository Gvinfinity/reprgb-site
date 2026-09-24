import { describe, expect, it } from "vitest";
import {
  completeTask,
  dueLabel,
  houseDate,
  isThisWeek,
  nextScheduledDate,
  pastScreenings,
  searchQuotes,
  upcomingScreenings,
  weekBounds,
} from "../lib/house";
import { HouseTask, TaskLocation } from "../models/House";
import { seedScreenings } from "../services/mockData";
const task: HouseTask = {
  id: "test",
  name: "Limpar",
  area: TaskLocation.LivingRoom,
  assigneeId: null,
  recurrence: { kind: "weekly", weekdays: [1, 5] },
  status: "pending",
  dueDate: "2026-09-21",
  completions: [],
};
describe("household schedules", () => {
  it("uses São Paulo calendar days instead of UTC", () => {
    expect(houseDate(new Date("2026-09-22T01:00:00Z"))).toBe("2026-09-21");
  });
  it("defines Monday–Sunday weeks", () => {
    expect(weekBounds("2026-09-27")).toEqual(["2026-09-21", "2026-09-27"]);
    expect(weekBounds("2026-09-28")).toEqual(["2026-09-28", "2026-10-04"]);
  });
  it("finds multiple scheduled weekdays across week boundaries", () => {
    expect(nextScheduledDate("2026-09-25", [1, 5])).toBe("2026-09-28");
    expect(nextScheduledDate("2026-09-28", [1, 5])).toBe("2026-10-02");
  });
  it("records attribution and retains the weekday schedule after late completion", () => {
    const result = completeTask(task, "ana", new Date("2026-09-23T15:00:00Z"));
    expect(result.dueDate).toBe("2026-09-25");
    expect(result.completions).toMatchObject([
      {
        scheduledDate: "2026-09-21",
        completedAt: "2026-09-23T15:00:00.000Z",
        residentId: "ana",
      },
    ]);
    expect(task.completions).toEqual([]);
  });
  it("early completion advances beyond the completed future occurrence", () => {
    const result = completeTask(
      { ...task, dueDate: "2026-09-25" },
      "ana",
      new Date("2026-09-23T15:00:00Z"),
    );
    expect(result.dueDate).toBe("2026-09-28");
    expect(result.completions[0].scheduledDate).toBe("2026-09-25");
  });
  it("skips missed repetitions without generating a backlog", () => {
    expect(
      completeTask(task, "ana", new Date("2026-10-07T15:00:00Z")).dueDate,
    ).toBe("2026-10-09");
  });
  it("stays due today until local midnight", () => {
    const today = houseDate(new Date("2026-09-22T02:59:59Z"));
    expect(dueLabel(task.dueDate, today)).toBe("Para hoje");
    expect(
      dueLabel(task.dueDate, houseDate(new Date("2026-09-22T03:00:00Z"))),
    ).toBe("Atrasada há 1 dia");
  });
  it("includes overdue occurrences in this week and excludes next week", () => {
    expect(isThisWeek(task, "2026-09-23")).toBe(true);
    expect(isThisWeek({ ...task, dueDate: "2026-09-14" }, "2026-09-23")).toBe(
      true,
    );
    expect(isThisWeek({ ...task, dueDate: "2026-09-28" }, "2026-09-23")).toBe(
      false,
    );
  });
});
describe("quotes and screenings", () => {
  it("searches author and text without case or accents", () => {
    const quotes = [{ id: "1", text: "Café na cozinha", author: "Júlia" }];
    expect(searchQuotes(quotes, " CAFE ")).toEqual(quotes);
    expect(searchQuotes(quotes, "JULIA")).toEqual(quotes);
    expect(searchQuotes(quotes, "missing")).toEqual([]);
  });
  it("sorts announced movies by date and keeps undated announcements last", () => {
    const screenings = seedScreenings("2026-09-23");
    const first = {
      ...screenings[0],
      id: "early",
      scheduledAt: "2026-09-24T20:00:00-03:00",
    };
    expect(
      upcomingScreenings([...screenings.reverse(), first]).map(
        (item) => item.id,
      ),
    ).toEqual(["early", "s1", "s2"]);
    expect(
      upcomingScreenings([screenings.find((item) => item.id === "s2")!])[0].id,
    ).toBe("s2");
    expect(pastScreenings(screenings).map((item) => item.id)).toEqual([
      "s3",
      "s4",
      "s5",
      "s6",
    ]);
    expect(upcomingScreenings([])).toEqual([]);
  });
});

describe("extended recurrence and weights", () => {
  it("archives one-off tasks and records actual minutes without duplicating completion", () => {
    const result = completeTask(
      { ...task, recurrence: { kind: "once" } },
      "ana",
      new Date("2026-09-23T15:00:00Z"),
      35,
    );
    expect(result.status).toBe("completed");
    expect(result.completions[0].durationMinutes).toBe(35);
    expect(isThisWeek(result, "2026-09-23")).toBe(false);
    expect(completeTask(result, "ana")).toBe(result);
  });
  it("keeps fortnightly anchors after early and late completion", () => {
    const fortnightly: HouseTask = {
      ...task,
      recurrence: { kind: "fortnightly", anchorDate: "2026-09-21" },
    };
    expect(
      completeTask(fortnightly, "ana", new Date("2026-09-20T15:00:00Z"))
        .dueDate,
    ).toBe("2026-10-05");
    expect(
      completeTask(fortnightly, "ana", new Date("2026-10-06T15:00:00Z"))
        .dueDate,
    ).toBe("2026-10-19");
  });
  it("clamps monthly dates without drifting, including leap years and late completion", () => {
    const monthly: HouseTask = {
      ...task,
      dueDate: "2028-01-31",
      recurrence: { kind: "monthly", dayOfMonth: 31 },
    };
    const feb = completeTask(monthly, "ana", new Date("2028-01-30T15:00:00Z"));
    expect(feb.dueDate).toBe("2028-02-29");
    expect(
      completeTask(feb, "ana", new Date("2028-02-29T15:00:00Z")).dueDate,
    ).toBe("2028-03-31");
    expect(
      completeTask(monthly, "ana", new Date("2028-04-02T15:00:00Z")).dueDate,
    ).toBe("2028-04-30");
  });
  it("rejects invalid weights and leaves unrecorded time unknown", () => {
    for (const minutes of [0, -1, 1.5, NaN, Infinity])
      expect(completeTask(task, "ana", new Date(), minutes)).toBe(task);
    expect(completeTask(task, "ana").completions[0].durationMinutes).toBeNull();
  });
});

it("preserves exact day intervals and reference hours on early and late completion", () => {
  const interval: HouseTask = {
    ...task,
    weightHours: 1.13,
    dueDate: "2026-09-24",
    recurrence: { kind: "interval", everyDays: 28, anchorDate: "2026-09-24" },
  };
  const early = completeTask(
    interval,
    "ana",
    new Date("2026-09-20T15:00:00Z"),
    45,
  );
  expect(early.dueDate).toBe("2026-10-22");
  expect(early.weightHours).toBe(1.13);
  expect(early.completions[0].durationMinutes).toBe(45);
  const late = completeTask(
    interval,
    "ana",
    new Date("2026-11-20T15:00:00Z"),
    30,
  );
  expect(late.dueDate).toBe("2026-12-17");
  expect(late.completions).toHaveLength(1);
});
