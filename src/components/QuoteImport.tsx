import { useEffect, useRef, useState } from "react";
import { useHouse } from "../state/HouseContext";
import { api, apiMessage } from "../services/api";
import Dialog from "./Dialog";
export default function QuoteImport({ onClose }: { onClose: () => void }) {
  const { user } = useHouse();
  const [file, setFile] = useState<File | null>(null);
  const [sent, setSent] = useState(false);
  const [name, setName] = useState("");
  const [preview, setPreview] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const generation = useRef(0);
  const [history, setHistory] = useState<
    Array<{ id: string; filename: string; createdAt: string; status: string }>
  >([]);
  const loadHistory = async () => {
    try {
      setHistory((await api.get("/quote-imports")).data);
    } catch (e) {
      setError(apiMessage(e));
    }
  };
  useEffect(() => {
    if (user?.role === "admin") void loadHistory();
  }, [user?.id]);
  if (user?.role !== "admin") return null;
  return (
    <Dialog title="Importar quotes por TXT" onClose={onClose}>
      <p className="dialog-description">
        Envie o TXT para armazenamento. As frases só serão importadas quando o
        parser do backend estiver disponível.
      </p>
      <label className="field">
        Arquivo TXT
        <input
          type="file"
          accept=".txt,text/plain"
          disabled={loading}
          onChange={async (event) => {
            const file = event.target.files?.[0];
            const request = ++generation.current;
            setName("");
            setFile(null);
            setSent(false);
            setPreview("");
            setError("");
            setLoading(false);
            if (!file) return;
            if (!file.name.toLowerCase().endsWith(".txt")) {
              setError("Selecione um arquivo .txt.");
              return;
            }
            if (file.size > 1024 * 1024) {
              setError("O arquivo deve ter no máximo 1 MB.");
              return;
            }
            setLoading(true);
            try {
              const content = await file.text();
              if (request !== generation.current) return;
              if (!content.trim()) {
                setError("O arquivo está vazio.");
                return;
              }
              setName(file.name);
              setFile(file);
              setPreview(content.slice(0, 10000));
            } catch {
              if (request === generation.current)
                setError("Não foi possível ler o arquivo.");
            } finally {
              if (request === generation.current) setLoading(false);
            }
          }}
        />
      </label>
      {loading && <p role="status">Lendo arquivo…</p>}
      {error && <p role="alert">{error}</p>}
      {name && (
        <>
          <p>{name} · Prévia de até 10.000 caracteres</p>
          <pre className="txt-preview">{preview}</pre>
          <p role="status">
            {sent
              ? "Arquivo salvo no servidor. Aguardando parser."
              : "Prévia local. O envio não cria quotes automaticamente."}
          </p>
        </>
      )}
      <section className="upload-history">
        <h3>Arquivos enviados</h3>
        {!history.length && <p>Nenhum arquivo enviado.</p>}
        {history.map((item) => (
          <div className="admin-row" key={item.id}>
            <span>
              {item.filename} ·{" "}
              {new Date(item.createdAt).toLocaleDateString("pt-BR", {
                timeZone: "America/Sao_Paulo",
              })}{" "}
              · Aguardando parser
            </span>
            <button
              className="button small"
              disabled={loading}
              onClick={async () => {
                setLoading(true);
                setError("");
                try {
                  const { data } = await api.get("/quote-imports/" + item.id);
                  setName(item.filename);
                  setPreview(data.content);
                  setFile(null);
                  setSent(true);
                } catch (e) {
                  setError(apiMessage(e));
                } finally {
                  setLoading(false);
                }
              }}
            >
              Ver prévia
            </button>
          </div>
        ))}
      </section>
      <div className="form-actions">
        {file && !sent && (
          <button
            className="button primary"
            disabled={loading}
            onClick={async () => {
              setLoading(true);
              setError("");
              try {
                const body = new FormData();
                body.append("file", file);
                await api.post("/quote-imports", body);
                setSent(true);
                await loadHistory();
              } catch (e) {
                setError(apiMessage(e));
              } finally {
                setLoading(false);
              }
            }}
          >
            Enviar TXT
          </button>
        )}
        <button className="button" onClick={onClose}>
          Fechar prévia
        </button>
      </div>
    </Dialog>
  );
}
