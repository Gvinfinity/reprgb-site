import { HOUSE_TIMEZONE } from "./house";
export function houseLocalTime(timestamp: string): string {
  return new Intl.DateTimeFormat("sv-SE", {
    timeZone: HOUSE_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  })
    .format(new Date(timestamp))
    .replace(" ", "T");
}
// Resolve wall-clock input with the timezone's actual historical offset.
export function houseTimestamp(local: string): string {
  const wall = Date.parse(local + ":00Z");
  let instant = wall;
  for (let pass = 0; pass < 3; pass++) {
    const formatted = houseLocalTime(new Date(instant).toISOString());
    const offset = Date.parse(formatted + ":00Z") - instant;
    instant = wall - offset;
  }
  const result = new Date(instant).toISOString();
  if (houseLocalTime(result) !== local)
    throw new Error("Horário inexistente no fuso de São Paulo.");
  return result;
}
