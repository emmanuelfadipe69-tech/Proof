import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FileText, Image, Link2, Plus, Send } from 'lucide-react';
import { api } from '../api';
import { submitIntake } from '../services/intakeService';
import InvestigationDetail from './InvestigationDetail';
import UnavailableState from './UnavailableState';

const welcomeMessage = {
  id: 'intake-guidance',
  role: 'proof',
  text: 'Start with a claim, a URL, or a description of a report. Your submission will be saved as a private investigation. Research has not started yet.',
};

const attachmentOptions = [
  { label: 'PDF or document', icon: FileText },
  { label: 'Image or screenshot', icon: Image },
  { label: 'Text file', icon: FileText },
  { label: 'URL', icon: Link2 },
];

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
  const [detailLoading, setDetailLoading] = useState(false);
  const [attachmentOpen, setAttachmentOpen] = useState(false);
  const [health, setHealth] = useState('checking');
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedId = searchParams.get('investigation');

  useEffect(() => {
    let active = true;
    setHistoryLoading(true);
    api.listInvestigations()
      .then((items) => {
        if (active) setInvestigations(items);
      })
      .catch((requestError) => {
        if (active) setHistoryError(requestError.message);
      })
      .finally(() => {
        if (active) setHistoryLoading(false);
      });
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
        setInvestigations((current) => {
          const exists = current.some((item) => item.id === investigation.id);
          return exists
            ? current.map((item) => (item.id === investigation.id ? investigation : item))
            : [investigation, ...current];
        });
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

  async function handleSubmit(event) {
    event.preventDefault();
    const message = input.trim();
    if (message.length < 10) {
      setError('Enter at least 10 characters so the claim can be saved.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const created = await submitIntake({ message, context });
      setMessages((current) => [
        ...current,
        { id: `user-${created.id}`, role: 'user', text: message },
        {
          id: `proof-${created.id}`,
          role: 'proof',
          text: `Investigation received. "${created.title}" is saved privately with status "received". The research pipeline is not connected yet, so no evidence or findings have been generated.`,
        },
      ]);
      setInvestigations((current) => [created, ...current.filter((item) => item.id !== created.id)]);
      setSelected(created);
      setInput('');
      setContext('');
      setSearchParams({ investigation: created.id });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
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
              >
                <Plus size={19} />
              </button>
              {attachmentOpen && (
                <div className="attachment-menu" role="menu">
                  <p className="attachment-menu-title">Attachments</p>
                  {attachmentOptions.map(({ label, icon: Icon }) => (
                    <button type="button" role="menuitem" key={label} disabled>
                      <Icon size={16} aria-hidden="true" />{label}<span>Unavailable</span>
                    </button>
                  ))}
                  <p className="hint">File uploads are not connected. You can paste a URL or report text into the message.</p>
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
          {historyLoading ? (
            <p className="hint" role="status">Loading your investigations…</p>
          ) : historyError ? (
            <p role="alert" className="error">{historyError}</p>
          ) : investigations.length === 0 ? (
            <UnavailableState title="No investigations yet">Your first confirmed submission will appear here.</UnavailableState>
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
                    <span>{item.status} · {item.visibility}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </aside>
      </div>

      {detailLoading && <p className="hint" role="status">Loading investigation…</p>}
      {selected && <InvestigationDetail investigation={selected} />}
      {!selected && !detailLoading && !historyLoading && (
        <UnavailableState title="No investigation selected">Choose a saved investigation or submit a new claim above.</UnavailableState>
      )}
    </main>
  );
}
