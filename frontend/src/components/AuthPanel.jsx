import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { api } from '../api';
import { getGoogleAuthStatus } from '../services/googleAuth';

export default function AuthPanel({ onAuthenticated, gate = false }) {
  const location = useLocation();
  const [mode, setMode] = useState(location.state?.mode === 'register' ? 'register' : 'login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const googleStatus = getGoogleAuthStatus();
  const isRegister = mode === 'register';

  useEffect(() => {
    if (location.state?.mode === 'login' || location.state?.mode === 'register') {
      setMode(location.state.mode);
      setError('');
    }
  }, [location.state?.mode]);

  function changeMode(nextMode) {
    setMode(nextMode);
    setError('');
  }

  async function submit(event) {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      const action = isRegister ? api.register : api.login;
      const currentUser = await action({ email, password });
      onAuthenticated(currentUser);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className={`page auth-page route-content ${gate ? 'auth-gate' : ''}`}>
      <header className="auth-header">
        {gate ? (
          <>
            <p className="eyebrow">Implore · private investigation workspace</p>
            <h1>What's worth investigating?</h1>
            <p className="hero-supporting">Bring a claim, an assertion, a report or something you've encountered. Let's examine what actually supports it.</p>
            <p className="hint">Sign in or create an account to save a private investigation.</p>
          </>
        ) : (
          <>
            <p className="eyebrow">Proof account</p>
            <h1>Your private research account.</h1>
            <p className="hero-supporting">Sign in to access your investigations and account controls.</p>
          </>
        )}
      </header>

      <section className="panel auth-panel" aria-labelledby="auth-title">
        <div className="auth-panel-heading">
          <h2 id="auth-title">{isRegister ? 'Create an account' : 'Sign in'}</h2>
          <p className="hint">Email and password authentication</p>
        </div>
        <div className="mode-switch" aria-label="Authentication mode">
          <button type="button" onClick={() => changeMode('login')} aria-pressed={!isRegister}>Sign in</button>
          <button type="button" onClick={() => changeMode('register')} aria-pressed={isRegister}>Create account</button>
        </div>
        <form onSubmit={submit} className="stack auth-form">
          <div className="field">
            <label htmlFor="auth-email">Email</label>
            <input id="auth-email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="auth-password">Password</label>
            <input
              id="auth-password"
              type="password"
              autoComplete={isRegister ? 'new-password' : 'current-password'}
              required
              minLength={isRegister ? 12 : 1}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
            {isRegister && <p className="hint">Use at least 12 characters.</p>}
          </div>
          {error && <p role="alert" className="error">{error}</p>}
          <button type="submit" className="button button-primary auth-submit" disabled={busy}>
            {busy ? 'Continuing…' : 'Continue with email'}
            {!busy && <ArrowRight size={17} aria-hidden="true" />}
          </button>
        </form>
        <div className="separator" aria-hidden="true"><span>OR</span></div>
        <button
          type="button"
          className="button button-secondary google-button"
          disabled
          aria-describedby="google-auth-status"
          title={googleStatus.message}
        >
          Continue with Google
        </button>
        <p id="google-auth-status" className="hint google-status">{googleStatus.message}</p>
        <p className="hint recovery-note">Password recovery is not available yet. Contact the site operator if you cannot access your account.</p>
      </section>
    </main>
  );
}
