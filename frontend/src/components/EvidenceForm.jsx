import { useState } from 'react';
import { Save } from 'lucide-react';
import { api } from '../api';
import {
  EVIDENCE_CLASSIFICATIONS,
  EVIDENCE_VERIFICATION_STATUSES,
  evidenceOriginLabel,
} from '../utils/evidence';


const emptyForm = {
  title: '',
  publisher: '',
  source_url: '',
  publication_date: '',
  excerpt: '',
  summary: '',
  classification: 'unverified',
  reliability_assessment: '',
  verification_status: 'not_reviewed',
  private_notes: '',
};

function initialForm(evidence) {
  if (!evidence) return emptyForm;
  return {
    title: evidence.title || '',
    publisher: evidence.publisher || '',
    source_url: evidence.source_url || '',
    publication_date: evidence.publication_date || '',
    excerpt: evidence.excerpt || '',
    summary: evidence.summary || '',
    classification: evidence.classification || 'unverified',
    reliability_assessment: evidence.reliability_assessment || '',
    verification_status: evidence.verification_status || 'not_reviewed',
    private_notes: evidence.private_notes || '',
  };
}

export default function EvidenceForm({ investigationId, evidence, onSaved, onCancel }) {
  const [form, setForm] = useState(() => initialForm(evidence));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setError('');
  }

  async function saveEvidence(event) {
    event.preventDefault();
    if (!form.title.trim()) {
      setError('Enter an evidence title.');
      return;
    }
    if (!form.source_url.trim()) {
      setError('Enter the original source URL.');
      return;
    }
    setSaving(true);
    setError('');
    const payload = {
      title: form.title.trim(),
      publisher: form.publisher.trim() || null,
      source_url: form.source_url.trim(),
      publication_date: form.publication_date || null,
      excerpt: form.excerpt.trim() || null,
      summary: form.summary.trim() || null,
      classification: form.classification,
      reliability_assessment: form.reliability_assessment.trim() || null,
      verification_status: form.verification_status,
      private_notes: form.private_notes.trim() || null,
      origin: evidence?.origin || 'manual',
    };
    try {
      const saved = evidence
        ? await api.updateEvidence(investigationId, evidence.id, payload)
        : await api.createEvidence(investigationId, payload);
      onSaved(saved);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="evidence-form" onSubmit={saveEvidence} aria-labelledby="evidence-form-title">
      <div className="section-heading">
        <div>
          <h4 id="evidence-form-title">{evidence ? 'Edit evidence' : 'Add evidence manually'}</h4>
          <p className="hint">Saving evidence does not verify it automatically. Review the source and set its status deliberately.</p>
        </div>
      </div>
      <p className="hint evidence-origin-note">Origin: {evidenceOriginLabel(evidence?.origin || 'manual')}. Retrieval integrations are not connected.</p>
      <div className="evidence-form-grid">
        <div className="field field-full">
          <label htmlFor="evidence-title">Evidence title</label>
          <input id="evidence-title" name="title" value={form.title} onChange={updateField} maxLength={200} required />
        </div>
        <div className="field">
          <label htmlFor="evidence-publisher">Source name or publisher</label>
          <input id="evidence-publisher" name="publisher" value={form.publisher} onChange={updateField} maxLength={320} />
        </div>
        <div className="field">
          <label htmlFor="evidence-publication-date">Publication date</label>
          <input id="evidence-publication-date" name="publication_date" type="date" value={form.publication_date} onChange={updateField} />
        </div>
        <div className="field field-full">
          <label htmlFor="evidence-source-url">Original source URL</label>
          <input id="evidence-source-url" name="source_url" type="url" value={form.source_url} onChange={updateField} maxLength={2048} placeholder="https://example.com/report" required />
        </div>
        <div className="field">
          <label htmlFor="evidence-classification">Classification</label>
          <select id="evidence-classification" name="classification" value={form.classification} onChange={updateField}>
            {EVIDENCE_CLASSIFICATIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
          </select>
        </div>
        <div className="field">
          <label htmlFor="evidence-verification-status">Verification status</label>
          <select id="evidence-verification-status" name="verification_status" value={form.verification_status} onChange={updateField}>
            {EVIDENCE_VERIFICATION_STATUSES.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
          </select>
        </div>
        <div className="field field-full">
          <label htmlFor="evidence-excerpt">Relevant excerpt or quotation</label>
          <textarea id="evidence-excerpt" name="excerpt" rows={4} maxLength={20000} value={form.excerpt} onChange={updateField} />
        </div>
        <div className="field field-full">
          <label htmlFor="evidence-summary">Summary of relevant information</label>
          <textarea id="evidence-summary" name="summary" rows={3} maxLength={10000} value={form.summary} onChange={updateField} />
        </div>
        <div className="field field-full">
          <label htmlFor="evidence-reliability">Reliability assessment</label>
          <textarea id="evidence-reliability" name="reliability_assessment" rows={3} maxLength={5000} value={form.reliability_assessment} onChange={updateField} placeholder="Explain source quality, limitations, independence, or uncertainty" />
        </div>
        <div className="field field-full">
          <label htmlFor="evidence-private-notes">Private notes</label>
          <textarea id="evidence-private-notes" name="private_notes" rows={3} maxLength={10000} value={form.private_notes} onChange={updateField} placeholder="Owner-only context or follow-up notes" />
        </div>
      </div>
      {error && <p className="error" role="alert">{error}</p>}
      <div className="evidence-form-actions">
        <button type="submit" className="button button-primary" disabled={saving}>
          <Save size={17} aria-hidden="true" />
          {saving ? 'Saving evidence…' : evidence ? 'Save evidence changes' : 'Add evidence'}
        </button>
        <button type="button" className="button button-secondary" onClick={onCancel} disabled={saving}>Cancel</button>
      </div>
    </form>
  );
}
