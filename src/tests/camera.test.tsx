import { act, render, screen } from "@testing-library/react";
import { beforeEach, afterEach, it, expect, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import CameraView from "../components/CameraView";
import { HouseProvider } from "../state/HouseContext";
import { api } from "../services/api";
class FakeBuffer extends EventTarget {
  updating = false;
  buffered = { length: 0, start: () => 0, end: () => 0 };
  appendBuffer = vi.fn();
  remove = vi.fn();
  abort = vi.fn();
  mode = "segments";
}
class FakeMediaSource extends EventTarget {
  static instances: FakeMediaSource[] = [];
  static isTypeSupported = () => true;
  readyState = "open";
  buffer = new FakeBuffer();
  constructor() {
    super();
    FakeMediaSource.instances.push(this);
  }
  addSourceBuffer = vi.fn(() => this.buffer);
}
class FakeSocket {
  static instances: FakeSocket[] = [];
  onopen: (() => void) | null = null;
  onmessage: ((e: { data: unknown }) => void) | null = null;
  onclose: ((e: { code: number }) => void) | null = null;
  onerror: (() => void) | null = null;
  binaryType = "";
  send = vi.fn();
  close = vi.fn();
  constructor(public url: URL) {
    FakeSocket.instances.push(this);
  }
}
const camera = { id: "front", name: "Entrada", status: "online" as const };
const view = (enabled = true) => (
  <HouseProvider>
    <MemoryRouter>
      <CameraView camera={camera} enabled={enabled} />
    </MemoryRouter>
  </HouseProvider>
);
beforeEach(() => {
  vi.useFakeTimers();
  FakeMediaSource.instances = [];
  FakeSocket.instances = [];
  vi.stubGlobal("MediaSource", FakeMediaSource);
  vi.stubGlobal("WebSocket", FakeSocket);
  vi.spyOn(api, "get").mockImplementation(async (path) => ({
    data:
      path === "/me"
        ? { id: "resident", role: "resident", name: "Ana", residentId: "ana" }
        : [],
  }));
  vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
  vi.spyOn(HTMLMediaElement.prototype, "load").mockImplementation(() => {});
  vi.stubGlobal(
    "URL",
    class extends URL {
      static createObjectURL = vi.fn(() => "blob:camera-test");
      static revokeObjectURL = vi.fn();
    },
  );
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});
async function mount() {
  let rendered: ReturnType<typeof render>;
  await act(async () => {
    rendered = render(view());
  });
  return rendered!;
}
function open() {
  const source =
    FakeMediaSource.instances[FakeMediaSource.instances.length - 1]!;
  act(() => source.dispatchEvent(new Event("sourceopen")));
  const socket = FakeSocket.instances[FakeSocket.instances.length - 1]!;
  act(() => socket.onopen?.());
  return { source, socket };
}
it("negotiates MSE and closes the socket and media when disabled", async () => {
  const rendered = await mount();
  const { source, socket } = open();
  expect(socket.url.pathname).toBe("/api/v1/cameras/front/mse");
  expect(JSON.parse(socket.send.mock.calls[0][0]).type).toBe("mse");
  act(() =>
    socket.onmessage?.({
      data: JSON.stringify({
        type: "mse",
        value: 'video/mp4; codecs="avc1.640029"',
      }),
    }),
  );
  const fragment = new ArrayBuffer(12);
  act(() => socket.onmessage?.({ data: fragment }));
  expect(source.buffer.appendBuffer).toHaveBeenCalledWith(fragment);
  rendered.rerender(view(false));
  expect(socket.close).toHaveBeenCalledOnce();
  expect(URL.revokeObjectURL).toHaveBeenCalled();
  expect(screen.getByText("Visualização desativada")).toBeTruthy();
});
it("bounds queued media and automatic reconnection attempts", async () => {
  const rendered = await mount();
  let connection = open();
  act(() =>
    connection.socket.onmessage?.({
      data: new ArrayBuffer(8 * 1024 * 1024 + 1),
    }),
  );
  expect(connection.socket.close).toHaveBeenCalled();
  for (const delay of [1000, 2000, 4000]) {
    await act(async () => {
      vi.advanceTimersByTime(delay);
    });
    connection = open();
    act(() => connection.socket.onclose?.({ code: 1011 }));
  }
  expect(FakeSocket.instances).toHaveLength(4);
  expect(screen.getByRole("button", { name: "Tentar novamente" })).toBeTruthy();
  await act(async () => {
    vi.advanceTimersByTime(20000);
  });
  expect(FakeSocket.instances).toHaveLength(4);
  rendered.unmount();
});
it("trims buffered history and catches up to the live edge", async () => {
  const rendered = await mount();
  const { source, socket } = open();
  source.buffer.buffered = { length: 1, start: () => 0, end: () => 60 };
  act(() =>
    socket.onmessage?.({
      data: JSON.stringify({ type: "mse", value: "video/mp4" }),
    }),
  );
  expect(source.buffer.remove).toHaveBeenCalledWith(0, 50);
  expect(rendered.container.querySelector("video")?.currentTime).toBe(59);
  rendered.unmount();
});
it("does not reconnect a revoked session", async () => {
  const rendered = await mount();
  const { socket } = open();
  act(() => socket.onclose?.({ code: 4001 }));
  expect(screen.getByText("Sessão encerrada. Entre novamente.")).toBeTruthy();
  await act(async () => {
    vi.advanceTimersByTime(20000);
  });
  expect(FakeSocket.instances).toHaveLength(1);
  rendered.unmount();
});
