
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Logo } from './Logo';

export function AuthCard({ title, subtitle, children }) {
  return (
    <main className="auth-page grid-surface">
      <div className="gcard auth-card enter">
        <Link to="/" aria-label="SnapLink home"><Logo size="sm" /></Link>
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
        {children}
      </div>
    </main>
  );
}

export function InputField({ label, ...props }) {
  const isPassword = props.type === 'password';
  const [show, setShow] = useState(false);
  return (
    <label className="auth-field">
      <span>{label}</span>
      <div className="auth-field-control">
        <input {...props} className="inp" type={isPassword && show ? 'text' : props.type} />
        {isPassword && <button type="button" className="bico" onClick={() => setShow(value => !value)} aria-label={show ? 'Hide password' : 'Show password'}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12Z" /><circle cx="12" cy="12" r="3" />
            {show && <path d="M3 3 21 21" />}
          </svg>
        </button>}
      </div>
    </label>
  );
}
