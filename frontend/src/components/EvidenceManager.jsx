import { useEffect, useState } from 'react';
import { ExternalLink, Lock, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { api } from '../api';
import { formatDateTime } from '../utils/format';
import {
  EVIDENCE_CLASSIFICATIONS,
  EVIDENCE_VERIFICATION_STATUSES,
  evidenceClassificationLabel,
  evidenceOriginLabel,
  evidenceVerificationStatusLabel,
  formatPublicationDate,
} from '../utils/evidence';
import EvidenceForm from './EvidenceForm';
import UnavailableState from './UnavailableState';


export default function EvidenceManager({ investigationId }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState('');
  const [search, setSearch] = useState('');
  const [classification, setClassification] = useState('');
  const [verificationStatus, setVerificationStatus] = useState('');
  const [sort, setSort] = useState('newest');
  const [reload, setReload] = useState(0);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteCandidate, setDeleteCandidate] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [actionError, setActionError] = useState('');
  const [success, setSuccess] = useState('');
  const hasFilters = Boolean(search.trim() || classification || verificationStatus);

  useEffect(() => {
    let active = true;
    const timeout = window.setTimeout(() => {
      setLoading(true);
      setListError('');
      api.listEvidence(investigationId, { search, classification, verificationStatus, sort })
        .then((evidence) => {
          if (active) setItems(evidence);
        })
        .catch((requestError) => {
          if (active) setListError(requestError.message);
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }, search ? 250 : 0);
    return () => {
      active = false;
      window.clearTimeout(timeout);
    };
  }, [investigationId, search, classification, verificationStatus, sort, reload]);

  function refresh() {
    setReload((current) => current + 1);
  }

  function openAdd() {
    setEditing(null);
    setFormOpen(true);
    setActionError('');
    setSuccess('');
  }

  function openEdit(evidence) {
    setEditing(evidence);
    setFormOpen(true);
    setDeleteCandidate(null);
    setActionError('');
    setSuccess('');
  }

  function handleSaved(saved) {
    const wasEditing = Boolean(editing);
    if (wasEditing) {
      setItems((current) => current.map((item) => (item.id === saved.id ? saved : item)));
    }
    setFormOpen(false);
    setEditing(null);
    setSuccess(wasEditing ? 'Evidence changes saved.' : 'Evidence added and saved.');
    refresh();
  }

  async function confirmDelete() {
    if (!deleteCandidate) return;
    const evidenceToDelete = deleteCandidate;
    setDeleting(true);
    setActionError('');
    setSuccess('');
    try {
      await api.deleteEvidence(investigationId, evidenceToDelete.id);
      if (editing?.id === evidenceToDelete.id) {
        setEditing(null);
        setFormOpen(false);
      }
      setItems((current) => current.filter((item) => item.id !== evidenceToDelete.id));
      setDeleteCandidate(null);
      setSuccess('Evidence deleted.');
      refresh();
    } catch (requestError) {
      setActionError(requestError.message);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <section className="evidence-section" aria-labelledby="evidence-section-title">
      <div className="section-heading evidence-heading">
        <div>
          <h3 id="evidence-section-title">Evidence and sources</h3>
          <p className="hint">Record source material and assessments manually. Adding evidence never marks it verified automatically.</p>
        </div>
        <button type="button" className="button button-primary" onClick={openAdd}>
          <Plus size={17} aria-hidden="true" />Add evidence
        </button>
      </div>

      <div className="evidence-controls" aria-label="Evidence filters">
        <div className="field evidence-search-field">
          <label htmlFor="evidence-search">Search title or publisher</label>
          <div className="input-with-icon">
            <Search size={16} aria-hidden="true" />
            <input id="evidence-search" type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search saved evidence" />
          </div>
        </div>
        <div className="field">
          <label htmlFor="evidence-classification-filter">Classification</label>
          <select id="evidence-classification-filter" value={classification} onChange={(event) => setClassification(event.target.value)}>
            <option value="">All classifications</option>
            {EVIDENCE_CLASSIFICATIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
          </select>
        </div>
        <div className="field">
          <label htmlFor="evidence-verification-filter">Verification</label>
          <select id="evidence-verification-filter" value={verificationStatus} onChange={(event) => setVerificationStatus(event.target.value)}>
            <option value="">All verification statuses</option>
            {EVIDENCE_VERIFICATION_STATUSES.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
          </select>
        </div>
        <div className="field">
          <label htmlFor="evidence-sort">Sort</label>
          <select id="evidence-sort" value={sort} onChange={(event) => setSort(event.target.value)}>
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
          </select>
        </div>
      </div>

      {actionError && <p className="error" role="alert">{actionError}</p>}
      {success && <p className="success-message" role="status">{success}</p>}

      {formOpen && (
        <EvidenceForm
          key={editing?.id || 'new-evidence'}
          investigationId={investigationId}
          evidence={editing}
          onSaved={handleSaved}
          onCancel={() => {
            setFormOpen(false);
            setEditing(null);
          }}
        />
      )}

      {loading ? (
        <p className="hint" role="status">Loading evidence…</p>
      ) : listError ? (
        <div className="history-error">
          <p className="error" role="alert">{listError}</p>
          <button type="button" className="button button-secondary" onClick={refresh}>Try again</button>
        </div>
      ) : items.length === 0 ? (
        <UnavailableState title={hasFilters ? 'No matching evidence' : 'No evidence recorded'}>
          {hasFilters ? 'Try a different search, classification, or verification filter.' : 'Add a source manually to begin building this investigation’s evidence record.'}
        </UnavailableState>
      ) : (
        <ul className="evidence-list">
          {items.map((item) => (
            <li className="evidence-card" key={item.id}>
              <div className="evidence-card-header">
                <div>
                  <h4>{item.title}</h4>
                  <p className="hint">{item.publisher || 'Publisher not supplied'}</p>
                </div>
                <div className="card-badges evidence-badges">
                  <span className="badge">{evidenceClassificationLabel(item.classification)}</span>
                  <span className="badge badge-neutral">{evidenceVerificationStatusLabel(item.verification_status)}</span>
                </div>
              </div>
              <div className="evidence-meta">
                <span>Published: {formatPublicationDate(item.publication_date)}</span>
                <span>Added: {formatDateTime(item.created_at)}</span>
                <span>Updated: {formatDateTime(item.updated_at)}</span>
                <span>Origin: {evidenceOriginLabel(item.origin)}</span>
              </div>
              <a className="evidence-source-link" href={item.source_url} target="_blank" rel="noopener noreferrer">
                Open original source <ExternalLink size={15} aria-hidden="true" />
              </a>
              {item.excerpt && <blockquote className="evidence-excerpt">{item.excerpt}</blockquote>}
              {item.summary && <p className="evidence-detail"><strong>Summary:</strong> {item.summary}</p>}
              {item.reliability_assessment && <p className="evidence-detail"><strong>Reliability assessment:</strong> {item.reliability_assessment}</p>}
              {item.private_notes && (
                <div className="evidence-private-note">
                  <Lock size={15} aria-hidden="true" />
                  <p><strong>Private notes:</strong> {item.private_notes}</p>
                </div>
              )}
              <div className="evidence-card-actions">
                <button type="button" className="button button-secondary" onClick={() => openEdit(item)}>
                  <Pencil size={15} aria-hidden="true" />Edit
                </button>
                <button type="button" className="button button-ghost evidence-delete-button" onClick={() => {
                  setDeleteCandidate(item);
                  setActionError('');
                  setSuccess('');
                }}>
                  <Trash2 size={15} aria-hidden="true" />Delete
                </button>
              </div>
              {deleteCandidate?.id === item.id && (
                <div className="delete-confirmation evidence-delete-confirmation" role="group" aria-label="Confirm evidence deletion">
                  <p><strong>Delete this evidence?</strong> This cannot be undone.</p>
                  <div className="management-actions">
                    <button type="button" className="button button-secondary" onClick={() => setDeleteCandidate(null)} disabled={deleting}>Cancel</button>
                    <button type="button" className="button button-danger" onClick={confirmDelete} disabled={deleting}>
                      <Trash2 size={16} aria-hidden="true" />{deleting ? 'Deleting…' : 'Delete evidence'}
                    </button>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
