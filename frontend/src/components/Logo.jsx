import { Ic } from '../constants/icons';

export function Logo({ size = 'lg', withBadge = false }) {
  return (
    <span className={'brand' + (size === 'lg' ? ' brand-lg' : '')}>
      <span className="brand-mark" aria-hidden="true">{Ic.link}</span>
      <span className="brand-name">SnapLink</span>
      {withBadge && <span className="logo-badge">by bauna.xyz</span>}
    </span>
  );
}
