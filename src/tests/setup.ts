import { afterEach, beforeEach, vi } from "vitest";
import { createRequire } from "node:module";
import { cleanup } from "@testing-library/react";
// Node 26 exposes an undefined native localStorage that shadows Vitest's jsdom global.
const { JSDOM } = createRequire(import.meta.url)("jsdom");
const storageWindow = new JSDOM("", { url: "http://localhost" }).window;
Object.defineProperty(globalThis, "localStorage", {
  configurable: true,
  value: storageWindow.localStorage,
});
Object.defineProperty(globalThis, "Storage", {
  configurable: true,
  value: storageWindow.Storage,
});
beforeEach(() => {
  localStorage.clear();
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});
