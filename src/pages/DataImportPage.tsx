import { useState } from "react";
import { Link } from "react-router-dom";
import { api, apiMessage } from "../services/api";
import { useHouse } from "../state/HouseContext";
import { DemoData } from "../services/demoService";
import { PageHeading } from "../components/UI";
export default function DataImportPage() {
  const { user, people, refresh } = useHouse();
  const [snapshot, setSnapshot] = useState<DemoData | null>(null),
    [mapping, setMapping] = useState<Record<string, string>>({}),
    [preview, setPreview] = useState<{
      required: string[];
      missing: string[];
      conflicts: string[];
      counts: Record<string, number>;
    } | null>(null),
    [notice, setNotice] = useState(""),
    [busy, setBusy] = useState(false);
  const exportLocal = () => {
    try {
      const raw = localStorage.getItem("reprgb.demo.v3");
      if (!raw) {
        setNotice("Nenhum dado v3 encontrado neste navegador.");
        return;
      }
      const url = URL.createObjectURL(
        new Blob([raw], { type: "application/json" }),
      );
      const a = document.createElement("a");
      a.href = url;
      a.download = "reprgb-browser-v3.json";
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      setNotice("Não foi possível acessar o armazenamento local.");
    }
  };
  return (
    <>
      <PageHeading title="Importar dados anteriores" />
      <section className="panel admin-panel">
        <p>
          Exporte os dados neste navegador e na mesma origem usada na
          demonstração. O arquivo original não será alterado.
        </p>
        <button className="button" onClick={exportLocal}>
          Exportar dados locais
        </button>
      </section>
      {user?.role !== "admin" ? (
        <p>
          <Link to="/login">
            Entre como administrador para importar o arquivo.
          </Link>
        </p>
      ) : (
        <section className="panel admin-panel">
          <label className="field">
            Arquivo JSON da demonstração
            <input
              type="file"
              accept=".json,application/json"
              disabled={busy}
              onChange={async (e) => {
                setPreview(null);
                setSnapshot(null);
                setMapping({});
                try {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  if (file.size > 8 * 1024 * 1024)
                    throw new Error("Arquivo muito grande.");
                  const data = JSON.parse(await file.text());
                  if (
                    data?.version !== 3 ||
                    !Array.isArray(data.tasks) ||
                    !Array.isArray(data.quotes) ||
                    !Array.isArray(data.screenings) ||
                    !data.tasks.every(
                      (t: unknown) =>
                        t &&
                        typeof t === "object" &&
                        "completions" in t &&
                        Array.isArray(t.completions) &&
                        t.completions.every(
                          (c: unknown) =>
                            c &&
                            typeof c === "object" &&
                            "residentId" in c &&
                            typeof c.residentId === "string",
                        ),
                    )
                  )
                    throw new Error("Selecione uma exportação v3.");
                  setSnapshot(data);
                  setNotice("");
                } catch (error) {
                  setNotice(apiMessage(error));
                }
              }}
            />
          </label>
          {snapshot && (
            <>
              <p>
                Associe os identificadores antigos a moradores reais. Crie
                perfis históricos na administração quando necessário.
              </p>
              {[
                ...new Set(
                  snapshot.tasks.flatMap((task) => [
                    ...(task.assigneeId ? [task.assigneeId] : []),
                    ...task.completions.map((c) => c.residentId),
                  ]),
                ),
              ].map((id) => (
                <label className="field" key={id}>
                  {id}
                  <select
                    value={mapping[id] || ""}
                    onChange={(e) => {
                      setMapping((m) => ({ ...m, [id]: e.target.value }));
                      setPreview(null);
                    }}
                  >
                    <option value="">Selecione o morador</option>
                    {people.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
              <button
                className="button"
                disabled={busy}
                onClick={async () => {
                  setBusy(true);
                  setNotice("");
                  try {
                    setPreview(
                      (
                        await api.post("/data-imports/preview", {
                          snapshot,
                          mapping,
                        })
                      ).data,
                    );
                  } catch (e) {
                    setNotice(apiMessage(e));
                  } finally {
                    setBusy(false);
                  }
                }}
              >
                Revisar importação
              </button>
            </>
          )}
          {preview && (
            <>
              <pre className="txt-preview">
                {JSON.stringify(preview, null, 2)}
              </pre>
              <p>
                Conflitos não substituem dados existentes. Remova os registros
                conflitantes do arquivo e revise novamente.
              </p>
              <button
                className="button primary"
                disabled={
                  busy || !!preview.missing.length || !!preview.conflicts.length
                }
                onClick={async () => {
                  setBusy(true);
                  try {
                    await api.post("/data-imports/commit", {
                      snapshot,
                      mapping,
                    });
                    await refresh();
                    setNotice("Importação concluída.");
                    setPreview(null);
                    setSnapshot(null);
                  } catch (e) {
                    setNotice(apiMessage(e));
                  } finally {
                    setBusy(false);
                  }
                }}
              >
                Confirmar importação
              </button>
            </>
          )}
        </section>
      )}
      <p role="status">{notice}</p>
    </>
  );
}
