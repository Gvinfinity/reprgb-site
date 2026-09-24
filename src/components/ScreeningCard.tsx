import { useState } from "react";
import { Clapperboard, CalendarDays, Clock3 } from "lucide-react";
import { Screening } from "../models/House";
import { formatDate, screeningDate } from "../lib/house";
export function Poster({ screening }: { screening: Screening }) {
  const [failedUrl, setFailedUrl] = useState<string>();
  return (
    <div className="poster">
      {screening.posterUrl && failedUrl !== screening.posterUrl ? (
        <img
          src={screening.posterUrl}
          alt={`Pôster ilustrativo de ${screening.title}`}
          onError={() => setFailedUrl(screening.posterUrl)}
        />
      ) : (
        <div className="poster-fallback">
          <Clapperboard size={32} />
          <span>{screening.title}</span>
        </div>
      )}
    </div>
  );
}
export default function ScreeningCard({
  screening,
  compact = false,
}: {
  screening: Screening;
  compact?: boolean;
}) {
  return (
    <article className={`screening-feature ${compact ? "compact" : ""}`}>
      <Poster screening={screening} />
      <div className="screening-copy">
        <span className="eyebrow green">
          {screening.scheduledAt ? "PRÓXIMA SESSÃO" : "EM BREVE"}
        </span>
        <h3>{screening.title}</h3>
        <p className="movie-meta">
          {screening.year} <span>·</span> {screening.genre}
        </p>
        {!compact && <p className="synopsis">{screening.synopsis}</p>}
        <div className="screening-detail">
          <CalendarDays size={15} />
          {screeningDate(screening.scheduledAt)}
        </div>
        <div className="screening-detail muted">
          <Clock3 size={15} />
          {screening.duration} min <span>·</span> Sala da RGB
        </div>
      </div>
    </article>
  );
}
export function PastScreening({ screening }: { screening: Screening }) {
  return (
    <article className="past-screening">
      <Poster screening={screening} />
      <h3>{screening.title}</h3>
      <p>
        {screening.scheduledAt
          ? formatDate(screening.scheduledAt, { year: "numeric" })
          : "Data não informada"}
      </p>
    </article>
  );
}
