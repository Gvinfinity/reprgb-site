import { CSSProperties, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight, Quote as QuoteIcon } from "lucide-react";
import { Quote } from "../models/Quote";

export const QUOTE_INTERVAL_MS = 8000;
export const QUOTE_FADE_MS = 500;
export default function QuoteTicker({ quotes }: { quotes: Quote[] }) {
  const [index, setIndex] = useState(() =>
    Math.floor(Math.random() * Math.max(1, quotes.length)),
  );
  const initialized = useRef(quotes.length > 0);
  useEffect(() => {
    if (!initialized.current && quotes.length) {
      initialized.current = true;
      setIndex(Math.floor(Math.random() * quotes.length));
    }
  }, [quotes]);
  const [previous, setPrevious] = useState<Quote | null>(null);
  const activeIndex = quotes.length ? index % quotes.length : 0;
  const quote = quotes[activeIndex];
  useEffect(() => {
    if (quotes.length < 2) return;
    const timer = window.setInterval(() => {
      if (document.hidden) return;
      setPrevious(quotes[activeIndex]);
      setIndex((activeIndex + 1) % quotes.length);
    }, QUOTE_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [activeIndex, quotes]);
  useEffect(() => {
    if (!previous) return;
    const timer = window.setTimeout(() => setPrevious(null), QUOTE_FADE_MS);
    return () => window.clearTimeout(timer);
  }, [previous]);
  const advance = (direction: number) => {
    if (quotes.length < 2) return;
    setPrevious(quote);
    setIndex((activeIndex + direction + quotes.length) % quotes.length);
  };
  return (
    <section
      className="quote-ticker"
      aria-label="Quotes da casa"
      aria-roledescription="carrossel"
      style={{ "--quote-fade-duration": `${QUOTE_FADE_MS}ms` } as CSSProperties}
    >
      <Link to="/quotes" className="ticker-label">
        <QuoteIcon size={21} />
        <span>Quotes</span>
      </Link>
      <div className="ticker-window" aria-live="off">
        {quote ? (
          <>
            {previous && previous.id !== quote.id && (
              <div
                key={`previous-${previous.id}`}
                className="ticker-phrase ticker-leaving"
                aria-hidden="true"
              >
                <blockquote>{previous.text}</blockquote>
                <span>— {previous.author}</span>
              </div>
            )}
            <div
              className={`ticker-phrase ${previous ? "ticker-entering" : ""}`}
              key={quote.id}
            >
              <blockquote>{quote.text}</blockquote>
              <span>— {quote.author}</span>
            </div>
          </>
        ) : (
          <p className="muted">Nenhuma quote disponível.</p>
        )}
      </div>
      {quotes.length > 1 && (
        <div className="ticker-controls">
          <span className="ticker-count">
            {activeIndex + 1} / {quotes.length}
          </span>
          <button
            className="icon-button"
            aria-label="Quote anterior"
            onClick={() => advance(-1)}
          >
            <ChevronLeft size={16} />
          </button>
          <button
            className="icon-button"
            aria-label="Próxima quote"
            onClick={() => advance(1)}
          >
            <ChevronRight size={16} />
          </button>
        </div>
      )}
    </section>
  );
}
