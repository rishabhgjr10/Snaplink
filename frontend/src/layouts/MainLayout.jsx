import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Logo } from '../components/Logo';
import { Modal } from '../components/Modal';
import { Ic } from '../constants/icons';
import { useAuth } from '../context/AuthContext';

export const GITHUB_URL = 'https://github.com/rishabhgjr10/Snaplink';
const PORTFOLIO_URL = 'https://rishabhgjr.vercel.app/';
const sections = [['Features', 'features'], ['How it works', 'how-it-works'], ['Developers', 'developers']];

function SectionLinks({ onClick }) {
  return sections.map(([label, id]) => <a key={id} href={'/#' + id} onClick={onClick}>{label}</a>);
}

export function NavBar() {
  const { user, isAuthLoading, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  async function handleLogout() {
    await logout();
    navigate('/');
  }

  return (
    <header className="site-header">
      <nav className="site-nav container" aria-label="Main navigation">
        <Link to="/" aria-label="SnapLink home"><Logo size="sm" withBadge /></Link>
        <div className="site-nav-links"><SectionLinks /></div>
        <div className="site-nav-actions">
          <a className="bico" href={GITHUB_URL} target="_blank" rel="noreferrer" aria-label="SnapLink on GitHub">{Ic.github}</a>
          {!isAuthLoading && <Link className={user ? 'btn-p' : 'btn-g'} to={user ? '/dashboard' : '/login'}>{user ? 'Dashboard' : 'Sign in'}</Link>}
          {user && <details className="account-menu">
            <summary className="avatar" aria-label="Account menu">{(user.displayName || user.email || 'S')[0].toUpperCase()}</summary>
            <div className="gcard account-dropdown">
              <strong>{user.displayName || 'Your account'}</strong>
              <span className="mono truncate">{user.email}</span>
              <Link to="/dashboard">Dashboard</Link>
              <Link to="/dashboard?tab=settings">Settings</Link>
              <button className="text-action" onClick={handleLogout}>Log out</button>
            </div>
          </details>}
        </div>
        <button className="bico site-menu-toggle" aria-label="Open navigation" aria-expanded={open} onClick={() => setOpen(true)}>☰</button>
      </nav>
      {open && <Modal title="Navigation" onClose={() => setOpen(false)} side>
        <nav className="mobile-nav" aria-label="Mobile navigation">
          <SectionLinks onClick={() => setOpen(false)} />
          <a href={GITHUB_URL} target="_blank" rel="noreferrer">GitHub ↗</a>
          <Link className="btn-p" to={user ? '/dashboard' : '/login'} onClick={() => setOpen(false)}>{user ? 'Dashboard' : 'Sign in'}</Link>
          {user && <button className="btn-g" onClick={() => { setOpen(false); handleLogout(); }}>Log out</button>}
        </nav>
      </Modal>}
    </header>
  );
}

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <Link to="/" aria-label="SnapLink home"><Logo size="sm" /></Link>
        <nav aria-label="Footer navigation">
          <Link to="/privacy">Privacy Policy</Link><Link to="/terms">Terms</Link><Link to="/report">Report abuse</Link>
          <a href={PORTFOLIO_URL} target="_blank" rel="noreferrer">Portfolio ↗</a>
          <a href={GITHUB_URL} target="_blank" rel="noreferrer">GitHub ↗</a>
        </nav>
        <p className="mono">© {new Date().getFullYear()} SnapLink by bauna.xyz</p>
      </div>
    </footer>
  );
}
