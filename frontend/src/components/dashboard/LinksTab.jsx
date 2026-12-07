import { useState } from 'react';
import { C } from '../../constants/theme';
import { deleteExpiredLinks } from '../../services/api';
import { useNow } from '../../lib/lifetime';
import { LinkRow } from '../LinkRow';
import { ConfirmDialog } from '../Modal';
import { Ic } from '../../constants/icons';

const muted = { padding: '40px 16px', textAlign: 'center', color: C.muted, fontFamily: C.mono, fontSize: 13 };

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'active', label: 'Active' },
  { id: 'scheduled', label: 'Scheduled' },
  { id: 'expired', label: 'Expired' },
];

export function LinksTab({ links, toast, onCreate, onChanged = links.reload }) {
  const { items, totalItems, summary, query, setQuery, status, setStatus, sort, setSort,
    loading, loadingMore, error, hasMore, reload, loadMore } = links;
  const now = useNow(15000); // one shared ticker keeps every countdown current
  const [confirmBulk, setConfirmBulk] = useState(false);
  const [deletingExpired, setDeletingExpired] = useState(false);

  async function handleDeleteExpired() {
    setDeletingExpired(true);
    try {
      const n = await deleteExpiredLinks();
      toast(`Deleted ${n} expired link${n === 1 ? '' : 's'}.`, 'success');
      setConfirmBulk(false);
      onChanged();
    } catch (err) {
      toast(err.message || 'Could not delete expired links.', 'error');
    } finally {
      setDeletingExpired(false);
    }
  }

  let body;
  if (loading) {
    body = <div className="dash-panel-body" aria-label="Loading links">{[1,2,3].map(row => <div className="skeleton" style={{ marginBottom: 8 }} key={row} />)}</div>;
  } else if (error && items.length === 0) {
    body = (
      <div role="alert" style={{ ...muted, display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'center', color: C.error }}>
        {error}
        <button className="btn-g btn-sm" onClick={reload}>Retry</button>
      </div>
    );
  } else if (items.length === 0) {
    const filtered = Boolean(query || status !== 'all');
    body = (
      <div className="empty-state">
        <span className="feature-icon" aria-hidden="true">{Ic.link}</span>
        <h3>{filtered ? 'No matching links' : 'No links yet'}</h3>
        <p>{filtered ? 'Try a different search or status.' : 'Shorten a URL to start building your list.'}</p>
        {filtered ? <button className="btn-g" onClick={() => { setQuery(''); setStatus('all'); }}>Clear filters</button>
          : <button className="btn-p" onClick={onCreate}>Create a link</button>}
      </div>
    );
  } else {
    body = items.map(entry => <LinkRow key={entry.code} entry={entry} now={now} onRefresh={onChanged} toast={toast} />);
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {confirmBulk && (
        <ConfirmDialog
          title="Delete all expired links?"
          message={`This deletes ${summary?.expiredLinks ?? 'all'} expired link(s), including links that reached their click limit, together with their click history. This cannot be undone.`}
          confirmLabel="Delete expired links" danger busy={deletingExpired}
          onConfirm={handleDeleteExpired} onCancel={() => setConfirmBulk(false)} />
      )}

      <div className="dash-heading"><h2>Links</h2><button className="btn-p" onClick={onCreate}>+ New link</button></div>

      <div className="gcard" style={{ padding: 0 }}>
        <div className="toolbar">
          <label htmlFor="link-search" className="sr-only">Search links</label>
          <input id="link-search" className="inp" type="search" value={query} onChange={e => setQuery(e.target.value)}
            placeholder="Search slug or destination" />
          <div role="tablist" aria-label="Filter links by status" className="seg">
            {FILTERS.map(f => (
              <button key={f.id} role="tab" aria-selected={status === f.id}
                className={`seg-btn${status === f.id ? ' on' : ''}`} onClick={() => setStatus(f.id)}>
                {f.label}
              </button>
            ))}
          </div>
          <label htmlFor="link-sort" className="sr-only">Sort links</label>
          <select id="link-sort" className="inp" style={{ width: 'auto' }} value={sort} onChange={e => setSort(e.target.value)}>
            <option value="newest">Newest first</option>
            <option value="expiring">Expiring soonest</option>
          </select>
          <span style={{ fontFamily: C.mono, fontSize: 12, color: C.muted, marginLeft: 'auto' }}>
            {loading ? '' : `${totalItems} link${totalItems !== 1 ? 's' : ''}`}
          </span>
        </div>

        {status === 'expired' && !loading && items.length > 0 && (
          <div style={{ padding: '10px 18px', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
            <span style={{ fontFamily: C.mono, fontSize: 12, color: C.muted, flex: 1, minWidth: 200 }}>
              Expired links no longer redirect. Edit one to give it a new expiry, or clean them up.
            </span>
            <button className="btn-danger" onClick={() => setConfirmBulk(true)}>Delete all expired</button>
          </div>
        )}

        <div className="lrow lrow-head" aria-hidden="true">
          <span>Short link</span><span>Destination</span><span>Status</span><span style={{ textAlign: 'right' }}>Clicks</span><span>Created</span><span style={{ textAlign: 'right' }}>Actions</span>
        </div>
        {body}
        {!loading && error && items.length > 0 && (
          <div role="alert" style={{ ...muted, padding: 16, color: C.error }}>{error}</div>
        )}
        {!loading && hasMore && (
          <div style={{ padding: 16, display: 'flex', justifyContent: 'center' }}>
            <button className="btn-g btn-sm" onClick={loadMore} disabled={loadingMore}>
              {loadingMore ? 'Loading…' : `Load more (${items.length} of ${totalItems})`}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
