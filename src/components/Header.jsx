import { NavLink } from 'react-router-dom';
import { AUTH_ENABLED } from '../auth/config';
import { useAuth } from '../auth/AuthContext';
import { signOut } from 'firebase/auth';
import { auth } from '../auth/config';

export default function Header() {
  const { user } = useAuth();

  return (
    <header className="site-header">
      <div className="header-inner">
        <div className="header-brand">
          <span className="header-icon">~</span>
          <span className="header-title">Lake Powell Water Tracker</span>
        </div>
        <nav className="header-nav">
          <NavLink to="/" end className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
            Dashboard
          </NavLink>
          <NavLink to="/charts" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
            Charts
          </NavLink>
          {AUTH_ENABLED && !user && (
            <NavLink to="/login" className="nav-link nav-link-cta">Sign In</NavLink>
          )}
          {AUTH_ENABLED && user && (
            <button className="nav-link btn-link" onClick={() => signOut(auth)}>
              Sign Out
            </button>
          )}
        </nav>
      </div>
    </header>
  );
}
