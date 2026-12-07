
export function StatCard({ label, value, icon, loading }) {
  return (
    <div className="gcard stat-card">
      <span>{label}</span>
      <span aria-hidden="true">{icon}</span>
      {loading ? <div className="skeleton" aria-label="Loading" /> : <strong className="mono">{typeof value === 'number' ? value.toLocaleString() : value ?? '—'}</strong>}
    </div>
  );
}
