import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useHouse } from "../state/HouseContext";
import { api, apiMessage } from "../services/api";
import Dialog from "../components/Dialog";
import { PageHeading } from "../components/UI";
interface Account {
  id: string;
  name: string;
  email: string;
  role: string;
  active: boolean;
  residentId: string | null;
}
export default function AdminPage() {
  const { user, people, refresh } = useHouse();
  const [accounts, setAccounts] = useState<Account[]>([]),
    [name, setName] = useState(""),
    [color, setColor] = useState("#9eafff"),
    [email, setEmail] = useState(""),
    [resident, setResident] = useState(""),
    [link, setLink] = useState(""),
    [notice, setNotice] = useState(""),
    [busy, setBusy] = useState(false);
  const [invitations, setInvitations] = useState<
    Array<{
      id: string;
      email: string;
      residentId: string;
      expiresAt: string;
      usedAt: string | null;
    }>
  >([]);
  const [editing, setEditing] = useState<{
    id: string;
    name: string;
    color: string;
  } | null>(null);
  const load = async () => {
    try {
      const [a, i] = await Promise.all([
        api.get("/accounts"),
        api.get("/invitations"),
      ]);
      setAccounts(a.data);
      setInvitations(i.data);
    } catch (e) {
      setNotice(apiMessage(e));
    }
  };
  useEffect(() => {
    if (user?.role === "admin") void load();
  }, [user?.id]);
  if (user?.role !== "admin")
    return (
      <p>
        Acesso exclusivo de administradores. <Link to="/login">Entrar</Link>
      </p>
    );
  const act = async (action: () => Promise<unknown>) => {
    setBusy(true);
    setNotice("");
    try {
      await action();
      await refresh();
      await load();
      setNotice("Alteração salva.");
    } catch (e) {
      setNotice(apiMessage(e));
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      <PageHeading title="Administração" />
      <p>
        <Link className="button" to="/admin/import">
          Importar dados do navegador
        </Link>
      </p>
      <p role="status">{notice}</p>
      <div className="admin-grid">
        <section className="panel admin-panel">
          <h2>Moradores</h2>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void act(async () => {
                await api.post("/residents", { name, color });
                setName("");
              });
            }}
          >
            <label className="field">
              Nome do morador
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </label>
            <label className="field">
              Cor
              <input
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
              />
            </label>
            <button className="button primary" disabled={busy}>
              Criar morador
            </button>
          </form>
          {people.map((person) => (
            <div className="admin-row" key={person.id}>
              <span>
                {person.name} · {person.active ? "Ativo" : "Histórico"}
              </span>
              <button
                className="button small"
                disabled={busy}
                onClick={() =>
                  setEditing({
                    id: person.id,
                    name: person.name,
                    color: person.color || "#0000ff",
                  })
                }
              >
                Editar perfil
              </button>
              <button
                className="button small"
                disabled={busy}
                onClick={() =>
                  void act(() =>
                    api.patch("/residents/" + person.id, {
                      active: !person.active,
                    }),
                  )
                }
              >
                {person.active ? "Desativar perfil" : "Ativar perfil"}
              </button>
            </div>
          ))}
        </section>
        <section className="panel admin-panel">
          <h2>Convidar morador</h2>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void act(async () => {
                const { data } = await api.post("/invitations", {
                  email,
                  residentId: resident,
                });
                setLink(data.url);
              });
            }}
          >
            <label className="field">
              Morador
              <select
                required
                value={resident}
                onChange={(e) => setResident(e.target.value)}
              >
                <option value="">Selecione</option>
                {people
                  .filter(
                    (p) =>
                      p.active && !accounts.some((a) => a.residentId === p.id),
                  )
                  .map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
              </select>
            </label>
            <label className="field">
              E-mail do convite
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>
            <button className="button primary" disabled={busy}>
              Gerar convite
            </button>
          </form>
          {link && (
            <label className="field">
              Link de convite (válido por 7 dias)
              <input readOnly value={link} onFocus={(e) => e.target.select()} />
            </label>
          )}
          <h3>Convites</h3>
          {invitations.map((invite) => (
            <div className="admin-row" key={invite.id}>
              <span>
                {invite.email} ·{" "}
                {people.find((p) => p.id === invite.residentId)?.name} ·{" "}
                {invite.usedAt
                  ? "Utilizado"
                  : new Date(invite.expiresAt) < new Date()
                    ? "Expirado"
                    : "Pendente"}
              </span>
            </div>
          ))}
        </section>
      </div>
      <section className="panel admin-panel">
        <h2>Contas</h2>
        {accounts.map((account) => (
          <div className="admin-row" key={account.id}>
            <span>
              {account.name} · {account.email} · {account.role} ·{" "}
              {account.active ? "Ativa" : "Desativada"}
            </span>
            <div className="admin-actions">
              {account.role !== "admin" && (
                <button
                  className="button small"
                  disabled={busy}
                  onClick={() =>
                    void act(() =>
                      api.patch("/accounts/" + account.id, {
                        active: !account.active,
                      }),
                    )
                  }
                >
                  {account.active ? "Desativar conta" : "Ativar conta"}
                </button>
              )}
              <button
                className="button small"
                disabled={busy}
                onClick={() =>
                  void act(() =>
                    api.post("/accounts/" + account.id + "/revoke"),
                  )
                }
              >
                Encerrar sessões
              </button>
            </div>
          </div>
        ))}
      </section>
      {editing && (
        <Dialog title="Editar morador" onClose={() => setEditing(null)}>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void act(async () => {
                await api.patch("/residents/" + editing.id, {
                  name: editing.name,
                  color: editing.color,
                });
                setEditing(null);
              });
            }}
          >
            <label className="field">
              Nome
              <input
                required
                maxLength={100}
                value={editing.name}
                onChange={(e) =>
                  setEditing({ ...editing, name: e.target.value })
                }
              />
            </label>
            <label className="field">
              Cor
              <input
                type="color"
                value={editing.color}
                onChange={(e) =>
                  setEditing({ ...editing, color: e.target.value })
                }
              />
            </label>
            <button className="button primary" disabled={busy}>
              Salvar perfil
            </button>
          </form>
        </Dialog>
      )}
    </>
  );
}
