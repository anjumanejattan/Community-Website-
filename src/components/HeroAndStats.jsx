import React from 'react';
import { useSite } from '../context/SiteContext.jsx';

export function HeroSection() {
  const { siteData, navigateToPage, setCertModalOpen } = useSite();
  const s = siteData.settings || {};
  const orgName = s.org_name || 'Anjuman-e-Falah-o-Behbood-e-Jattan Karachi';
  const regNo = s.reg_no || 'Regd # 3324';
  const latestNews = (siteData.news || []).slice(0, 2);

  return (
    <section id="hero-section" className="hero-band">
      <div className="container-wide hero-grid">
        <div>
          <span className="eyebrow">Government Registered Welfare Body • {regNo}</span>
          <h1 className="hero-h1">{orgName}</h1>
          {s.urdu_tagline && (
            <p dir="rtl" className="font-urdu" style={{ color: 'var(--accent-bronze)', fontSize: '1.5rem', margin: '0.25rem 0 0.75rem' }}>
              {s.urdu_tagline}
            </p>
          )}
          <p style={{ maxWidth: '42rem', fontSize: '1rem' }}>
            {s.hero_subtitle ||
              'Uniting Jatt families across Karachi under one dignified banner of brotherhood, education, healthcare, social welfare, and cultural heritage.'}
          </p>

          <div className="quick-links-bar">
            <button
              type="button"
              onClick={() => navigateToPage('membership', 'membership-section')}
              className="btn btn-primary"
              style={{ padding: '0.7rem 1.15rem', fontSize: '0.85rem' }}
            >
              Apply for Official Membership
            </button>
            <button
              type="button"
              onClick={() => setCertModalOpen(true)}
              className="btn btn-secondary"
              style={{ padding: '0.7rem 1.15rem', fontSize: '0.85rem' }}
            >
              Verify / Download Certificate
            </button>
            <button
              type="button"
              onClick={() => navigateToPage('organization', 'units-section')}
              className="btn btn-ghost-dark"
              style={{ padding: '0.7rem 1rem', fontSize: '0.82rem' }}
            >
              Karachi Units ↗
            </button>
            <button
              type="button"
              onClick={() => navigateToPage('projects', 'projects')}
              className="btn btn-ghost-dark"
              style={{ padding: '0.7rem 1rem', fontSize: '0.82rem' }}
            >
              Welfare Projects ↗
            </button>
          </div>
        </div>

        <aside className="card" style={{ padding: '1.35rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-hairline)', paddingBottom: '0.75rem', marginBottom: '1rem' }}>
            <div>
              <span style={{ fontSize: '0.68rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--accent-bronze)' }}>
                Secretariat Desk
              </span>
              <h2 className="font-serif-display" style={{ margin: '0.15rem 0 0', fontSize: '1.3rem', color: 'var(--ink-primary)' }}>
                Latest Announcements
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigateToPage('news', 'news-section')}
              className="nav-link-btn active"
            >
              All News →
            </button>
          </div>

          {latestNews.length ? (
            <div style={{ display: 'grid', gap: '0.9rem' }}>
              {latestNews.map((n) => (
                <article key={n.id} style={{ borderLeft: '3px solid var(--accent-bronze)', paddingLeft: '0.8rem' }}>
                  <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--accent-bronze)' }}>{n.date}</div>
                  <h3 className="font-serif-display" style={{ margin: '0.15rem 0 0.25rem', fontSize: '1rem', color: 'var(--ink-primary)' }}>
                    {n.title}
                  </h3>
                  <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--ink-secondary)' }}>{n.summary}</p>
                </article>
              ))}
            </div>
          ) : (
            <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--ink-muted)' }}>
              Latest announcements will appear here once published in Supabase.
            </p>
          )}
        </aside>
      </div>
    </section>
  );
}

export function RegistryStatsSection() {
  const { siteData } = useSite();
  const regNoDigits = (siteData.settings?.reg_no || '3324').replace(/\D+/g, '') || '3324';

  const stats = [
    { label: 'Karachi Units', value: siteData.units.length },
    { label: 'Cabinet & Unit Leaders', value: siteData.leadership.length + siteData.unitLeadership.length },
    { label: 'Welfare Projects', value: siteData.projects.length },
    { label: 'Registration No.', value: regNoDigits },
  ];

  return (
    <section id="registry-stats" className="section-band white" style={{ paddingBlock: '2.5rem' }}>
      <div className="container-wide">
        <div className="card">
          <div className="grid-4" style={{ textAlign: 'center' }}>
            {stats.map((st) => (
              <div key={st.label} style={{ padding: '0.5rem' }}>
                <div className="font-serif-display" style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--brand-primary)' }}>
                  {st.value}
                </div>
                <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--ink-muted)', marginTop: '0.2rem' }}>
                  {st.label}
                </div>
              </div>
            ))}
          </div>
          <p style={{ margin: '1rem 0 0', fontSize: '0.78rem', color: 'var(--ink-muted)', textAlign: 'center' }}>
            All memberships undergo two-reference unit verification by our Central Executive Committee before digital certificate issuance.
          </p>
        </div>
      </div>
    </section>
  );
}