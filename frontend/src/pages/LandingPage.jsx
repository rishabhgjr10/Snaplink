import { lazy, Suspense } from 'react';
import { Link } from 'react-router-dom';
import { Footer, GITHUB_URL, NavBar } from '../layouts/MainLayout';
import { useAuth } from '../context/AuthContext';
import { useLinks } from '../hooks/useLinks';
import { Ic } from '../constants/icons';
import { SHORT_LINK_ORIGIN } from '../services/api';
import { Shortener } from '../components/Shortener';

const AnalyticsPanel = lazy(() => import('../components/AnalyticsPanel').then(module => ({ default: module.AnalyticsPanel })));
const QRImage = lazy(() => import('../components/QRImage'));
const host = SHORT_LINK_ORIGIN.replace(/^https?:\/\//, '');
const steps = [
  ['Paste', 'Drop in the full destination URL. Get started without an account.'],
  ['Customize', 'Pick a memorable slug and choose when the link should expire.'],
  ['Share & track', 'Copy your link or download a QR code. Sign in to see how it performs.'],
];

function PreviewFrame({ links }) {
  const summary = links?.summary;
  const titles = ['Overview', 'Links', 'Analytics', 'QR codes'];
  return (
    <div className="gcard preview-frame">
      <div className="browser-bar">
        <div className="browser-dots" aria-hidden="true"><i /><i /><i /></div>
        <span className="browser-address mono">{window.location.host}/dashboard</span>
        {!links && <span className="preview-label">Illustration</span>}
      </div>
      <div className="preview-body">
        <aside aria-hidden="true">{titles.map(title => <span key={title}>{title}</span>)}</aside>
        <div className="preview-content">
          <div className="preview-stats">
            {['Links', 'Total clicks', 'Active'].map((label, index) => <div key={label}>
              <span>{label}</span>
              <strong className="mono">{[summary?.totalLinks, summary?.totalClicks, summary?.activeLinks][index]?.toLocaleString() ?? '—'}</strong>
            </div>)}
          </div>
          {links ? (
            <div className="preview-activity">
              {!links.loading && !links.error && links.items[0] && (
                <Suspense fallback={<div className="skeleton" aria-label="Loading click activity" />}>
                  <div className="chart-compact"><AnalyticsPanel code={links.items[0].code} chartOnly /></div>
                </Suspense>
              )}
              <strong>Recent links</strong>
              {links.loading && <div className="skeleton" aria-label="Loading links" />}
              {links.error && <button className="btn-g" onClick={links.reload}>Retry loading links</button>}
              {!links.loading && !links.error && (links.items.length ? links.items.slice(0, 3).map(item => (
                <a key={item.code} href={item.shortUrl} target="_blank" rel="noreferrer"><span className="mono">/{item.code}</span><span>{item.clicks} clicks</span></a>
              )) : <p>No links yet.</p>)}
            </div>
          ) : (
            <div className="preview-activity">
              <strong>Click activity</strong>
              <svg className="preview-chart" viewBox="0 0 600 105" preserveAspectRatio="none" aria-hidden="true">
                <path className="chart-grid" d="M0 15H600M0 45H600M0 75H600M0 104H600" />
                <path fill="var(--primary-soft)" d="M0 93 45 79 90 84 135 64 180 70 225 38 270 50 315 33 360 43 405 50 450 23 495 34 540 10 600 18 V104H0Z" />
                <path className="chart-line" d="M0 93 45 79 90 84 135 64 180 70 225 38 270 50 315 33 360 43 405 50 450 23 495 34 540 10 600 18" />
              </svg>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function LivePreview() {
  return <PreviewFrame links={useLinks()} />;
}

function HeroConnectors() {
  return <svg className="hero-connectors" viewBox="0 0 1104 360" aria-hidden="true">
    <path d="M16 76H110Q132 76 132 98V139Q132 160 154 160H206M14 258H80Q104 258 104 282V300Q104 320 124 320H224M1088 82H994Q972 82 972 104V130Q972 152 950 152H900M1090 255H1030Q1008 255 1008 277V296Q1008 318 986 318H890" />
    <circle cx="16" cy="76" r="3" /><circle cx="14" cy="258" r="3" /><circle cx="1088" cy="82" r="3" /><circle cx="1090" cy="255" r="3" />
  </svg>;
}

function Features() {
  return (
    <section className="landing-section" id="features">
      <div className="container">
        <p className="eyebrow">Features</p>
        <h2>Small tool. <em>Sharp</em> edges.</h2>
        <div className="feature-grid">
          <article className="gcard feature-tile feature-slugs">
            <span className="feature-icon" aria-hidden="true">{Ic.link}</span>
            <h3>Custom slugs</h3><p>Give your links a name people can remember.</p>
            <div className="slug-demo mono"><del>{host}/x7k2m</del><span aria-hidden="true">→</span><strong>{host}/launch</strong></div>
          </article>
          <article className="gcard feature-tile feature-qr">
            <span className="feature-icon" aria-hidden="true">{Ic.qr}</span>
            <h3>QR codes</h3><p>Take any link from screen to print.</p>
            <Suspense fallback={<div className="skeleton demo-qr" />}><QRImage url="https://bauna.xyz" className="demo-qr" /></Suspense>
          </article>
          <article className="gcard feature-tile">
            <span className="feature-icon" aria-hidden="true">{Ic.chart}</span>
            <h3>Click analytics</h3><p>See when your links get visits and where those visits came from.</p>
            <div className="mini-bars" aria-hidden="true">{[28, 36, 30, 50, 42, 62, 51, 70, 62, 84, 72, 94].map((height, index) => <i key={height + '-' + index} style={{ height: height + '%', transitionDelay: index * 20 + 'ms' }} />)}</div>
          </article>
          <article className="gcard feature-tile">
            <span className="feature-icon" aria-hidden="true">{Ic.shield}</span>
            <h3>OAuth sign-in</h3><p>Use your existing account to keep your links in one place.</p>
            <div className="provider-demo"><Link to="/login">{Ic.google} Google</Link><Link to="/login">{Ic.github} GitHub</Link></div>
          </article>
        </div>
      </div>
    </section>
  );
}

export function LandingPage({ toast }) {
  const { user } = useAuth();
  const apiExampleOrigin = import.meta.env.DEV ? window.location.origin : 'https://bauna.xyz';

  return (
    <>
      <NavBar />
      <main>
        <section id="shorten" className="hero grid-surface">
          <div className="container hero-inner">
            <HeroConnectors />
            <a className="hero-pill enter" href={GITHUB_URL} target="_blank" rel="noreferrer"><span>Free</span> Open source · Spring Boot + Redis <b aria-hidden="true">→</b></a>
            <h1 className="enter stagger-1">Links, shortened.<br /><em>Possibilities, unlimited.</em></h1>
            <p className="hero-copy enter stagger-2">Create smarter links. Track every click. Share anywhere. All in one beautifully simple URL platform.</p>
            <div className="hero-form enter stagger-3"><Shortener toast={toast} /></div>
          </div>
        </section>

        <section className="landing-section preview-section">
          <div className="container">
            <p className="eyebrow">Dashboard</p>
            <h2>Every link, every click, <em>one view.</em></h2>
            {user ? <LivePreview /> : <PreviewFrame />}
          </div>
        </section>

        <Features />

        <section className="landing-section" id="how-it-works">
          <div className="container">
            <p className="eyebrow">How it works</p>
            <h2>Three steps. <em>About four seconds.</em></h2>
            <ol className="steps">{steps.map(([title, copy], index) => <li key={title}>
              <span className="mono">0{index + 1}</span><h3>{title}</h3><p>{copy}</p>
            </li>)}</ol>
          </div>
        </section>

        <section className="landing-section" id="developers">
          <div className="container developers">
            <div>
              <p className="eyebrow">Developers</p>
              <h2>Open source, <em>top to bottom.</em></h2>
              <p>Built with Spring Boot and Redis. Explore the source or create a short link from your terminal.</p>
              <div className="developer-actions">
                <a className="btn-p" href={GITHUB_URL} target="_blank" rel="noreferrer">{Ic.github} Star on GitHub</a>
                <Link className="btn-g" to="/dashboard">Open dashboard →</Link>
              </div>
            </div>
            <div className="gcard code-card">
              <div className="panel-heading mono"><span>POST</span> /api/v1/urls/shorten</div>
              <pre><code>{'curl -X POST ' + apiExampleOrigin + '/api/v1/urls/shorten \\' + '\n  -H '}<span>'Content-Type: application/json'</span>{' \\' + '\n  -d '}<span>'&#123;"originalUrl":"https://example.com"&#125;'</span></code></pre>
            </div>
          </div>
        </section>

        <section className="landing-section">
          <div className="container">
            <div className="gcard final-cta">
              <span className="feature-icon" aria-hidden="true">✦</span>
              <h2>Your next link <em>deserves better.</em></h2>
              <a className="btn-p" href="#shorten" onClick={() => document.querySelector('.destination-input input')?.focus({ preventScroll: true })}>Shorten a link →</a>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
