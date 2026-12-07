
import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { wakeBackend } from '../hooks/useBackendStatus';
import { AuthCard, InputField } from '../components/AuthCard';
import { Ic } from '../constants/icons';

export function LoginPage() {
  const { loginWithEmail, loginWithGoogle, loginWithGithub } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from;
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [pending, setPending] = useState('');
  const [error, setError] = useState('');

  useEffect(() => { wakeBackend(); }, []);

  async function login(method, action) {
    setError('');
    setPending(method);
    try {
      await action();
      navigate(from ? { pathname: from.pathname, search: from.search } : '/dashboard', { replace: true });
    } catch (err) {
      setError(err.message || 'Could not sign in. Please try again.');
    } finally {
      setPending('');
    }
  }

  return (
    <AuthCard title="Welcome to SnapLink" subtitle="Sign in to manage your links and see click analytics.">
      <div style={{ display: 'grid', gap: 8 }}>
        <button className="btn-g oauth-button" onClick={() => login('google', loginWithGoogle)} disabled={Boolean(pending)}>
          {pending === 'google' ? <span className="spinner" /> : Ic.google} Continue with Google
        </button>
        <button className="btn-g oauth-button" onClick={() => login('github', loginWithGithub)} disabled={Boolean(pending)}>
          {pending === 'github' ? <span className="spinner" /> : Ic.github} Continue with GitHub
        </button>
      </div>
      <form style={{ marginTop: 18, borderTop: '1px solid var(--border)', paddingTop: 14 }} onSubmit={event => {
        event.preventDefault();
        login('email', () => loginWithEmail(email, password));
      }}>
        <InputField label="Email" type="email" value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" required />
        <InputField label="Password" type="password" value={password} onChange={e => setPassword(e.target.value)} autoComplete="current-password" required />
        {error && <p className="form-error" role="alert" style={{ marginBottom: 8 }}>{error}</p>}
        <button className="btn-p" type="submit" disabled={Boolean(pending)}>{pending === 'email' ? 'Signing in…' : 'Sign in'}</button>
      </form>
      <p style={{ margin: '12px 0 0', textAlign: 'center' }}>No account? <Link to="/signup" style={{ color: 'var(--primary-bright)' }}>Sign up</Link></p>
    </AuthCard>
  );
}
