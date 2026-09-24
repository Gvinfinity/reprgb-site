import { useState } from "react";
import { Screening } from "../models/House";
import ScreeningForm from "../components/ScreeningForm";
import { Link } from "react-router-dom";
import { Clapperboard, Pencil, CalendarDays } from "lucide-react";
import { useHouse } from "../state/HouseContext";
import { pastScreenings, upcomingScreenings } from "../lib/house";
import { EmptyState, PageHeading } from "../components/UI";
import ScreeningCard, { PastScreening } from "../components/ScreeningCard";
export default function CinePage() {
  const { screenings, user } = useHouse();
  const [editing, setEditing] = useState<Screening | null | undefined>(
    undefined,
  );
  const [focusDate, setFocusDate] = useState(false);
  const [notice, setNotice] = useState("");
  const admin = user?.role === "admin";
  const upcoming = upcomingScreenings(screenings),
    past = pastScreenings(screenings);
  const actions = (screening: Screening) =>
    admin && (
      <div
        className="screening-admin-actions"
        role="group"
        aria-label={`Gerenciar ${screening.title}`}
      >
        <button
          className="button"
          onClick={() => {
            setFocusDate(false);
            setEditing(screening);
          }}
          aria-label={`Editar ${screening.title}`}
        >
          <Pencil size={16} />
          Editar filme e sessão
        </button>
        <button
          className="button primary"
          onClick={() => {
            setFocusDate(true);
            setEditing(screening);
          }}
          aria-label={`${screening.scheduledAt ? "Alterar" : "Definir"} data de ${screening.title}`}
        >
          <CalendarDays size={16} />
          {screening.scheduledAt ? "Alterar data" : "Definir data"}
        </button>
      </div>
    );
  return (
    <>
      <PageHeading
        title="CineRGB"
        action={
          admin ? (
            <button
              className="button primary"
              onClick={() => {
                setFocusDate(false);
                setEditing(null);
              }}
            >
              Adicionar sessão
            </button>
          ) : (
            <span className="cinema-emblem">
              <Clapperboard size={27} />
            </span>
          )
        }
      />
      {!admin && (
        <p className="info-strip">
          A edição de filmes e sessões está disponível para administradores.{" "}
          {!user && <Link to="/login">Entrar</Link>}
        </p>
      )}
      <p role="status" className="board-notice">
        {notice}
      </p>
      <div className="section-title">
        <h2>Próximas sessões</h2>
      </div>
      {upcoming.length ? (
        <div className="upcoming-grid">
          {upcoming.map((screening) => (
            <div className="panel" key={screening.id}>
              {actions(screening)}
              <ScreeningCard screening={screening} />
            </div>
          ))}
        </div>
      ) : (
        <EmptyState title="Nenhuma sessão anunciada" />
      )}
      <div className="section-title archive-title">
        <h2>
          Sessões anteriores<span className="number-badge">{past.length}</span>
        </h2>
      </div>
      {past.length ? (
        <div className="poster-grid">
          {past.map((screening) => (
            <div key={screening.id}>
              {actions(screening)}
              <PastScreening screening={screening} />
            </div>
          ))}
        </div>
      ) : (
        <EmptyState title="Nenhuma sessão anterior" />
      )}
      {admin && editing !== undefined && (
        <ScreeningForm
          screening={editing || undefined}
          focusDate={focusDate}
          onClose={() => setEditing(undefined)}
          onSaved={() => {
            setEditing(undefined);
            setNotice("Sessão salva.");
          }}
        />
      )}
      <section
        className="asset-note tmdb-attribution"
        aria-label="Créditos dos filmes"
      >
        <h2>Créditos</h2>
        <a href="https://www.themoviedb.org" target="_blank" rel="noreferrer">
          <img src="/attribution/tmdb.svg" width="100" alt="TMDB" />
        </a>
        <p>
          This product uses the TMDB API but is not endorsed or certified by
          TMDB.
        </p>
      </section>
    </>
  );
}
