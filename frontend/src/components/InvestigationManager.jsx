import { useState } from 'react';
import { Save, Trash2 } from 'lucide-react';
import { api } from '../api';
import { INVESTIGATION_STATUSES, investigationStatusLabel } from '../utils/investigations';


export default function InvestigationManager({ investigation, onUpdated, onDeleted }) {
  const [form, setForm] = useState({
    title: investigation.title,
    claim_text: investigation.submission.original_text,
    context: investigation.submission.context || '',
  });
  const [status, setStatus] = useState(investigation.status);
  const [saving, setSaving] = useState(false);
  const [statusSaving, setStatusSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setError('');
    setSuccess('');
  }

  async function saveChanges(event) {
    event.preventDefault();
    if (form.title.trim().length < 3) {
      setError('Title must contain at least 3 characters.');
      return;
    }
    if (form.claim_text.trim().length < 10) {
      setError('The original claim must contain at least 10 characters.');
      return;
    }
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      const updated = await api.updateInvestigation(investigation.id, {
        title: form.title.trim(),
        claim_text: form.claim_text.trim(),
        context: form.context.trim() || null,
      });
      onUpdated(updated);
      setSuccess('Changes saved to the existing investigation.');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  async function saveStatus() {
    if (status === investigation.status) return;
    setStatusSaving(true);
    setError('');
    setSuccess('');
    try {
      const updated = await api.updateInvestigationStatus(investigation.id, status);
      onUpdated(updated);
      setSuccess(`Status changed to ${investigationStatusLabel(status)}. No research was started automatically.`);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setStatusSaving(false);
    }
  }

  async function deleteInvestigation() {
    setDeleting(true);
    setError('');
    try {
      await api.deleteInvestigation(investigation.id);
      onDeleted(investigation.id);
    } catch (requestError) {
      setError(requestError.message);
      setDeleting(false);
      setConfirmDelete(false);
    }
  }

  return (
    <div className="management-sections">
      <section className="detail-section" aria-labelledby="manage-title">
        <div className="section-heading">
          <div>
            <h3 id="manage-title">Edit investigation</h3>
            <p className="hint">Changes update this saved record. Its original creation date is preserved.</p>
          </div>
        </div>
        <form className="management-form" onSubmit={saveChanges}>
          <div className="field">
            <label htmlFor="manage-title-input">Title</label>
            <input
              id="manage-title-input"
              name="title"
              value={form.title}
              onChange={updateField}
              minLength={3}
              maxLength={200}
              required
            />
          </div>
          <div className="field">
            <label htmlFor="manage-claim-input">Original claim</label>
            <textarea
              id="manage-claim-input"
              name="claim_text"
              value={form.claim_text}
              onChange={updateField}
              minLength={10}
              maxLength={20000}
              rows={5}
              required
            />
          </div>
          <div className="field">
            <label htmlFor="manage-context-input">Optional context</label>
            <textarea
              id="manage-context-input"
              name="context"
              value={form.context}
              onChange={updateField}
              maxLength={5000}
              rows={3}
              placeholder="Add scope, source, dates, or other context"
            />
          </div>
          <button type="submit" className="button button-primary" disabled={saving}>
            <Save size={17} aria-hidden="true" />
            {saving ? 'Saving changes…' : 'Save changes'}
          </button>
        </form>
      </section>

      <section className="detail-section" aria-labelledby="status-manager-title">
        <h3 id="status-manager-title">Investigation status</h3>
        <p className="hint">Set the current workflow state manually. This does not start or simulate research.</p>
        <div className="status-controls">
          <div className="field">
            <label htmlFor="manage-status-input">Status</label>
            <select
              id="manage-status-input"
              value={status}
              onChange={(event) => {
                setStatus(event.target.value);
                setError('');
                setSuccess('');
              }}
            >
              {INVESTIGATION_STATUSES.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </div>
          <button
            type="button"
            className="button button-secondary"
            onClick={saveStatus}
            disabled={statusSaving || status === investigation.status}
          >
            {statusSaving ? 'Updating status…' : 'Update status'}
          </button>
        </div>
      </section>

      {error && <p className="error management-message" role="alert">{error}</p>}
      {success && <p className="success-message management-message" role="status">{success}</p>}

      <section className="detail-section danger-zone" aria-labelledby="delete-title">
        <h3 id="delete-title">Delete investigation</h3>
        <p className="hint">Deletion permanently removes the investigation, its private notes, evidence, and stored attachments.</p>
        {!confirmDelete ? (
          <button type="button" className="button button-danger" onClick={() => setConfirmDelete(true)}>
            <Trash2 size={17} aria-hidden="true" />
            Delete investigation
          </button>
        ) : (
          <div className="delete-confirmation" role="group" aria-label="Confirm investigation deletion">
            <p><strong>Are you sure?</strong> This cannot be undone.</p>
            <div className="management-actions">
              <button type="button" className="button button-secondary" onClick={() => setConfirmDelete(false)} disabled={deleting}>
                Cancel
              </button>
              <button type="button" className="button button-danger" onClick={deleteInvestigation} disabled={deleting}>
                <Trash2 size={17} aria-hidden="true" />
                {deleting ? 'Deleting…' : 'Delete permanently'}
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
