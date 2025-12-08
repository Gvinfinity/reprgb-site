import React, { useEffect, useState } from 'react';
import NavigationBar from '../components/NavigationBar';
import { quoteService } from '../services/quoteService';
import { Quote } from '../models/Quote';
import '../styles/QuotesPage.css';

const QuotesPage: React.FC = () => {
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingQuote, setEditingQuote] = useState<Quote | null>(null);
  const [formData, setFormData] = useState({
    text: '',
    author: '',
    date: new Date().toISOString().split('T')[0],
  });

  useEffect(() => {
    loadQuotes();
  }, []);

  const loadQuotes = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await quoteService.getAll();
      setQuotes(data);
    } catch (err) {
      setError('Failed to load quotes');
      console.error('Error loading quotes:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await quoteService.create(formData);
      setShowForm(false);
      setFormData({ text: '', author: '', date: new Date().toISOString().split('T')[0] });
      loadQuotes();
    } catch (err) {
      setError('Failed to create quote');
      console.error('Error creating quote:', err);
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingQuote) return;
    
    try {
      await quoteService.update(editingQuote.id, formData);
      setEditingQuote(null);
      setShowForm(false);
      setFormData({ text: '', author: '', date: new Date().toISOString().split('T')[0] });
      loadQuotes();
    } catch (err) {
      setError('Failed to update quote');
      console.error('Error updating quote:', err);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this quote?')) return;
    
    try {
      await quoteService.delete(id);
      loadQuotes();
    } catch (err) {
      setError('Failed to delete quote');
      console.error('Error deleting quote:', err);
    }
  };

  const handleEdit = (quote: Quote) => {
    setEditingQuote(quote);
    setFormData({
      text: quote.text,
      author: quote.author,
      date: quote.date || new Date().toISOString().split('T')[0],
    });
    setShowForm(true);
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingQuote(null);
    setFormData({ text: '', author: '', date: new Date().toISOString().split('T')[0] });
  };

  return (
    <>
      <NavigationBar />
      <div className="quotes-page">
        <div className="quotes-header">
          <h1>💬 Quotes</h1>
          <button className="add-button" onClick={() => setShowForm(true)}>
            + Add Quote
          </button>
        </div>

        {error && <div className="error-message">{error}</div>}

        {loading ? (
          <div className="loading">Loading quotes...</div>
        ) : (
          <div className="quotes-grid">
            {quotes.map((quote) => (
              <div key={quote.id} className="quote-card">
                <blockquote className="quote-text">"{quote.text}"</blockquote>
                <div className="quote-footer">
                  <div className="quote-author">— {quote.author}</div>
                  {quote.date && (
                    <div className="quote-date">
                      {new Date(quote.date).toLocaleDateString()}
                    </div>
                  )}
                </div>
                <div className="quote-actions">
                  <button className="edit-btn" onClick={() => handleEdit(quote)}>
                    ✏️ Edit
                  </button>
                  <button className="delete-btn" onClick={() => handleDelete(quote.id)}>
                    🗑️ Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {showForm && (
          <div className="modal-overlay" onClick={handleCancel}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <h2>{editingQuote ? 'Edit Quote' : 'Add New Quote'}</h2>
              <form onSubmit={editingQuote ? handleUpdate : handleCreate}>
                <div className="form-group">
                  <label>Quote Text *</label>
                  <textarea
                    value={formData.text}
                    onChange={(e) => setFormData({ ...formData, text: e.target.value })}
                    required
                    rows={4}
                    placeholder="Enter the quote..."
                  />
                </div>

                <div className="form-group">
                  <label>Author *</label>
                  <input
                    type="text"
                    value={formData.author}
                    onChange={(e) => setFormData({ ...formData, author: e.target.value })}
                    required
                    placeholder="Enter author name..."
                  />
                </div>

                <div className="form-group">
                  <label>Date</label>
                  <input
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  />
                </div>

                <div className="form-actions">
                  <button type="button" className="cancel-btn" onClick={handleCancel}>
                    Cancel
                  </button>
                  <button type="submit" className="submit-btn">
                    {editingQuote ? 'Update' : 'Create'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default QuotesPage;
