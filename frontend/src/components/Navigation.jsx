import { Link, NavLink } from 'react-router-dom';
import { ScanSearch } from 'lucide-react';
import ProfileMenu from './ProfileMenu';

function navClass({ isActive }) {
  return isActive ? 'nav-link active' : 'nav-link';
}

export default function Navigation({ user, onLogout }) {
  return (
    <header className="site-header">
      <nav className="primary-nav" aria-label="Primary navigation">
        <Link to="/explore" className="brand-link">
          <span className="brand-mark"><ScanSearch size={20} /></span>
          <span>Proof</span>
        </Link>
        <div className="nav-links">
          <NavLink to="/explore" className={navClass}>Explore</NavLink>
          <NavLink to="/implore" className={navClass}>Implore</NavLink>
        </div>
      </nav>
      <ProfileMenu user={user} onLogout={onLogout} />
    </header>
  );
}
