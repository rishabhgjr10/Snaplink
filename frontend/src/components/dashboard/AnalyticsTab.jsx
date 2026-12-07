
import { useState } from 'react';
import { AnalyticsPanel } from '../AnalyticsPanel';
import { StatCard } from './StatCard';
import { describeLink } from '../../lib/lifetime';

export function AnalyticsTab({ links }) {
  const { items, summary, error, reload, totalItems, hasMore, loadMore, loadingMore, loading } = links;
  const [selected, setSelected] = useState('');
  const entry = items.find(item => item.code === selected);
  return (
    <>
      <div className="dash-heading">
        <h2>Analytics</h2>
        <select className="inp" aria-label="Select a link for analytics" style={{ maxWidth: 270 }} disabled={loading}
          value={entry?.code || ''} onChange={event => setSelected(event.target.value)}>
          <option value="">All links</option>
          {items.map(item => <option key={item.code} value={item.code}>/{item.code}</option>)}
        </select>
      </div>
      {error && <div className="empty-state gcard" role="alert">{error}<button className="btn-g" onClick={reload}>Retry</button></div>}
      {hasMore && <button className="btn-g" onClick={loadMore} disabled={loadingMore}>{loadingMore ? 'Loading…' : 'Load more links (' + items.length + ' of ' + totalItems + ')'}</button>}
      {entry ? <AnalyticsPanel code={entry.code} status={describeLink(entry, Date.now()).label} /> : (
        <>
          <div className="stat-grid">
            <StatCard label="Total clicks" value={summary?.totalClicks} loading={loading} />
            <StatCard label="Total links" value={summary?.totalLinks} loading={loading} />
            <StatCard label="Active links" value={summary?.activeLinks} loading={loading} />
          </div>
          {!loading && <div className="gcard empty-state"><h3>Clicks over time</h3><p>{items.length ? 'Choose a link to see its hourly clicks and recent visits.' : 'Create a link to see its analytics here.'}</p></div>}
        </>
      )}
    </>
  );
}
