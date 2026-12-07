
import { Link } from 'react-router-dom';
import { Ic } from '../../constants/icons';
import { Logo } from '../Logo';

export const TABS = [
  { id: 'overview', icon: '⌂', label: 'Overview' },
  { id: 'links', icon: Ic.link, label: 'Links' },
  { id: 'analytics', icon: Ic.chart, label: 'Analytics' },
  { id: 'qr', icon: Ic.qr, label: 'QR codes' },
  { id: 'settings', icon: '⚙', label: 'Settings' },
];

export function Sidebar({ activeTab, onSelect, open, onClose, onCreate, user, onLogout }) {
  return (
    <>
      <div className={'dash-scrim' + (open ? ' open' : '')} onClick={onClose} aria-hidden="true" />
      <aside className={'dash-sidebar' + (open ? ' open' : '')} aria-label="Dashboard navigation">
        <Link to="/" className="dash-brand" aria-label="SnapLink home"><Logo size="sm" /></Link>
        <button className="btn-p sidebar-new" aria-label="New link" onClick={() => { onClose(); onCreate(); }}><span aria-hidden="true">+</span><span className="sidebar-label">New link</span></button>
        <nav aria-label="Dashboard sections">
          {TABS.map(tab => (
            <button key={tab.id} className={'nv' + (activeTab === tab.id ? ' active' : '')} aria-label={tab.label}
              title={tab.label} aria-current={activeTab === tab.id ? 'page' : undefined} onClick={() => { onSelect(tab.id); onClose(); }}>
              <span aria-hidden="true">{tab.icon}</span><span className="sidebar-label">{tab.label}</span>
            </button>
          ))}
        </nav>
        <div className="sidebar-footer">
          <span className="avatar" aria-hidden="true">{(user.displayName || user.email || 'S')[0].toUpperCase()}</span>
          <div><strong className="truncate">{user.displayName || 'Your account'}</strong><span className="mono truncate">{user.email}</span></div>
          <button className="bico" aria-label="Log out" title="Log out" onClick={onLogout}>↪</button>
        </div>
      </aside>
    </>
  );
}
