
import { useState, useEffect } from 'react';
import { getStats } from '../services/api';
import { StatCard } from './dashboard/StatCard';

export function HourlyChart({ data }) {
  const max = Math.max(...data, 1);
  const points = data.map((count, hour) => [38 + hour * 24, 152 - (count / max) * 136]);
  const line = points.map(point => point.join(',')).join(' ');
  const total = data.reduce((sum, count) => sum + count, 0);
  return (
    <div className="hour-chart">
      <svg viewBox="0 0 612 184" preserveAspectRatio="none" role="img" aria-label={total + ' clicks today, by hour (UTC)'}>
        {[16, 50, 84, 118, 152].map(y => <line key={y} x1="38" x2="590" y1={y} y2={y} className="chart-grid" />)}
        <text x="30" y="20" textAnchor="end">{max}</text><text x="30" y="156" textAnchor="end">0</text>
        <polygon points={'38,152 ' + line + ' 590,152'} fill="var(--primary-soft)" />
        <polyline points={line} className="chart-line" />
        {[0, 6, 12, 18, 23].map(hour => <text key={hour} x={38 + hour * 24} y="174" textAnchor="middle">{String(hour).padStart(2, '0')}:00</text>)}
        {points.map(([x, y], hour) => <circle key={hour} cx={x} cy={y} r="6" fill="transparent"><title>{hour}:00 UTC · {data[hour]} clicks</title></circle>)}
      </svg>
    </div>
  );
}

export function AnalyticsPanel({ code, status, chartOnly = false }) {
  const [state, setState] = useState({ code: null, loading: true });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let cancelled = false;
    setState({ code, loading: true });
    getStats(code).then(data => {
      if (!cancelled) setState({ code, data });
    }).catch(error => {
      if (!cancelled) setState({ code, error: error.message || 'Could not load analytics.' });
    });
    return () => { cancelled = true; };
  }, [code, attempt]);

  if (state.loading || state.code !== code) return <div className="skeleton" style={{ height: 110 }} aria-label="Loading analytics" />;
  if (state.error) return <div className="empty-state" role="alert">{state.error}<button className="btn-g" onClick={() => setAttempt(n => n + 1)}>Retry</button></div>;
  const { data } = state;
  const today = data.clicksTodayByHour.reduce((sum, value) => sum + value, 0);
  const best = Math.max(...data.clicksTodayByHour);
  const bestHour = data.clicksTodayByHour.indexOf(best);

  return (
    <div style={{ display: 'grid', gap: 12 }}>
      {!chartOnly && <div className="stat-grid">
        <StatCard label="Total clicks" value={data.totalClicks} />
        <StatCard label="Clicks today" value={today} />
        <StatCard label="Best hour (UTC)" value={best ? String(bestHour).padStart(2, '0') + ':00' : '—'} />
        {status && <StatCard label="Status" value={status} />}
      </div>}
      <section className={chartOnly ? undefined : 'gcard dash-panel-body'}>
        <h4>Clicks today by hour (UTC)</h4>
        <HourlyChart data={data.clicksTodayByHour} />
      </section>
      {!chartOnly && data.recentVisits.length > 0 && (
        <section className="gcard dash-panel-body">
          <h4>Recent visits</h4>
          <ul className="visit-list">{data.recentVisits.map((visit, index) =>
            <li key={visit.visitedAt + index}>
              <time dateTime={visit.visitedAt}>{new Date(visit.visitedAt).toLocaleString()}</time>
              <span>{visit.device}</span><span>{visit.referrer || 'Direct'}</span>
            </li>
          )}</ul>
        </section>
      )}
    </div>
  );
}
