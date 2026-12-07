import { useRef, useState } from 'react';
import { deleteLink } from '../services/api';
import { describeLink, formatDateTime } from '../lib/lifetime';
import { QRButton } from './QRButton';
import { AnalyticsPanel } from './AnalyticsPanel';
import { EditModal } from './EditModal';
import { ConfirmDialog } from './Modal';

const icon = { width: 14, height: 14, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, 'aria-hidden': true };

function relativeAge(value, now) {
  const elapsed = now - Date.parse(value);
  if (!Number.isFinite(elapsed)) return '—';
  const formatter = new Intl.RelativeTimeFormat(undefined, { numeric: 'auto', style: 'short' });
  const units = [['year', 31536000000], ['month', 2592000000], ['day', 86400000], ['hour', 3600000], ['minute', 60000]];
  const unit = units.find(([, duration]) => Math.abs(elapsed) >= duration);
  return unit ? formatter.format(Math.trunc(-elapsed / unit[1]), unit[0]) : 'Just now';
}

export function LinkRow({ entry, now = Date.now(), onRefresh, toast }) {
  const [expanded, setExpanded] = useState(false);
  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const menu = useRef(null);
  const state = describeLink(entry, now);
  const inactive = state.tone === 'off' || entry.status === 'SCHEDULED';

  function closeMenu() {
    menu.current.open = false;
    menu.current.querySelector('summary').focus();
  }

  async function handleDelete() {
    setDeleting(true);
    try {
      await deleteLink(entry.code);
      toast('Link deleted.', 'success');
      setConfirmDelete(false);
      onRefresh();
    } catch (err) {
      toast(err.message || 'Failed to delete.', 'error');
    } finally {
      setDeleting(false);
    }
  }

  function copyLink() {
    navigator.clipboard.writeText(entry.shortUrl)
      .then(() => toast('Copied!', 'success'))
      .catch(() => toast('Copy failed.', 'error'));
  }

  const tooltip = [
    entry.startsAt && `Starts ${formatDateTime(entry.startsAt)}`,
    entry.expiresAt ? `Expires ${formatDateTime(entry.expiresAt)}` : 'Never expires',
    entry.maxClicks && `Limit: ${entry.maxClicks.toLocaleString()} clicks`,
  ].filter(Boolean).join(' · ');

  return (
    <>
      {editing && <EditModal entry={entry} onClose={() => setEditing(false)} onSave={onRefresh} toast={toast} />}
      {confirmDelete && (
        <ConfirmDialog
          title={`Delete /${entry.code}?`}
          message="The short link stops working and its click history is deleted. This cannot be undone."
          confirmLabel="Delete link" danger busy={deleting}
          onConfirm={handleDelete} onCancel={() => setConfirmDelete(false)} />
      )}
      <div className={`lrow${inactive ? ' lrow-inactive' : ''}`}>
        <a className="lrow-code" href={entry.shortUrl} target="_blank" rel="noreferrer" title={entry.shortUrl}>
          /{entry.code}
        </a>
        <a className="lrow-dest" href={entry.originalUrl} target="_blank" rel="noreferrer" title={entry.originalUrl} aria-label={'Open destination for /' + entry.code}>{entry.originalUrl} ↗</a>
        <div className="lrow-status" title={tooltip}>
          <span className={`pill pill-${state.tone}`}>{state.label}</span>
          {state.detail && <span className="lrow-status-detail">{state.detail}</span>}
        </div>
        <div className="lrow-clicks">{entry.clicks.toLocaleString()}<span className="lrow-label"> clicks</span></div>
        <time className="lrow-age" dateTime={entry.createdAt} title={formatDateTime(entry.createdAt)}>{relativeAge(entry.createdAt, now)}</time>
        <div className="lrow-actions">
          <QRButton url={entry.shortUrl} expiresAt={entry.expiresAt} maxClicks={entry.maxClicks} />
          <button className="bico" onClick={copyLink} aria-label={`Copy /${entry.code}`} title="Copy link">
            <svg {...icon}><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
          </button>
          <details className="row-menu" ref={menu} onBlur={event => {
            if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false;
          }} onKeyDown={event => {
            if (event.key === 'Escape') closeMenu();
          }}>
            <summary className="bico" aria-label={'More actions for /' + entry.code}>⋯</summary>
            <div className="gcard">
              <button className="text-action" onClick={() => { closeMenu(); setExpanded(value => !value); }}
                aria-expanded={expanded} aria-label={(expanded ? 'Hide' : 'Show') + ' analytics for /' + entry.code}>{expanded ? 'Hide analytics' : 'Analytics'}</button>
              <button className="text-action" onClick={() => { closeMenu(); setEditing(true); }} aria-label={'Edit /' + entry.code}>Edit</button>
              <button className="text-action form-error" onClick={() => { closeMenu(); setConfirmDelete(true); }} aria-label={'Delete /' + entry.code}>Delete</button>
            </div>
          </details>
        </div>
      </div>
      {expanded && (
        <div className="lrow-detail" style={{ animation: 'expandD .22s cubic-bezier(.22,1,.36,1) both' }}>
          <AnalyticsPanel code={entry.code} />
        </div>
      )}
    </>
  );
}
