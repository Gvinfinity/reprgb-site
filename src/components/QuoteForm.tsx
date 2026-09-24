import { useState } from "react";
import { Quote } from "../models/Quote";
import { useHouse } from "../state/HouseContext";
import Dialog from "./Dialog";
export default function QuoteForm({
  quote,
  onClose,
}: {
  quote?: Quote;
  onClose: () => void;
}) {
  const { user, saveQuote } = useHouse();
  const [text, setText] = useState(quote?.text || "");
  const [author, setAuthor] = useState(quote?.author || "");
  const [date, setDate] = useState(quote?.date || "");
  if (user?.role !== "admin") return null;
  return (
    <Dialog
      title={quote ? "Editar quote" : "Adicionar quote"}
      onClose={onClose}
    >
      <form
        onSubmit={async (event) => {
          event.preventDefault();
          if (!text.trim() || !author.trim()) return;
          const saved = await saveQuote({
            id: quote?.id || crypto.randomUUID(),
            text,
            author,
            date: date || undefined,
          });
          if (saved) onClose();
        }}
      >
        <label className="field">
          Frase
          <textarea
            required
            maxLength={3000}
            rows={4}
            value={text}
            onChange={(event) => setText(event.target.value)}
          />
        </label>
        <label className="field">
          Autor
          <input
            required
            maxLength={120}
            value={author}
            onChange={(event) => setAuthor(event.target.value)}
          />
        </label>
        <label className="field">
          Data (opcional)
          <input
            type="date"
            value={date}
            onChange={(event) => setDate(event.target.value)}
          />
        </label>
        <div className="form-actions">
          <button type="button" className="button" onClick={onClose}>
            Cancelar
          </button>
          <button
            className="button primary"
            disabled={!text.trim() || !author.trim()}
          >
            Salvar quote
          </button>
        </div>
      </form>
    </Dialog>
  );
}
