import { useCallback, useEffect, useState } from 'react';
import { Play, RefreshCw } from 'lucide-react';
import { api } from '../api';


const PROVIDER_LABELS = {
  claude: 'Claude',
  firecrawl: 'Firecrawl',
  gemini: 'Gemini',
};

const STATUS_LABELS = {
  not_configured: 'Not configured',
  missing_credentials: 'Missing credentials',
  disabled: 'Disabled',
  not_eligible: 'Eligibility restricted',
  ready: 'Configured',
  connected: 'Connected',
  authentication_failed: 'Authentication failed',
  quota_exceeded: 'Quota exceeded',
  rate_limited: 'Rate limited',
  unavailable: 'Unavailable',
  invalid_response: 'Invalid response',
};

function formatCheckedAt(value) {
  if (!value) return '';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleString();
}

export default function ProviderStatusPanel() {
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [testing, setTesting] = useState(null);
  const [testErrors, setTestErrors] = useState({});
  const [lastResult, setLastResult] = useState(null);

  const loadStatus = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const items = await api.listProviderStatus();
      setProviders(items);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStatus();
  }, [loadStatus]);

  async function runTest(providerName) {
    setTesting(providerName);
    setTestErrors((current) => ({ ...current, [providerName]: '' }));
    setLastResult(null);
    try {
      const result = await api.testProvider(providerName);
      setLastResult(result);
      setProviders((current) => current.map((item) => (
        item.provider === providerName
          ? {
              ...item,
              status: result.status,
              message: result.message,
              last_checked_at: result.checked_at,
              last_error: null,
            }
          : item
      )));
    } catch (requestError) {
      setTestErrors((current) => ({ ...current, [providerName]: requestError.message }));
      await loadStatus();
    } finally {
      setTesting(null);
    }
  }

  return (
    <section className="panel account-providers" id="providers" aria-labelledby="providers-title">
      <div className="section-heading provider-heading">
        <div>
          <p className="eyebrow">System settings</p>
          <h2 id="providers-title">AI provider environment</h2>
        </div>
        <button
          type="button"
          className="button button-secondary provider-refresh"
          onClick={loadStatus}
          disabled={loading || testing !== null}
        >
          <RefreshCw size={16} className={loading ? 'provider-spin' : ''} aria-hidden="true" />
          Refresh status
        </button>
      </div>
      <p className="hint provider-intro">
        Provider credentials stay on the backend. A saved key is not treated as a successful connection.
      </p>
      {error && <p className="error provider-error" role="alert">{error}</p>}
      {loading ? (
        <p className="hint" role="status">Loading provider status…</p>
      ) : (
        <div className="provider-list">
          {providers.map((provider) => {
            const statusLabel = STATUS_LABELS[provider.status] || provider.status;
            const checkedAt = formatCheckedAt(provider.last_checked_at);
            return (
              <article className="provider-card" key={provider.provider}>
                <div className="provider-card-header">
                  <div>
                    <h3>{PROVIDER_LABELS[provider.provider] || provider.provider}</h3>
                    <p className="hint provider-model">{provider.model || 'Backend-managed model'}</p>
                  </div>
                  <span className={`badge provider-status provider-status-${provider.status}`}>
                    {statusLabel}
                  </span>
                </div>
                <p className="provider-message">{provider.message}</p>
                {checkedAt && <p className="hint provider-checked">Last checked: {checkedAt}</p>}
                {provider.last_error?.message && (
                  <p className="error provider-error">{provider.last_error.message}</p>
                )}
                {testErrors[provider.provider] && (
                  <p className="error provider-error" role="alert">{testErrors[provider.provider]}</p>
                )}
                {lastResult?.provider === provider.provider && (
                  <p className="provider-success" role="status">
                    Connectivity test succeeded. This confirms access, not the truth of any source.
                  </p>
                )}
                {provider.can_test ? (
                  <button
                    type="button"
                    className="button button-secondary provider-test"
                    onClick={() => runTest(provider.provider)}
                    disabled={testing !== null}
                  >
                    <Play size={16} aria-hidden="true" />
                    {testing === provider.provider ? 'Testing connection…' : 'Run connectivity test'}
                  </button>
                ) : (
                  <p className="hint provider-admin-hint">
                    Connectivity tests require an authorised administrator and a ready provider.
                  </p>
                )}
              </article>
            );
          })}
        </div>
      )}
      <p className="hint provider-footnote">
        Gemini remains disabled unless both enablement and eligibility confirmation are set by the backend operator.
      </p>
    </section>
  );
}
