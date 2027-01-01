import { useState } from 'react';
import { CalendarDays, Clock3, Hash } from 'lucide-react';
import UnavailableState from './UnavailableState';
import InvestigationManager from './InvestigationManager';
import InvestigationNotes from './InvestigationNotes';
import { formatDateTime } from '../utils/format';
import { investigationStatusLabel } from '../utils/investigations';

const tabs = [
  { id: 'overview', label: 'Overview' },
  { id: 'evidence', label: 'Evidence and sources' },
  { id: 'analysis', label: 'Calculations and gaps' },
  { id: 'manage', label: 'Manage' },
  { id: 'notes', label: 'Private notes' },
  { id: 'history', label: 'Update history' },
];

export default function InvestigationDetail({ investigation, onUpdated, onDeleted }) {
  const [activeTab, setActiveTab] = useState('overview');
  const submission = investigation.submission;
  const isReceived = investigation.status === 'received';

  return (
    <article className="panel investigation-detail" aria-labelledby="investigation-detail-title">
      <header className="detail-header">
        <div>
          <p className="eyebrow">Investigation record</p>
          <h2 id="investigation-detail-title">{investigation.title}</h2>
        </div>
        <div className="card-badges">
          <span className="badge">{investigationStatusLabel(investigation.status)}</span>
          <span className="badge badge-neutral">{investigation.visibility}</span>
        </div>
      </header>
      <div className="detail-meta">
        <span><CalendarDays size={15} aria-hidden="true" />Created {formatDateTime(investigation.created_at)}</span>
        <span><Clock3 size={15} aria-hidden="true" />Updated {formatDateTime(investigation.updated_at)}</span>
        {investigation.viewCount !== undefined && <span>Views: {investigation.viewCount}</span>}
      </div>

      <div className="detail-tabs" role="tablist" aria-label="Investigation details">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            id={`tab-${tab.id}`}
            aria-selected={activeTab === tab.id}
            aria-controls={`panel-${tab.id}`}
            className={activeTab === tab.id ? 'detail-tab active' : 'detail-tab'}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div
        className="detail-tab-panel"
        role="tabpanel"
        id={`panel-${activeTab}`}
        aria-labelledby={`tab-${activeTab}`}
        tabIndex={0}
      >
        {activeTab === 'overview' && (
          <div className="detail-sections">
            <section className="detail-section">
              <h3>Original claim</h3>
              <p className="claim-text">{submission.original_text}</p>
            </section>
            {submission.context && (
              <section className="detail-section">
                <h3>Submitted context</h3>
                <p>{submission.context}</p>
              </section>
            )}
            {investigation.summary && (
              <section className="detail-section">
                <h3>Investigation summary</h3>
                <p>{investigation.summary}</p>
              </section>
            )}
            {(investigation.submitter || investigation.disclosure) && (
              <section className="detail-section">
                <h3>Submitter and disclosure</h3>
                {investigation.submitter && <p>{investigation.submitter}</p>}
                {investigation.disclosure && <p className="hint">{investigation.disclosure}</p>}
              </section>
            )}
            <section className="detail-section">
              <h3>Investigation status</h3>
              <p>{isReceived ? 'Received and awaiting processing. No research has started.' : `Current saved status: ${investigationStatusLabel(investigation.status)}. Status changes are manual and do not confirm that research occurred.`}</p>
            </section>
            <section className="detail-section">
              <h3>Submission integrity</h3>
              <p className="hint">SHA-256 content hash supplied by the backend:</p>
              <code className="content-hash"><Hash size={15} aria-hidden="true" />{submission.content_hash}</code>
            </section>
          </div>
        )}

        {activeTab === 'evidence' && (
          <div className="detail-sections">
            <UnavailableState title="No supporting evidence retrieved">The research pipeline is not connected yet, so no supporting evidence has been collected.</UnavailableState>
            <UnavailableState title="No contradictory evidence retrieved">No counter-evidence search has run for this investigation.</UnavailableState>
            <UnavailableState title="No sources or citations">Source retrieval and citation generation are not implemented yet.</UnavailableState>
          </div>
        )}

        {activeTab === 'analysis' && (
          <div className="detail-sections">
            <UnavailableState title="No independent calculations">The deterministic calculation engine has not been run for this record.</UnavailableState>
            <UnavailableState title="No unresolved questions produced">Research questions will be recorded after the investigation pipeline is connected.</UnavailableState>
            <UnavailableState title="No methodology yet">No independent research methodology has been applied to this submission.</UnavailableState>
          </div>
        )}

        {activeTab === 'manage' && (
          <InvestigationManager
            investigation={investigation}
            onUpdated={onUpdated}
            onDeleted={onDeleted}
          />
        )}

        {activeTab === 'notes' && (
          <InvestigationNotes investigationId={investigation.id} />
        )}

        {activeTab === 'history' && (
          <div className="detail-sections">
            <section className="detail-section">
              <h3>Recorded timestamps</h3>
              <dl className="metadata-list">
                <div><dt>Created</dt><dd>{formatDateTime(investigation.created_at)}</dd></div>
                <div><dt>Last updated</dt><dd>{formatDateTime(investigation.updated_at)}</dd></div>
              </dl>
            </section>
            <UnavailableState title="No material update history">No research versions or material updates have been recorded beyond the backend timestamps.</UnavailableState>
          </div>
        )}
      </div>
    </article>
  );
}
