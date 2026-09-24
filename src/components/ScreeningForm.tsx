import { useEffect, useRef, useState } from "react";
import { Screening } from "../models/House";
import { useHouse } from "../state/HouseContext";
import { validCalendarDate } from "../lib/house";
import { api, apiMessage } from "../services/api";
import Dialog from "./Dialog";
import { houseLocalTime, houseTimestamp } from "../lib/houseTime";

export default function ScreeningForm({
  screening,
  focusDate = false,
  onClose,
  onSaved,
}: {
  screening?: Screening;
  focusDate?: boolean;
  onClose: () => void;
  onSaved: () => void;
}) {
  const { user, saveScreening } = useHouse();
  const dateInput = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (!focusDate) return;
    const frame = requestAnimationFrame(() => {
      dateInput.current?.focus();
      dateInput.current?.scrollIntoView?.({ block: "center" });
    });
    return () => cancelAnimationFrame(frame);
  }, [focusDate]);
  const [title, setTitle] = useState(screening?.title || "");
  const [year, setYear] = useState(
    String(screening?.year || new Date().getFullYear()),
  );
  const [genre, setGenre] = useState(screening?.genre || "");
  const [duration, setDuration] = useState(String(screening?.duration || 120));
  const [synopsis, setSynopsis] = useState(screening?.synopsis || "");
  const [poster, setPoster] = useState(screening?.posterUrl || "");
  const [status, setStatus] = useState<Screening["status"]>(
    screening?.status || "upcoming",
  );
  const [date, setDate] = useState(
    screening?.scheduledAt ? houseLocalTime(screening.scheduledAt) : "",
  );
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<
    Array<{ tmdbId: number; title: string; year: number }>
  >([]);
  const [tmdbId, setTmdbId] = useState(screening?.tmdbId);
  const [searching, setSearching] = useState(false);
  if (user?.role !== "admin") return null;
  return (
    <Dialog
      title={screening ? "Editar sessão" : "Adicionar sessão"}
      onClose={onClose}
    >
      {!screening && (
        <div className="movie-search">
          <label className="field">
            Buscar filme no TMDB
            <input value={query} onChange={(e) => setQuery(e.target.value)} />
          </label>
          <button
            className="button"
            disabled={searching || !query.trim()}
            onClick={async () => {
              setSearching(true);
              setError("");
              try {
                setResults(
                  (await api.get("/movies/search", { params: { q: query } }))
                    .data,
                );
              } catch (e) {
                setError(apiMessage(e));
              } finally {
                setSearching(false);
              }
            }}
          >
            Buscar filmes
          </button>
          <ul>
            {results.map((result) => (
              <li key={result.tmdbId}>
                <button
                  className="button small"
                  disabled={searching}
                  onClick={async () => {
                    setSearching(true);
                    try {
                      const { data: m } = await api.get(
                        "/movies/tmdb/" + result.tmdbId,
                      );
                      setTitle(m.title);
                      setYear(m.year ? String(m.year) : "");
                      setGenre(m.genre);
                      setDuration(m.duration ? String(m.duration) : "");
                      setSynopsis(m.synopsis);
                      setPoster(m.posterUrl || "");
                      setTmdbId(m.tmdbId);
                      setResults([]);
                    } catch (e) {
                      setError(apiMessage(e));
                    } finally {
                      setSearching(false);
                    }
                  }}
                >
                  {result.title} ({result.year})
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
      <form
        onSubmit={async (event) => {
          event.preventDefault();
          setError("");
          if (!title.trim() || !genre.trim()) {
            setError("Preencha título e gênero.");
            return;
          }
          if (date && !validCalendarDate(date.slice(0, 10))) {
            setError("Informe uma data válida.");
            return;
          }
          if (
            poster &&
            !/^https?:\/\//i.test(poster) &&
            !/^\/(?!\/)/.test(poster)
          ) {
            setError(
              "Use um endereço http(s) ou um caminho local para o pôster.",
            );
            return;
          }
          // Household screening timestamps are entered explicitly in São Paulo time.
          let scheduledAt: string | undefined;
          try {
            scheduledAt = date ? houseTimestamp(date) : undefined;
          } catch (e) {
            setError(apiMessage(e));
            return;
          }
          if (
            !(await saveScreening({
              id: screening?.id || crypto.randomUUID(),
              version: screening?.version,
              movieId: screening?.movieId,
              tmdbId,
              title,
              year: Number(year),
              genre,
              duration: Number(duration),
              synopsis,
              posterUrl: poster.trim() || undefined,
              status,
              scheduledAt,
            }))
          ) {
            return;
          }
          onSaved();
        }}
      >
        <label className="field">
          Título
          <input
            required
            maxLength={160}
            value={title}
            onChange={(event) => setTitle(event.target.value)}
          />
        </label>
        <div className="screening-form-grid">
          <label className="field">
            Ano do filme
            <input
              required
              type="number"
              min="1888"
              max="9999"
              step="1"
              value={year}
              onChange={(event) => setYear(event.target.value)}
            />
          </label>
          <label className="field">
            Duração (minutos)
            <input
              required
              type="number"
              min="1"
              step="1"
              value={duration}
              onChange={(event) => setDuration(event.target.value)}
            />
          </label>
        </div>
        <label className="field">
          Gênero
          <input
            required
            maxLength={100}
            value={genre}
            onChange={(event) => setGenre(event.target.value)}
          />
        </label>
        <label className="field">
          Sinopse
          <textarea
            maxLength={3000}
            rows={3}
            value={synopsis}
            onChange={(event) => setSynopsis(event.target.value)}
          />
        </label>
        <label className="field">
          Pôster (URL ou caminho local)
          <input
            value={poster}
            onChange={(event) => setPoster(event.target.value)}
            placeholder="https://…"
          />
        </label>
        <label className="field">
          Situação
          <select
            value={status}
            onChange={(event) =>
              setStatus(event.target.value as Screening["status"])
            }
          >
            <option value="upcoming">Próxima sessão</option>
            <option value="past">Já exibida</option>
          </select>
        </label>
        <label className="field">
          Data e hora da sessão
          <input
            ref={dateInput}
            type="datetime-local"
            value={date}
            onChange={(event) => setDate(event.target.value)}
          />
        </label>
        <p className="form-hint">
          Horário de São Paulo. A data pode ser preenchida ou corrigida depois.
          Sem data, próximas sessões aparecem como “Em breve” e sessões já
          exibidas como “Data não informada”.
        </p>
        {error && (
          <p role="alert" className="form-hint">
            {error}
          </p>
        )}
        <div className="form-actions">
          <button type="button" className="button" onClick={onClose}>
            Cancelar
          </button>
          <button className="button primary">Salvar sessão</button>
        </div>
      </form>
    </Dialog>
  );
}
