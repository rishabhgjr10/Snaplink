
export const APP_VERSION = '2.0.0';

export const C = {
  bg: 'var(--background)', bg2: 'var(--background-2)', solid: 'var(--card)',
  accent: 'var(--primary)', accent2: 'var(--sky)', accent3: 'var(--success)',
  text: 'var(--text)', muted: 'var(--muted)', muted2: 'var(--disabled)',
  border: 'var(--border)', border2: 'var(--border)', borderP: 'var(--primary-border)',
  error: 'var(--error)', warning: 'var(--amber)',
  display: 'var(--font-sans)', space: 'var(--font-sans)', mono: 'var(--font-mono)',
  rSm: '10px', r: '12px', rLg: '24px',
};

export const inputStyle = {
  background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10,
  padding: '10px 14px', color: C.text, fontFamily: C.mono, fontSize: 13, width: '100%',
};

export const primaryBtn = {
  display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8,
  background: C.accent, color: 'var(--primary-foreground)', border: 'none',
  borderRadius: 10, minHeight: 36, padding: '7px 14px', fontWeight: 500, whiteSpace: 'nowrap',
};

export const actionBtn = {
  display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
  background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 8,
  color: C.muted, width: 30, height: 30,
};
