import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import { api } from '../api';
import InvestigationCard from './InvestigationCard';
import ProviderStatusPanel from './ProviderStatusPanel';
import UnavailableState from './UnavailableState';

export default function AccountPage({ user, onLogout }) {
  const [investigations, setInvestigations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    api.listInvestigations()
      .then((items) => {
        if (active) setInvestigations(items);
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
  }, [user.id]);

  return (
    <main className="page route-content account-page">
      <header className="workspace-header">
        <div>
          <p className="eyebrow">Account</p>
          <h1>Your Proof account</h1>
          <p className="hero-supporting">Profile, private investigations, and account controls.</p>
        </div>
        <button type="button" className="button button-secondary" onClick={onLogout}>
          <LogOut size={16} aria-hidden="true" />Sign out
        </button>
      </header>

      <div className="account-grid">
        <section className="panel account-section" id="profile" aria-labelledby="profile-title">
          <h2 id="profile-title">Profile</h2>
          <dl className="metadata-list">
            <div><dt>Email</dt><dd>{user.email}</dd></div>
            <div><dt>Authentication method</dt><dd>Email and password</dd></div>
          </dl>
          <Link className="button button-primary" to="/implore">Open Implore</Link>
        </section>

        <section className="panel account-section" id="subscription" aria-labelledby="subscription-title">
          <h2 id="subscription-title">Subscription</h2>
          <UnavailableState title="Subscription plans are not available">Subscription management has not been implemented, so no plan or price is shown.</UnavailableState>
        </section>

        <section className="panel account-section" id="billing" aria-labelledby="billing-title">
          <h2 id="billing-title">Payment and billing</h2>
          <UnavailableState title="No billing information">Payment and billing have not been implemented; no transactions are shown.</UnavailableState>
        </section>

        <section className="panel account-section" id="usage" aria-labelledby="usage-title">
          <h2 id="usage-title">Usage and research credits</h2>
          <UnavailableState title="Usage metering is not available">Research usage and remaining credits have not been implemented, so no balance is shown.</UnavailableState>
        </section>

        <section className="panel account-section" id="settings" aria-labelledby="settings-title">
          <h2 id="settings-title">Account preferences</h2>
          <UnavailableState title="Preferences are not available yet">Account preference controls require backend support and are not connected.</UnavailableState>
        </section>

        <section className="panel account-section" id="privacy" aria-labelledby="privacy-title">
          <h2 id="privacy-title">Privacy</h2>
          <p className="hint">Your investigations are private by default. Public sharing is not enabled.</p>
          <UnavailableState title="Privacy controls are not connected">Public disclosure and document-sharing permissions require backend implementation.</UnavailableState>
        </section>
      </div>

      <ProviderStatusPanel />

      <section className="panel account-history" id="history" aria-labelledby="account-history-title">
        <div className="section-heading">
          <h2 id="account-history-title">Investigation history</h2>
          {!loading && <span className="badge">{investigations.length}</span>}
        </div>
        {loading ? (
          <p className="hint" role="status">Loading your investigations…</p>
        ) : error ? (
          <p role="alert" className="error">{error}</p>
        ) : investigations.length === 0 ? (
          <UnavailableState title="No investigations yet">Submissions you save in Implore will appear here.</UnavailableState>
        ) : (
          <div className="investigation-grid">
            {investigations.map((investigation) => (
              <InvestigationCard
                key={investigation.id}
                investigation={investigation}
                to={`/implore?investigation=${investigation.id}`}
                showVisibility
              />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
