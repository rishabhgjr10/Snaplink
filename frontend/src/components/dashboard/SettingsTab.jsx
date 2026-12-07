
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getMe } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Ic } from '../../constants/icons';

const providers = [
  { id: 'google.com', label: 'Google', icon: Ic.google },
  { id: 'github.com', label: 'GitHub', icon: Ic.github },
];

export function SettingsTab({ user, onLogout, toast }) {
  const { saveDisplayName, connectProvider } = useAuth();
  const [admin, setAdmin] = useState(false);
  const [name, setName] = useState(user.displayName || '');
  const [pending, setPending] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    getMe().then(me => { if (!cancelled) setAdmin(me.admin); }).catch(() => {});
    return () => { cancelled = true; };
  }, []);

  async function run(action, success, work) {
    setPending(action);
    setError('');
    try {
      await work();
      toast(success, 'success');
    } catch (err) {
      const message = err.message || 'Could not update your account.';
      setError(message);
      toast(message, 'error');
    } finally {
      setPending('');
    }
  }

  return (
    <div className="settings-grid">
      <div className="dash-heading"><h2>Settings</h2></div>
      {error && <p className="form-error" role="alert">{error}</p>}
      <section className="gcard">
        <h3 className="panel-heading">Profile</h3>
        <form className="dash-panel-body settings-form" onSubmit={event => {
          event.preventDefault();
          run('name', 'Profile saved.', () => saveDisplayName(name.trim()));
        }}>
          <label className="field-label">Name<input className="inp" value={name} onChange={event => setName(event.target.value)} maxLength={100} autoComplete="name" /></label>
          <label className="field-label">Email<input className="inp mono" value={user.email || ''} readOnly /></label>
          <button className="btn-p" type="submit" disabled={Boolean(pending) || name.trim() === (user.displayName || '')}>{pending === 'name' ? 'Saving…' : 'Save'}</button>
          {admin && <Link to="/admin" className="btn-g">Open moderation</Link>}
        </form>
      </section>
      <section className="gcard">
        <h3 className="panel-heading">Connected accounts</h3>
        <div className="dash-panel-body settings-form">
          {providers.map(provider => <div className="provider-row" key={provider.id}>
            <span>{provider.icon} {provider.label}</span>
            {user.providers?.includes(provider.id) ? <span className="pill pill-ok">Connected</span> : (
              <button className="btn-g btn-sm" aria-label={'Connect ' + provider.label} disabled={Boolean(pending)}
                onClick={() => run(provider.id, provider.label + ' connected.', () => connectProvider(provider.id))}>
                {pending === provider.id ? 'Connecting…' : 'Connect'}
              </button>
            )}
          </div>)}
        </div>
      </section>
      <section className="gcard danger-panel">
        <h3 className="panel-heading">Danger zone</h3>
        <div className="dash-panel-body settings-form">
          <p>To request deletion of your account and links, see the <Link to="/privacy">Privacy Policy</Link>.</p>
          <button className="btn-danger" onClick={onLogout}>Log out</button>
        </div>
      </section>
    </div>
  );
}
