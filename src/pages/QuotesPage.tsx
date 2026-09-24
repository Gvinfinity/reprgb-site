import QuoteForm from "../components/QuoteForm";
import QuoteImport from "../components/QuoteImport";
import Dialog from "../components/Dialog";
import { Quote } from "../models/Quote";
import { useState } from "react";
import { Search, Quote as QuoteIcon } from "lucide-react";
import { useHouse } from "../state/HouseContext";
import { formatDate, searchQuotes } from "../lib/house";
import { EmptyState, PageHeading } from "../components/UI";
export default function QuotesPage() {
  const { quotes, user, deleteQuote } = useHouse();
  const admin = user?.role === "admin";
  const [editing, setEditing] = useState<Quote | null | undefined>();
  const [removing, setRemoving] = useState<Quote | null>(null);
  const [importing, setImporting] = useState(false);
  const [query, setQuery] = useState("");
  const filtered = searchQuotes(quotes, query);
  return (
    <>
      <PageHeading
        title="Quotes"
        action={
          admin && (
            <div className="admin-actions">
              <button className="button" onClick={() => setImporting(true)}>
                Importar TXT
              </button>
              <button
                className="button primary"
                onClick={() => setEditing(null)}
              >
                Adicionar quote
              </button>
            </div>
          )
        }
      />
      <div className="toolbar">
        <label className="search-field">
          <Search size={18} />
          <span className="sr-only">Buscar quotes</span>
          <input
            type="search"
            placeholder="Buscar frase ou autor"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
        <span className="muted">
          {filtered.length}{" "}
          {filtered.length === 1 ? "quote encontrada" : "quotes encontradas"}
        </span>
      </div>
      {!quotes.length ? (
        <EmptyState title="Nenhuma quote disponível." />
      ) : !filtered.length ? (
        <EmptyState title="Nenhuma quote encontrada.">
          Tente outra frase ou outro nome.
        </EmptyState>
      ) : (
        <div className="quotes-grid">
          {filtered.map((quote, index) => (
            <article
              className={`panel quote-card accent-${index % 3}`}
              key={quote.id}
            >
              <QuoteIcon size={24} className="quote-card-icon" />
              <blockquote>{quote.text}</blockquote>
              <div className="quote-card-footer">
                <div>
                  <strong>— {quote.author}</strong>
                  <span>
                    {quote.date && formatDate(quote.date, { year: "numeric" })}
                  </span>
                </div>
              </div>
              {admin && (
                <div className="form-actions">
                  <button
                    className="button small"
                    onClick={() => setEditing(quote)}
                  >
                    Editar quote
                  </button>
                  <button
                    className="button small"
                    onClick={() => setRemoving(quote)}
                  >
                    Excluir quote
                  </button>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
      {admin && editing !== undefined && (
        <QuoteForm
          quote={editing || undefined}
          onClose={() => setEditing(undefined)}
        />
      )}
      {admin && importing && (
        <QuoteImport onClose={() => setImporting(false)} />
      )}
      {admin && removing && (
        <Dialog title="Excluir quote?" onClose={() => setRemoving(null)}>
          <p>{removing.text}</p>
          <div className="form-actions">
            <button className="button" onClick={() => setRemoving(null)}>
              Cancelar
            </button>
            <button
              className="button primary"
              onClick={async () => {
                if (!(await deleteQuote(removing.id))) return;
                setRemoving(null);
              }}
            >
              Confirmar exclusão
            </button>
          </div>
        </Dialog>
      )}
    </>
  );
}
