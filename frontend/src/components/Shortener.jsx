import { useEffect, useId, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Ic } from '../constants/icons';
import { shortenUrl, SHORT_LINK_ORIGIN } from '../services/api';
import { expiryToIso, formatDateTime, localInputToIso } from '../lib/lifetime';
import { waitForBackend } from '../hooks/useBackendStatus';
import { ExpiryPicker } from './ExpiryPicker';
import { LinkLimitsFields } from './LinkLimitsFields';
import { QRButton } from './QRButton';

const defaultExpiry = user => ({ preset: user ? 'never' : '30d', custom: '' });

export function Shortener({ toast, onCreated, inDashboard = false }) {
  const { user, isAuthLoading } = useAuth();
  const id = useId();
  const [url, setUrl] = useState('');
  const [alias, setAlias] = useState('');
  const [expiry, setExpiry] = useState(() => defaultExpiry(user));
  const [startsAt, setStartsAt] = useState('');
  const [maxClicks, setMaxClicks] = useState('');
  const [options, setOptions] = useState(inDashboard);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => { if (!isAuthLoading) setExpiry(defaultExpiry(user)); }, [user, isAuthLoading]);
  useEffect(() => {
    if (!copied) return;
    const timeout = setTimeout(() => setCopied(false), 1600);
    return () => clearTimeout(timeout);
  }, [copied]);

  async function submit(event) {
    event.preventDefault();
    if (loading || isAuthLoading) return;
    const destination = url.trim();
    const slug = alias.trim();
    if (!destination) { setError('Enter a URL.'); return; }
    if (!/^https?:\/\//i.test(destination) || !URL.canParse(destination)) {
      setError('Enter a valid URL starting with http:// or https://.');
      return;
    }
    if (slug && !/^[a-zA-Z0-9_-]{3,32}$/.test(slug)) {
      setError('Use 3–32 letters, numbers, hyphens or underscores for the slug.');
      return;
    }
    if (expiry.preset === 'custom' && !expiry.custom) {
      setError('Pick a custom expiry date and time.');
      return;
    }

    if (maxClicks && (!Number.isInteger(Number(maxClicks)) || Number(maxClicks) < 1)) {
      setError('Enter a positive whole number for the click limit.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      if (inDashboard && !(await waitForBackend())) throw new Error('Server is not responding. Please try again.');
      const created = await shortenUrl({
        url: destination, alias: slug, expiresAt: expiryToIso(expiry),
        startsAt: localInputToIso(startsAt), maxClicks: maxClicks ? Number(maxClicks) : null,
      });
      setResult(created);
      toast('Link created.', 'success');
      onCreated?.();
    } catch (err) {
      const message = err.message || 'Could not shorten the URL. Please try again.';
      setError(message);
      toast(message, 'error');
    } finally {
      setLoading(false);
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(result.shortUrl);
      setCopied(true);
      toast('Copied to clipboard.', 'success');
    } catch {
      toast('Could not copy the link.', 'error');
    }
  }

  function reset() {
    setResult(null);
    setCopied(false);
    setUrl('');
    setAlias('');
    setExpiry(defaultExpiry(user));
    setStartsAt('');
    setMaxClicks('');
  }

  if (result) return (
    <div className="shortener gcard shortener-result">
      <p className="result-status"><span className="live-dot" />{result.startsAt && Date.parse(result.startsAt) > Date.now() ? 'Your link is scheduled' : 'Your link is live'}</p>
      <div className="shortener-row">
        <a className="result-url" href={result.shortUrl} target="_blank" rel="noreferrer">
          <span>{result.shortUrl.slice(0, result.shortUrl.lastIndexOf('/') + 1)}</span>{result.code}
        </a>
        <QRButton url={result.shortUrl} expiresAt={result.expiresAt} maxClicks={result.maxClicks} />
        <button className="btn-p" onClick={copy}>{copied ? '✓ Copied' : <>{Ic.copy} Copy</>}</button>
      </div>
      <p className="mono truncate" title={result.originalUrl}>{result.originalUrl}</p>
      <div className="shortener-footer">
        <span>{[
          result.startsAt && 'Starts ' + formatDateTime(result.startsAt),
          result.expiresAt ? 'Expires ' + formatDateTime(result.expiresAt) : 'Never expires',
          result.maxClicks && 'Stops after ' + result.maxClicks.toLocaleString() + ' clicks',
        ].filter(Boolean).join(' · ')}</span>
        <button className="text-action" onClick={reset}>Shorten another</button>
      </div>
    </div>
  );

  return (
    <form className="shortener gcard" onSubmit={submit} noValidate>
      <div className="shortener-row">
        <label className={'input-icon destination-input' + (error ? ' has-error' : '')}>
          <span aria-hidden="true">{Ic.link}</span>
          <input className="inp" type="text" inputMode="url" autoComplete="url" aria-label="Long URL to shorten"
            aria-describedby={error ? id + '-error' : undefined} placeholder="Paste a long URL…" value={url} onChange={e => setUrl(e.target.value)} />
        </label>
        <button type="submit" className="btn-p shorten-submit" disabled={loading || isAuthLoading}>
          {loading ? <><span className="spinner" /> Shortening</> : <>Shorten <span aria-hidden="true">→</span></>}
        </button>
      </div>
      <div id={id + '-options'} hidden={!options}>
        <div className="shortener-options">
          <label className="input-icon slug-input">
            <span className="mono">{SHORT_LINK_ORIGIN.replace(/^https?:\/\//, '')}/</span>
            <input className="inp" aria-label="Custom slug" placeholder="custom-slug" value={alias} onChange={e => setAlias(e.target.value)} />
          </label>
          <ExpiryPicker variant="select" value={expiry} onChange={setExpiry} anonymous={!user} label="Link expiry" />
        </div>
        {inDashboard && options && <div className="shortener-limits">
          <LinkLimitsFields startsAt={startsAt} onStartsAt={setStartsAt} maxClicks={maxClicks} onMaxClicks={setMaxClicks} />
        </div>}
      </div>
      <div className="shortener-footer">
        {error ? <span className="form-error" id={id + '-error'} role="alert">{error}</span> : (
          <span>{user?.email ? 'Saving to ' + user.email : !isAuthLoading && <><Link to="/login">Sign in</Link> to save links and see analytics</>}</span>
        )}
        <button className="text-action" type="button" aria-expanded={options} aria-controls={id + '-options'} onClick={() => setOptions(value => !value)}>
          <span aria-hidden="true">⚙</span> Custom slug &amp; expiry <span aria-hidden="true">{options ? '⌃' : '⌄'}</span>
        </button>
      </div>
    </form>
  );
}
