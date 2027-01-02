import { useEffect, useState } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { api } from './api';
import AccountPage from './components/AccountPage';
import AtmosphereBackground from './components/AtmosphereBackground';
import AuthPanel from './components/AuthPanel';
import ExplorePage from './components/ExplorePage';
import ShowcaseReportPage from './components/ShowcaseReportPage';
import ImplorePublic from './components/ImplorePublic';
import InvestigationWorkspace from './components/InvestigationWorkspace';
import Navigation from './components/Navigation';

function PageLoading() {
  return <main className="page route-content" role="status">Checking your account…</main>;
}

export default function App() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);
  const [error, setError] = useState('');
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    let mounted = true;
    api.me()
      .then((currentUser) => {
        if (mounted) setUser(currentUser);
      })
      .catch((requestError) => {
        if (!mounted) return;
        setUser(null);
        if (requestError.status !== 401) setError(requestError.message);
      })
      .finally(() => {
        if (mounted) setChecking(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  function handleAuthenticated(currentUser) {
    setUser(currentUser);
    setError('');
    const destination = location.state?.from;
    const fallback = location.pathname === '/implore' ? '/implore' : '/account';
    const safeDestination = typeof destination === 'string' && destination.startsWith('/') && !destination.startsWith('//')
      ? destination
      : fallback;
    navigate(safeDestination, { replace: true });
  }

  async function handleLogout() {
    setError('');
    try {
      await api.logout();
      setUser(null);
      navigate('/explore', { replace: true });
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  return (
    <div className="app-shell">
      <AtmosphereBackground />
      <Navigation user={user} onLogout={handleLogout} />
      {error && <div className="page global-error" role="alert">{error}</div>}
      <Routes>
        <Route path="/" element={<Navigate to="/explore" replace />} />
        <Route path="/explore" element={<ExplorePage />} />
        <Route path="/explore/:slug" element={<ShowcaseReportPage />} />
        <Route
          path="/implore"
          element={checking ? <PageLoading /> : user ? <InvestigationWorkspace user={user} /> : <ImplorePublic onAuthenticated={handleAuthenticated} />}
        />
        <Route
          path="/account"
          element={checking ? <PageLoading /> : user ? <AccountPage user={user} onLogout={handleLogout} /> : <AuthPanel onAuthenticated={handleAuthenticated} />}
        />
        <Route path="*" element={<Navigate to="/explore" replace />} />
      </Routes>
    </div>
  );
}
