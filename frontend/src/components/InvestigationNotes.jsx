import { useEffect, useState } from 'react';
import { Lock, Send } from 'lucide-react';
import { api } from '../api';
import { formatDateTime } from '../utils/format';
import UnavailableState from './UnavailableState';


export default function InvestigationNotes({ investigationId }) {
  const [notes, setNotes] = useState([]);
  const [body, setBody] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    setNotes([]);
    api.listInvestigationNotes(investigationId)
      .then((items) => {
        if (active) setNotes(items);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [investigationId]);

  async function addNote(event) {
    event.preventDefault();
    const noteBody = body.trim();
    if (!noteBody) {
      setError('Write a note before saving.');
      return;
    }
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      const created = await api.createInvestigationNote(investigationId, noteBody);
      setNotes((current) => [...current, created]);
      setBody('');
      setSuccess('Private note saved.');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="notes-section" aria-labelledby="notes-title">
      <div className="section-heading">
        <div>
          <h3 id="notes-title">Private notes</h3>
          <p className="hint"><Lock size={14} aria-hidden="true" /> Only the investigation owner can read these notes.</p>
        </div>
      </div>

      {loading ? (
        <p className="hint" role="status">Loading private notes…</p>
      ) : error && notes.length === 0 ? (
        <p className="error" role="alert">{error}</p>
      ) : notes.length === 0 ? (
        <UnavailableState title="No private notes yet">Add context or follow-up questions for your own investigation record.</UnavailableState>
      ) : (
        <ul className="notes-list">
          {notes.map((note) => (
            <li key={note.id}>
              <time dateTime={note.created_at}>{formatDateTime(note.created_at)}</time>
              <p>{note.body}</p>
            </li>
          ))}
        </ul>
      )}

      {error && notes.length > 0 && <p className="error" role="alert">{error}</p>}
      {success && <p className="success-message" role="status">{success}</p>}

      <form className="note-composer" onSubmit={addNote}>
        <div className="field">
          <label htmlFor="new-private-note">Add a private note</label>
          <textarea
            id="new-private-note"
            value={body}
            onChange={(event) => {
              setBody(event.target.value);
              setError('');
              setSuccess('');
            }}
            rows={4}
            maxLength={10000}
            placeholder="Record a question, source to request, or follow-up…"
            required
          />
        </div>
        <button type="submit" className="button button-primary" disabled={saving}>
          <Send size={16} aria-hidden="true" />
          {saving ? 'Saving note…' : 'Save private note'}
        </button>
      </form>
    </section>
  );
}
