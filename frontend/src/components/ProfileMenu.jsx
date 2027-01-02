import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  BarChart3,
  ChevronDown,
  CreditCard,
  History,
  LogIn,
  LogOut,
  Settings,
  Shield,
  UserPlus,
  UserRound,
} from 'lucide-react';

export default function ProfileMenu({ user, onLogout }) {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const containerRef = useRef(null);

  useEffect(() => setOpen(false), [location.pathname, location.hash]);

  useEffect(() => {
    if (!open) return undefined;
    function handlePointer(event) {
      if (!containerRef.current?.contains(event.target)) setOpen(false);
    }
    function handleKey(event) {
      if (event.key === 'Escape') setOpen(false);
    }
    document.addEventListener('mousedown', handlePointer);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handlePointer);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  const returnTo = `${location.pathname}${location.hash}`;

  return (
    <div className="profile-area" ref={containerRef}>
      <button
        type="button"
        className="icon-button profile-trigger"
        aria-label={user ? 'Open account menu' : 'Open sign-in menu'}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls="profile-menu"
        onClick={() => setOpen((current) => !current)}
      >
        <UserRound size={19} />
        <ChevronDown size={13} className="profile-chevron" />
      </button>
      {open && (
        <div className="dropdown profile-dropdown" id="profile-menu" role="menu">
          {user ? (
            <>
              <div className="dropdown-user">
                <strong>Your account</strong>
                <span>{user.email}</span>
              </div>
              <Link to="/account" role="menuitem"><UserRound size={16} />Profile</Link>
              <Link to="/account#subscription" role="menuitem"><CreditCard size={16} />Subscription</Link>
              <Link to="/account#billing" role="menuitem"><CreditCard size={16} />Payment and billing</Link>
              <Link to="/account#usage" role="menuitem"><BarChart3 size={16} />Usage and research credits</Link>
              <Link to="/account#history" role="menuitem"><History size={16} />Investigation history</Link>
              <Link to="/account#settings" role="menuitem"><Settings size={16} />Settings</Link>
              <Link to="/account#providers" role="menuitem"><Settings size={16} />AI providers</Link>
              <Link to="/account#privacy" role="menuitem"><Shield size={16} />Privacy</Link>
              <div className="dropdown-divider" />
              <button type="button" role="menuitem" onClick={onLogout}><LogOut size={16} />Sign out</button>
            </>
          ) : (
            <>
              <Link to="/account" state={{ from: returnTo, mode: 'login' }} role="menuitem"><LogIn size={16} />Sign in</Link>
              <Link to="/account" state={{ from: returnTo, mode: 'register' }} role="menuitem"><UserPlus size={16} />Create account</Link>
            </>
          )}
        </div>
      )}
    </div>
  );
}
