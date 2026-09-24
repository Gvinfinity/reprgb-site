import {
  act,
  fireEvent,
  render,
  screen,
  within,
  waitFor,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AppLayout } from "../App";
import { HouseProvider } from "../state/HouseContext";
import { api } from "../services/api";
import { authService, AuthUser } from "../services/authService";
import {
  mockPeople,
  mockQuotes,
  seedTasks,
  seedScreenings,
  mockCameras,
} from "../services/mockData";
import QuoteTicker, {
  QUOTE_INTERVAL_MS,
  QUOTE_FADE_MS,
} from "../components/QuoteTicker";
import CameraView from "../components/CameraView";
import { Poster } from "../components/ScreeningCard";
import { loadDemo, saveDemo, STORAGE_KEY } from "../services/demoService";
let user: AuthUser | null;
let tasks = seedTasks();
beforeEach(() => {
  user = null;
  tasks = seedTasks().map((task) => ({ ...task, version: 0 }));
  vi.spyOn(api, "get").mockImplementation(async (url) => ({
    data:
      url === "/me"
        ? user
        : url === "/tasks"
          ? tasks
          : url === "/quotes"
            ? mockQuotes
            : url === "/screenings"
              ? seedScreenings()
              : url === "/residents"
                ? mockPeople.map((p) => ({ ...p, active: true }))
                : url === "/cameras"
                  ? mockCameras
                  : [],
  }));
  vi.spyOn(api, "post").mockResolvedValue({ data: { ok: true } });
  vi.spyOn(api, "patch").mockResolvedValue({ data: { ok: true } });
  vi.spyOn(api, "put").mockResolvedValue({ data: { ok: true } });
  vi.spyOn(api, "delete").mockResolvedValue({ data: {} });
});
function app(path = "/", role: AuthUser["role"] | null = null) {
  user = role
    ? {
        id: role,
        name: role === "admin" ? "Admin" : "Ana",
        role,
        residentId: role === "resident" ? "ana" : null,
      }
    : null;
  return render(
    <HouseProvider>
      <MemoryRouter initialEntries={[path]}>
        <AppLayout />
      </MemoryRouter>
    </HouseProvider>,
  );
}
describe("server-backed application", () => {
  it("loads public data without writing or replacing the browser export", async () => {
    localStorage.setItem(STORAGE_KEY, '{"preserve":true}');
    app("/quotes");
    expect(await screen.findByText(mockQuotes[0].text)).toBeTruthy();
    expect(localStorage.getItem(STORAGE_KEY)).toBe('{"preserve":true}');
    expect(
      screen.queryByRole("button", { name: "Adicionar quote" }),
    ).toBeNull();
  });
  it("shows an API failure instead of demo fallback", async () => {
    vi.mocked(api.get).mockRejectedValue(new Error("API indisponível"));
    app("/quotes");
    expect((await screen.findByRole("alert")).textContent).toContain(
      "API indisponível",
    );
    expect(screen.queryByText(mockQuotes[0].text)).toBeNull();
  });
  it("searches text and author without accents", async () => {
    app("/quotes");
    await screen.findByText(mockQuotes[0].text);
    await userEvent.type(screen.getByRole("searchbox"), "JULIA");
    expect(screen.getByText(mockQuotes[1].text)).toBeTruthy();
    expect(screen.queryByText(mockQuotes[0].text)).toBeNull();
  });
  it("keeps visitor tasks read-only and cameras behind login", async () => {
    app("/tasks");
    await screen.findByText(tasks[0].name);
    expect(
      screen.queryByRole("button", {
        name: /Concluir:|Nova tarefa|Assumir tarefa/,
      }),
    ).toBeNull();
    await userEvent.click(
      within(screen.getByRole("navigation")).getByRole("link", {
        name: "Câmeras",
      }),
    );
    expect(
      screen.getByRole("link", { name: "Entre para ver as câmeras" }),
    ).toBeTruthy();
    expect(api.get).not.toHaveBeenCalledWith("/cameras");
  });
  it("sends resident claim/return commands with task versions", async () => {
    tasks[0].version = 8;
    app("/tasks", "resident");
    await screen.findByText(tasks[0].name);
    await userEvent.click(
      within(screen.getByRole("article", { name: tasks[0].name })).getByRole(
        "button",
        { name: "Devolver para tarefas a fazer" },
      ),
    );
    expect(api.patch).toHaveBeenCalledWith(
      "/tasks/" + tasks[0].id + "/assignment",
      { assigneeId: null, version: 8 },
    );
    const other = tasks.find((t) => !t.assigneeId)!;
    await userEvent.click(
      within(screen.getByRole("article", { name: other.name })).getByRole(
        "button",
        { name: "Assumir tarefa" },
      ),
    );
    expect(api.patch).toHaveBeenCalledWith(
      "/tasks/" + other.id + "/assignment",
      { assigneeId: "ana", version: 0 },
    );
  });
  it("does not close a completion dialog when the server rejects it", async () => {
    vi.mocked(api.post).mockRejectedValue(new Error("A tarefa mudou."));
    app("/tasks", "resident");
    await screen.findByText(tasks[0].name);
    await userEvent.click(
      screen.getByRole("button", { name: "Concluir: " + tasks[0].name }),
    );
    expect(
      (screen.getByLabelText("Quem fez a tarefa?") as HTMLSelectElement)
        .disabled,
    ).toBe(true);
    await userEvent.type(screen.getByLabelText("Tempo gasto (minutos)"), "12");
    await userEvent.click(
      screen.getByRole("button", { name: "Registrar conclusão" }),
    );
    await waitFor(() =>
      expect(
        within(screen.getByRole("dialog")).getByRole("alert").textContent,
      ).toContain("A tarefa mudou"),
    );
  });
  it("lets admins edit tasks and quotes through the API", async () => {
    const mounted = app("/tasks", "admin");
    await screen.findByText(tasks[0].name);
    await userEvent.click(
      within(screen.getByRole("article", { name: tasks[0].name })).getByRole(
        "button",
        { name: "Editar tarefa" },
      ),
    );
    await userEvent.clear(screen.getByLabelText("Tarefa"));
    await userEvent.type(screen.getByLabelText("Tarefa"), "Atualizada");
    await userEvent.click(
      screen.getByRole("button", { name: "Salvar tarefa" }),
    );
    await waitFor(() =>
      expect(api.patch).toHaveBeenCalledWith(
        "/tasks/" + tasks[0].id,
        expect.objectContaining({ name: "Atualizada" }),
      ),
    );
    mounted.unmount();
    app("/quotes", "admin");
    await screen.findByText(mockQuotes[0].text);
    await userEvent.click(
      screen.getByRole("button", { name: "Adicionar quote" }),
    );
    await userEvent.type(screen.getByLabelText("Frase"), "Nova frase");
    await userEvent.type(screen.getByLabelText("Autor"), "Ana");
    await userEvent.click(screen.getByRole("button", { name: "Salvar quote" }));
    expect(api.post).toHaveBeenCalledWith(
      "/quotes",
      expect.objectContaining({ text: "Nova frase", author: "Ana" }),
    );
  });
  it("uploads quote TXT and reports waiting for the parser", async () => {
    app("/quotes", "admin");
    await screen.findByText(mockQuotes[0].text);
    await userEvent.click(screen.getByRole("button", { name: "Importar TXT" }));
    const file = new File(["Uma frase"], "quotes.txt", { type: "text/plain" });
    Object.defineProperty(file, "text", {
      value: () => Promise.resolve("Uma frase"),
    });
    await userEvent.upload(screen.getByLabelText("Arquivo TXT"), file);
    await userEvent.click(
      await screen.findByRole("button", { name: "Enviar TXT" }),
    );
    expect(
      await screen.findByText("Arquivo salvo no servidor. Aguardando parser."),
    ).toBeTruthy();
    expect(api.post).toHaveBeenCalledWith(
      "/quote-imports",
      expect.any(FormData),
    );
  });
  it("requires invitation registration and removes demo session controls", async () => {
    app("/register");
    expect(await screen.findByText(/Peça a um administrador/)).toBeTruthy();
    expect(screen.queryByRole("button", { name: /Demo:/ })).toBeNull();
  });
  it("shows login errors without creating a demo session", async () => {
    vi.spyOn(authService, "login").mockRejectedValue(
      new Error("Credenciais inválidas"),
    );
    app("/login");
    await screen.findByRole("heading", { name: "Entrar" });
    await userEvent.type(screen.getByLabelText("E-mail"), "ana@test.com");
    await userEvent.type(screen.getByLabelText("Senha"), "test");
    await userEvent.click(screen.getByRole("button", { name: "Entrar" }));
    expect(await screen.findByRole("alert")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Sair" })).toBeNull();
  });
  it("keeps sidebar collapse keyboard-safe", async () => {
    app();
    await screen.findByText(mockQuotes[0].text).catch(() => {});
    await userEvent.click(
      screen.getByRole("button", { name: "Recolher menu" }),
    );
    expect(screen.queryByRole("navigation")).toBeNull();
    await userEvent.click(
      screen.getByRole("button", { name: "Expandir menu" }),
    );
    expect(screen.getByRole("navigation")).toBeTruthy();
  });
});
describe("quote transitions and stored migration data", () => {
  it("accepts repeated quote clicks during a fade", () => {
    vi.spyOn(Math, "random").mockReturnValue(0);
    const view = render(
      <MemoryRouter>
        <QuoteTicker quotes={mockQuotes} />
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Próxima quote" }));
    fireEvent.click(screen.getByRole("button", { name: "Próxima quote" }));
    expect(
      view.container.querySelector(".ticker-entering")?.textContent,
    ).toContain(mockQuotes[2].text);
  });
  it("automatically rotates without a pause control", () => {
    vi.useFakeTimers();
    vi.spyOn(Math, "random").mockReturnValue(0);
    const view = render(
      <MemoryRouter>
        <QuoteTicker quotes={mockQuotes} />
      </MemoryRouter>,
    );
    act(() => vi.advanceTimersByTime(QUOTE_INTERVAL_MS + QUOTE_FADE_MS));
    expect(screen.getByText(mockQuotes[1].text)).toBeTruthy();
    expect(screen.queryByRole("button", { name: /Pausar/ })).toBeNull();
    view.unmount();
    vi.useRealTimers();
  });
  it("can still read legacy v3 exports without changing them", () => {
    const original = loadDemo().data;
    saveDemo(original);
    const raw = localStorage.getItem(STORAGE_KEY);
    expect(loadDemo().data).toEqual(original);
    expect(localStorage.getItem(STORAGE_KEY)).toBe(raw);
  });
  it("recovers poster fallback after its URL changes", () => {
    const s = seedScreenings()[0];
    const view = render(<Poster screening={s} />);
    fireEvent.error(screen.getByRole("img"));
    expect(screen.queryByRole("img")).toBeNull();
    view.rerender(<Poster screening={{ ...s, posterUrl: "/new.svg" }} />);
    expect(screen.getByRole("img").getAttribute("src")).toBe("/new.svg");
  });
});
describe("MSE lifecycle", () => {
  it("does not create a stream for disabled cameras", async () => {
    user = { id: "ana", name: "Ana", role: "resident", residentId: "ana" };
    const socket = vi.spyOn(globalThis, "WebSocket");
    render(
      <HouseProvider>
        <MemoryRouter>
          <CameraView camera={mockCameras[0]} enabled={false} />
        </MemoryRouter>
      </HouseProvider>,
    );
    await screen.findByText("Visualização desativada");
    expect(socket).not.toHaveBeenCalled();
  });
  it("shows explicit unsupported MSE without opening a stream", async () => {
    user = { id: "ana", name: "Ana", role: "resident", residentId: "ana" };
    render(
      <HouseProvider>
        <MemoryRouter>
          <CameraView camera={mockCameras[0]} />
        </MemoryRouter>
      </HouseProvider>,
    );
    expect(
      await screen.findByText("Este navegador não oferece suporte a MSE."),
    ).toBeTruthy();
  });
});

it("shows and edits task intervals and reference weights in hours", async () => {
  tasks[0] = {
    ...tasks[0],
    weightHours: 1.13,
    dueDate: "2026-09-24",
    recurrence: { kind: "interval", everyDays: 28, anchorDate: "2026-09-24" },
  };
  app("/tasks", "admin");
  await screen.findByText(tasks[0].name);
  const card = screen.getByRole("article", { name: tasks[0].name });
  expect(within(card).getByText("Peso de referência: 1,13 h")).toBeTruthy();
  expect(within(card).getByText("A cada 28 dias")).toBeTruthy();
  await userEvent.click(
    within(card).getByRole("button", { name: "Editar tarefa" }),
  );
  expect(
    (screen.getByLabelText("Intervalo (dias)") as HTMLInputElement).value,
  ).toBe("28");
  await userEvent.clear(screen.getByLabelText("Peso de referência (horas)"));
  await userEvent.type(
    screen.getByLabelText("Peso de referência (horas)"),
    "1.5",
  );
  await userEvent.click(screen.getByRole("button", { name: "Salvar tarefa" }));
  expect(api.patch).toHaveBeenCalledWith(
    "/tasks/" + tasks[0].id,
    expect.objectContaining({
      weightHours: 1.5,
      recurrence: { kind: "interval", everyDays: 28, anchorDate: "2026-09-24" },
    }),
  );
});

it("collapses the unassigned list while keeping resident columns and count", async () => {
  app("/tasks", "resident");
  await screen.findByText(tasks[0].name);
  const pool = screen.getByRole("region", { name: "Tarefas a fazer" });
  const count = pool.querySelector(".column-count")?.textContent;
  await userEvent.click(
    screen.getByRole("button", { name: "Ocultar tarefas a fazer" }),
  );
  expect(within(pool).queryByRole("article")).toBeNull();
  expect(pool.querySelector(".column-count")?.textContent).toBe(count);
  expect(
    screen.getByRole("region", { name: "Quadro de tarefas por morador" }),
  ).toBeTruthy();
  expect(
    screen
      .getByRole("button", { name: "Mostrar tarefas a fazer" })
      .getAttribute("aria-expanded"),
  ).toBe("false");
  await userEvent.click(
    screen.getByRole("button", { name: "Mostrar tarefas a fazer" }),
  );
  expect(within(pool).getAllByRole("article").length).toBeGreaterThan(0);
});

it("reopens a completed task from history and refreshes the board", async () => {
  tasks[0] = {
    ...tasks[0],
    status: "completed",
    recurrence: { kind: "once" },
    version: 4,
    completions: [
      {
        id: "completed",
        scheduledDate: tasks[0].dueDate,
        completedAt: new Date().toISOString(),
        residentId: "ana",
        durationMinutes: 25,
      },
    ],
  };
  tasks = [tasks[0]];
  const task = tasks[0];
  vi.mocked(api.post).mockImplementation(async () => {
    tasks[0] = { ...tasks[0], status: "pending", assigneeId: null, version: 5 };
    return { data: { ok: true } };
  });
  app("/tasks", "resident");
  await screen.findByRole("button", { name: /Mostrar concluídas/ });
  await userEvent.click(
    screen.getByRole("button", { name: /Mostrar concluídas/ }),
  );
  await userEvent.click(
    screen.getByRole("button", { name: "Voltar para tarefas a fazer" }),
  );
  await userEvent.click(screen.getByRole("button", { name: "Reabrir tarefa" }));
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  expect(api.post).toHaveBeenCalledWith("/tasks/" + task.id + "/reopen", {
    version: 4,
  });
  expect(
    within(screen.getByRole("region", { name: "Tarefas a fazer" })).getByRole(
      "article",
      { name: task.name },
    ),
  ).toBeTruthy();
  expect(
    screen.queryByRole("button", { name: "Voltar para tarefas a fazer" }),
  ).toBeNull();
  expect(screen.getByText(/1 conclusões/)).toBeTruthy();
});
