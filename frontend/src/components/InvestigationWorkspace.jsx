import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { File, Plus, Search, Send, Upload, X } from 'lucide-react';
import { api } from '../api';
import { submitIntake } from '../services/intakeService';
import { INVESTIGATION_STATUSES, investigationStatusLabel } from '../utils/investigations';
import InvestigationDetail from './InvestigationDetail';
import UnavailableState from './UnavailableState';


const welcomeMessage = {
  id: 'intake-guidance',
  role: 'proof',
  text: 'Start with a claim, a URL, or a description of a report. Your submission will be saved as a private investigation. Research has not started yet.',
};

const MAX_ATTACHMENT_SIZE = 10 * 1024 * 1024;
const ACCEPTED_ATTACHMENT_EXTENSIONS = ['pdf', 'txt', 'docx', 'png', 'jpg', 'jpeg', 'webp'];

function supportedAttachment(file) {
  const extension = file.name.split('.').pop()?.toLowerCase();
  return ACCEPTED_ATTACHMENT_EXTENSIONS.includes(extension) && file.size <= MAX_ATTACHMENT_SIZE;
}

async function uploadFiles(investigationId, files, onProgress) {
  const failed = [];
  let firstError = '';
  for (const [index, file] of files.entries()) {
    try {
      await api.uploadAttachment(investigationId, file, undefined, (percent) => {
        onProgress?.(index, percent);
      });
    } catch (requestError) {
      failed.push(file);
      if (!firstError) firstError = requestError.message;
    }
  }
  return { failed, firstError };
}

export default function InvestigationWorkspace({ user }) {
  const [messages, setMessages] = useState([welcomeMessage]);
  const [input, setInput] = useState('');
  const [context, setContext] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [investigations, setInvestigations] = useState([]);
  const [selected, setSelected] = useState(null);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [historyError, setHistoryError] = useState('');
  const [historySearch, setHistorySearch] = useState('');
  const [historyStatus, setHistoryStatus] = useState('');
  const [historySort, setHistorySort] = useState('newest');
  const [historyReload, setHistoryReload] = useState(0);
  const [detailLoading, setDetailLoading] = useState(false);
  const [attachmentOpen, setAttachmentOpen] = useState(false);
  const [pendingFiles, setPendingFiles] = useState([]);
  const [pendingInvestmentId, setPendingInvestmentId] = useState(null);
  const [attachmentStatus, setAttachmentStatus] = useState('');
  const fileInputRef = useRef(null);
  const [health, setHealth] = useState('checking');
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedId = searchParams.get('investigation');
  const hasHistoryFilters = Boolean(historySearch.trim() || historyStatus);

  useEffect(() => {
    let active = true;
    const timeout = window.setTimeout(() => {
      setHistoryLoading(true);
      setHistoryError('');
      api.listInvestigations({
        search: historySearch,
        status: historyStatus,
        sort: historySort,
      })
        .then((items) => {
          if (active) setInvestigations(items);
        })
        .catch((requestError) => {
          if (active) setHistoryError(requestError.message);
        })
        .finally(() => {
          if (active) setHistoryLoading(false);
        });
    }, historySearch ? 250 : 0);
    return () => {
      active = false;
      window.clearTimeout(timeout);
    };
  }, [user.id, historySearch, historyStatus, historySort, historyReload]);

  useEffect(() => {
    let active = true;
    api.health()
      .then(() => {
        if (active) setHealth('connected');
      })
      .catch(() => {
        if (active) setHealth('unavailable');
      });
    return () => {
      active = false;
    };
  }, [user.id]);

  useEffect(() => {
    if (!requestedId) {
      setSelected(null);
      return undefined;
    }
    let active = true;
    setDetailLoading(true);
    setError('');
    api.getInvestigation(requestedId)
      .then((investigation) => {
        if (!active) return;
        setSelected(investigation);
        setInvestigations((current) => current.map((item) => (
          item.id === investigation.id ? investigation : item
        )));
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      })
      .finally(() => {
        if (active) setDetailLoading(false);
      });
    return () => {
      active = false;
    };
  }, [requestedId]);

  function refreshHistory() {
    setHistoryReload((current) => current + 1);
  }

  function handleInvestigationUpdated(updated) {
    setSelected(updated);
    setInvestigations((current) => current.map((item) => (item.id === updated.id ? updated : item)));
    refreshHistory();
  }

  function handleInvestigationDeleted(id) {
    setSelected(null);
    setInvestigations((current) => current.filter((item) => item.id !== id));
    setSearchParams({});
    refreshHistory();
  }

  function choosePendingFiles(event) {
    const files = Array.from(event.target.files || []);
    event.target.value = '';
    if (!files.length) return;
    const validFiles = files.filter(supportedAttachment);
    const invalidFiles = files.filter((file) => !supportedAttachment(file));
    if (validFiles.length) {
      setPendingFiles((current) => [...current, ...validFiles]);
      setPendingInvestmentId(null);
      setAttachmentStatus('');
      setAttachmentOpen(false);
    }
    if (invalidFiles.length) {
      setError(`Could not add ${invalidFiles.map((file) => file.name).join(', ')}. Use PDF, TXT, DOCX, PNG, JPG, JPEG, or WEBP files no larger than 10 MB.`);
    } else {
      setError('');
    }
  }

  async function retryPendingAttachments() {
    if (!selected || pendingInvestmentId !== selected.id || busy || !pendingFiles.length) return;
    setBusy(true);
    setError('');
    setAttachmentStatus(`Uploading ${pendingFiles.length} pending attachment${pendingFiles.length === 1 ? '' : 's'}…`);
    const result = await uploadFiles(selected.id, pendingFiles, (index, percent) => {
      setAttachmentStatus(`Uploading ${pendingFiles[index].name}: ${percent}% transferred…`);
    });
    setPendingFiles(result.failed);
    if (result.failed.length) {
      setPendingInvestmentId(selected.id);
      setError(`Investigation saved, but ${result.failed.length} attachment${result.failed.length === 1 ? '' : 's'} could not be uploaded. ${result.firstError}`);
      setAttachmentStatus('');
    } else {
      setPendingInvestmentId(null);
      setAttachmentStatus('All pending attachments uploaded and saved privately.');
    }
    setBusy(false);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (busy) return;
    const message = input.trim();
    if (message.length < 10) {
      setError('Enter at least 10 characters so the claim can be saved.');
      return;
    }
    setBusy(true);
    setError('');
    setAttachmentStatus('');
    let created;
    try {
      created = await submitIntake({ message, context });
    } catch (requestError) {
      setError(requestError.message);
      setBusy(false);
      return;
    }

    setMessages((current) => [
      ...current,
      { id: `user-${created.id}`, role: 'user', text: message },
      {
        id: `proof-${created.id}`,
        role: 'proof',
        text: `Investigation received. "${created.title}" is saved privately with status "received". The research pipeline is not connected yet, so no evidence or findings have been generated.`,
      },
    ]);
    setSelected(created);
    setInput('');
    setContext('');
    setSearchParams({ investigation: created.id });
    refreshHistory();

    if (pendingFiles.length) {
      setPendingInvestmentId(created.id);
      setAttachmentStatus(`Uploading ${pendingFiles.length} attachment${pendingFiles.length === 1 ? '' : 's'}…`);
      const result = await uploadFiles(created.id, pendingFiles, (index, percent) => {
        setAttachmentStatus(`Uploading ${pendingFiles[index].name}: ${percent}% transferred…`);
      });
      setPendingFiles(result.failed);
      if (result.failed.length) {
        setError(`Investigation saved, but ${result.failed.length} attachment${result.failed.length === 1 ? '' : 's'} could not be uploaded. ${result.firstError} You can retry from the pending files below.`);
        setAttachmentStatus('');
      } else {
        setPendingInvestmentId(null);
        setAttachmentStatus('All pending attachments uploaded and saved privately.');
        setMessages((current) => [
          ...current,
          {
            id: `attachments-${created.id}`,
            role: 'proof',
            text: `${pendingFiles.length} attachment${pendingFiles.length === 1 ? ' is' : 's are'} saved privately with this investigation. Uploading a file does not start research or verify its contents.`,
          },
        ]);
      }
    } else {
      setPendingInvestmentId(null);
    }
    setBusy(false);
  }

  function selectInvestigation(id) {
    setAttachmentOpen(false);
    setSearchParams(id ? { investigation: id } : {});
  }

  return (
    <main className="page route-content workspace-page">
      <header className="workspace-header">
        <div>
          <p className="eyebrow">Implore</p>
          <h1>What's worth investigating?</h1>
          <p className="hero-supporting">Bring a claim, an assertion, a report or something you've encountered. Let's examine what actually supports it.</p>
        </div>
        <span className="badge">Private workspace</span>
      </header>

      <p className={`connection-status ${health}`} role="status">
        {health === 'connected' ? 'API and database connected' : health === 'unavailable' ? 'API or database unavailable' : 'Checking API and database…'}
      </p>

      <div className="workspace-layout">
        <section className="panel conversation-panel" aria-labelledby="intake-title">
          <div className="conversation-header">
            <h2 id="intake-title">Investigation intake</h2>
            <span className="hint">{user.email}</span>
          </div>
          <div className="message-list" aria-live="polite">
            {messages.map((message) => (
              <div className={`message-row ${message.role}`} key={message.id}>
                <span className="message-label">{message.role === 'user' ? 'You' : 'Proof'}</span>
                <div className="message-bubble">{message.text}</div>
              </div>
            ))}
          </div>
          {error && <p role="alert" className="error composer-error">{error}</p>}
          <form className="composer" onSubmit={handleSubmit}>
            <div className="attachment-control">
              <button
                type="button"
                className="icon-button"
                aria-label="Attachment options"
                aria-haspopup="menu"
                aria-expanded={attachmentOpen}
                onClick={() => setAttachmentOpen((current) => !current)}
                disabled={busy}
              >
                <Plus size={19} />
              </button>
              {attachmentOpen && (
                <div className="attachment-menu" role="menu">
                  <p className="attachment-menu-title">Attachments</p>
                  <button type="button" role="menuitem" onClick={() => fileInputRef.current?.click()} disabled={busy}>
                    <Upload size={16} aria-hidden="true" />Choose files<span>10 MB max</span>
                  </button>
                  <input
                    ref={fileInputRef}
                    className="sr-only"
                    type="file"
                    multiple
                    accept=".pdf,.txt,.docx,.png,.jpg,.jpeg,.webp"
                    onChange={choosePendingFiles}
                    disabled={busy}
                    tabIndex={-1}
                  />
                  <p className="hint">Files upload after a new investigation is saved. Existing files can be managed in the Attachments tab.</p>
                </div>
              )}
            </div>
            <div className="composer-input">
              <label className="sr-only" htmlFor="intake-message">Describe the claim or material to investigate</label>
              <textarea
                id="intake-message"
                rows={3}
                maxLength={20000}
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder="Describe what you want to investigate…"
              />
            </div>
            <button type="submit" className="icon-button send-button" aria-label="Send investigation" disabled={busy}>
              <Send size={18} />
            </button>
          </form>
          {attachmentStatus && <p className="hint attachment-status" role="status">{attachmentStatus}</p>}
          {pendingFiles.length > 0 && (
            <div className="pending-attachments">
              <p><strong>Pending files</strong></p>
              <ul>
                {pendingFiles.map((file, index) => (
                  <li key={`${file.name}-${file.size}-${index}`}>
                    <File size={15} aria-hidden="true" />
                    <span>{file.name}</span>
                    <button type="button" className="icon-button" aria-label={`Remove ${file.name}`} onClick={() => {
                      setPendingFiles((current) => current.filter((item, itemIndex) => itemIndex !== index));
                      setAttachmentStatus('');
                    }} disabled={busy}>
                      <X size={14} aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
              {selected && pendingInvestmentId === selected.id && (
                <button type="button" className="button button-secondary" onClick={retryPendingAttachments} disabled={busy}>
                  <Upload size={16} aria-hidden="true" />Retry pending uploads
                </button>
              )}
            </div>
          )}
          <details className="context-details">
            <summary>Add optional context</summary>
            <label htmlFor="intake-context">Context for this investigation</label>
            <textarea id="intake-context" rows={2} maxLength={5000} value={context} onChange={(event) => setContext(event.target.value)} />
          </details>
          <p className="hint composer-hint">Submitting saves a private record with status “received”. It does not start research. Automated clarification is not connected yet; you can include the company, original source, and relevant dates in your message.</p>
        </section>

        <aside className="panel workspace-history" aria-labelledby="history-title">
          <div className="section-heading">
            <h2 id="history-title">Your investigations</h2>
            {!historyLoading && <span className="badge">{investigations.length}</span>}
          </div>
          <div className="history-controls">
            <div className="field">
              <label htmlFor="history-search">Search title or claim</label>
              <div className="input-with-icon">
                <Search size={16} aria-hidden="true" />
                <input
                  id="history-search"
                  type="search"
                  value={historySearch}
                  onChange={(event) => setHistorySearch(event.target.value)}
                  placeholder="Search saved investigations"
                />
              </div>
            </div>
            <div className="history-filter-row">
              <div className="field">
                <label htmlFor="history-status">Status</label>
                <select id="history-status" value={historyStatus} onChange={(event) => setHistoryStatus(event.target.value)}>
                  <option value="">All statuses</option>
                  {INVESTIGATION_STATUSES.map((option) => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="history-sort">Sort</label>
                <select id="history-sort" value={historySort} onChange={(event) => setHistorySort(event.target.value)}>
                  <option value="newest">Newest first</option>
                  <option value="oldest">Oldest first</option>
                </select>
              </div>
            </div>
          </div>
          {historyLoading ? (
            <p className="hint" role="status">Loading your investigations…</p>
          ) : historyError ? (
            <div className="history-error">
              <p role="alert" className="error">{historyError}</p>
              <button type="button" className="button button-secondary" onClick={refreshHistory}>Try again</button>
            </div>
          ) : investigations.length === 0 ? (
            <UnavailableState title={hasHistoryFilters ? 'No matching investigations' : 'No investigations yet'}>
              {hasHistoryFilters ? 'Try a different search or status filter.' : 'Your first confirmed submission will appear here.'}
            </UnavailableState>
          ) : (
            <ul className="investigation-list">
              {investigations.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    className={selected?.id === item.id ? 'selected' : ''}
                    aria-pressed={selected?.id === item.id}
                    onClick={() => selectInvestigation(item.id)}
                  >
                    <strong>{item.title}</strong>
                    <span>{investigationStatusLabel(item.status)} · {item.visibility}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </aside>
      </div>

      {detailLoading && <p className="hint" role="status">Loading investigation…</p>}
      {selected && (
        <InvestigationDetail
          key={selected.id}
          investigation={selected}
          onUpdated={handleInvestigationUpdated}
          onDeleted={handleInvestigationDeleted}
        />
      )}
      {!selected && !detailLoading && !historyLoading && (
        <UnavailableState title="No investigation selected">Choose a saved investigation or submit a new claim above.</UnavailableState>
      )}
    </main>
  );
}
