
import { Ic } from '../../constants/icons';
import { LinkRow } from '../LinkRow';
import { AnalyticsPanel } from '../AnalyticsPanel';
import { StatCard } from './StatCard';

export function OverviewTab({ links, user, onCreate, onViewAll, toast }) {
  const { items, summary, loading, error, reload } = links;
  const top = [...items].sort((a, b) => b.clicks - a.clicks).slice(0, 5);
  const featured = top[0];
  const firstName = user.displayName?.trim().split(/\s+/)[0] || user.email?.split('@')[0] || 'there';

  return (
    <>
      <div className="dash-heading"><h2>Good to see you, {firstName}</h2><button className="btn-p" onClick={onCreate}>+ New link</button></div>
      {error && <div className="empty-state gcard" role="alert">{error}<button className="btn-g" onClick={reload}>Retry</button></div>}
      <div className="stat-grid">
        <StatCard label="Total links" value={summary?.totalLinks} icon={Ic.link} loading={loading} />
        <StatCard label="Total clicks" value={summary?.totalClicks} icon={Ic.chart} loading={loading} />
        <StatCard label="Active links" value={summary?.activeLinks} icon="●" loading={loading} />
        <StatCard label="Expired links" value={summary?.expiredLinks} icon="◷" loading={loading} />
      </div>
      <div className="dash-overview-grid">
        <section className="gcard"><h3 className="panel-heading">Click activity {featured && <small className="mono truncate">/{featured.code}</small>}</h3>
          <div className="dash-panel-body chart-compact">
            {loading ? <div className="skeleton" style={{ height: 140 }} aria-label="Loading activity" /> : featured
              ? <AnalyticsPanel code={featured.code} chartOnly /> : <p>Create a link to see click activity.</p>}
          </div>
        </section>
        <section className="gcard"><h3 className="panel-heading">Top recent links</h3>
          <div className="dash-panel-body">
            {loading ? <div className="skeleton" aria-label="Loading top links" /> : top.length ? top.map(item => (
              <div className="top-link mono" key={item.code}>
                <a className="truncate" href={item.shortUrl} target="_blank" rel="noreferrer">/{item.code}</a><span>{item.clicks.toLocaleString()}</span>
                <progress aria-label={'Clicks for ' + item.code} value={item.clicks} max={Math.max(1, featured.clicks)} />
              </div>
            )) : <p>No links to rank yet.</p>}
          </div>
        </section>
      </div>
      <section className="gcard">
        <div className="panel-heading" style={{ justifyContent: 'space-between' }}><h3>Recent links</h3><button className="text-action" onClick={onViewAll}>View all →</button></div>
        {loading ? <div className="dash-panel-body"><div className="skeleton" aria-label="Loading recent links" /></div>
          : items.length ? items.slice(0, 5).map(entry => <LinkRow key={entry.code} entry={entry} onRefresh={reload} toast={toast} />)
          : <div className="empty-state"><span className="feature-icon">{Ic.link}</span><h3>No links yet</h3><p>Shorten a URL to start building your list.</p><button className="btn-p" onClick={onCreate}>Create a link</button></div>}
      </section>
    </>
  );
}
