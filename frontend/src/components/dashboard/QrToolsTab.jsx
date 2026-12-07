
import { useRef } from 'react';
import { QRBatch } from '../QRBatch';
import { QRDecodePanel } from '../QRDecodePanel';
import QRImage from '../QRImage';
import { Ic } from '../../constants/icons';

function QRCard({ item, toast }) {
  const download = useRef(null);
  return (
    <article className="gcard qr-card">
      <QRImage url={item.shortUrl} onDownload={download} />
      <a className="mono truncate" href={item.shortUrl} target="_blank" rel="noreferrer" title={item.shortUrl}>{item.shortUrl}</a>
      <div>
        <button className="btn-g btn-sm" onClick={async () => {
          try { await download.current?.(); }
          catch { toast('Could not download the QR code.', 'error'); }
        }}>Download PNG</button>
        <button className="bico" aria-label={'Copy /' + item.code} onClick={async () => {
          try { await navigator.clipboard.writeText(item.shortUrl); toast('Copied to clipboard.', 'success'); }
          catch { toast('Could not copy the link.', 'error'); }
        }}>{Ic.copy}</button>
      </div>
    </article>
  );
}

export function QrToolsTab({ links, toast }) {
  const { items, loading, error, reload, hasMore, loadMore, loadingMore } = links;
  return (
    <>
      <div className="dash-heading"><h2>QR codes</h2></div>
      {error && <div className="gcard empty-state" role="alert">{error}<button className="btn-g" onClick={reload}>Retry</button></div>}
      {loading ? <div className="qr-grid" aria-label="Loading QR codes">{[1,2,3,4].map(key => <div className="gcard skeleton qr-image" key={key} />)}</div>
        : items.length ? <div className="qr-grid">{items.map(item => <QRCard key={item.code} item={item} toast={toast} />)}</div>
        : !error && <div className="gcard empty-state"><span className="feature-icon">{Ic.qr}</span><h3>No QR codes yet</h3><p>Create a short link to generate its QR code.</p></div>}
      {hasMore && <button className="btn-g" disabled={loadingMore} onClick={loadMore}>{loadingMore ? 'Loading…' : 'Load more'}</button>}
      <details className="gcard">
        <summary className="accbtn">Batch QR image export</summary>
        <div className="dash-panel-body"><QRBatch baseOptions={{ dotType: 'rounded', cornerSq: 'extra-rounded', cornerDot: 'dot', dark: '#09090B', light: '#FAFAFA', ecLevel: 'M' }} /></div>
      </details>
      <details className="gcard">
        <summary className="accbtn">Decode QR from image</summary>
        <div className="dash-panel-body"><QRDecodePanel /></div>
      </details>
    </>
  );
}
