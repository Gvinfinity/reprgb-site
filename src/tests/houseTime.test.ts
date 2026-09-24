import { it, expect } from "vitest";
import { houseTimestamp, houseLocalTime } from "../lib/houseTime";
it("uses Sao Paulo offsets for current and historical screening dates", () => {
  expect(houseTimestamp("2026-09-24T20:30")).toBe("2026-09-24T23:30:00.000Z");
  expect(houseTimestamp("2018-01-01T20:30")).toBe("2018-01-01T22:30:00.000Z");
  expect(houseLocalTime("2018-01-01T22:30:00.000Z")).toBe("2018-01-01T20:30");
});
it("rejects a wall-clock time skipped by historical daylight saving", () => {
  expect(() => houseTimestamp("2018-11-04T00:30")).toThrow(
    "Horário inexistente",
  );
});
