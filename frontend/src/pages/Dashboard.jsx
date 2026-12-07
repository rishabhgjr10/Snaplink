
import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLinks } from '../hooks/useLinks';
import { useBackendStatus, wakeBackend } from '../hooks/useBackendStatus';
import { BackendStatusBanner, BackendStatusPill } from '../components/BackendStatus';
import { Sidebar, TABS } from '../components/dashboard/Sidebar';
import { CreateLinkPanel } from '../components/dashboard/CreateLinkPanel';
import { LinksTab } from '../components/dashboard/LinksTab';
import { AnalyticsTab } from '../components/dashboard/AnalyticsTab';
import { OverviewTab } from '../components/dashboard/OverviewTab';
import { SettingsTab } from '../components/dashboard/SettingsTab';

const QrToolsTab = lazy(() => import('../components/dashboard/QrToolsTab').then(module => ({ default: module.QrToolsTab })));

export function DashboardPage({ toast }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const activeTab = TABS.find(tab => tab.id === params.get('tab')) || TABS[0];
  const [showCreate, setShowCreate] = useState(false);
  const [collapsed, setCollapsed] = useState(() => window.innerWidth < 1024);
  const [menuOpen, setMenuOpen] = useState(false);
  const collection = useLinks();
  const listing = useLinks({ urlFilters: true, enabled: activeTab.id === 'links' });
  const backend = useBackendStatus();
  const reload = useCallback(() => {
    collection.reload();
    if (activeTab.id === 'links') listing.reload();
  }, [collection.reload, listing.reload, activeTab.id]);

  useEffect(() => { wakeBackend(); }, []);
  useEffect(() => {
    if (backend.status === 'up' && backend.wasCold) reload();
  }, [backend.status, backend.wasCold, reload]);
  useEffect(() => {
    if (!menuOpen) return;
    const close = event => { if (event.key === 'Escape') setMenuOpen(false); };
    document.addEventListener('keydown', close);
    return () => document.removeEventListener('keydown', close);
  }, [menuOpen]);

  async function handleLogout() {
    try { await logout(); navigate('/'); }
    catch (err) { toast(err.message || 'Could not log out.', 'error'); }
  }

  function selectTab(id) {
    setParams(current => {
      const next = new URLSearchParams(current);
      if (id === 'overview') next.delete('tab');
      else next.set('tab', id);
      return next;
    });
  }

  const create = () => setShowCreate(true);

  return (
    <div className={'dash' + (collapsed ? ' collapsed' : '')}>
      <Sidebar activeTab={activeTab.id} onSelect={selectTab} open={menuOpen} onClose={() => setMenuOpen(false)} onCreate={create}
        user={user} onLogout={handleLogout} />
      <div className="dash-main">
        <header className="dash-topbar">
          <div>
            <button className="bico" onClick={() => {
              if (matchMedia('(max-width: 768px)').matches) setMenuOpen(value => !value);
              else setCollapsed(value => !value);
            }} aria-label="Toggle dashboard sidebar">☰</button>
            <h1>{activeTab.label}</h1>
          </div>
          <BackendStatusPill />
        </header>
        <main className="dash-content">
          {!showCreate && <BackendStatusBanner />}
          <div className="dash-view enter" key={activeTab.id}>
            {activeTab.id === 'overview' && <OverviewTab links={collection} user={user} onCreate={create} onViewAll={() => selectTab('links')} toast={toast} />}
            {activeTab.id === 'links' && <LinksTab links={listing} toast={toast} onCreate={create} onChanged={reload} />}
            {activeTab.id === 'analytics' && <AnalyticsTab links={collection} />}
            {activeTab.id === 'qr' && <Suspense fallback={<div className="skeleton" aria-label="Loading QR codes" />}><QrToolsTab links={collection} toast={toast} /></Suspense>}
            {activeTab.id === 'settings' && <SettingsTab user={user} onLogout={handleLogout} toast={toast} />}
          </div>
        </main>
      </div>
      {showCreate && <CreateLinkPanel toast={toast} onCreated={reload} onClose={() => setShowCreate(false)} />}
    </div>
  );
}
