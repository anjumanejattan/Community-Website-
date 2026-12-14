import React, { useState } from 'react';
import { useSite } from '../context/SiteContext.jsx';

export function AboutMissionSection() {
  const { siteData } = useSite();
  const s = siteData.settings || {};

  return (
    <section id="about-mission" className="section-band white">
      <div className="container-wide">
        <div style={{ textAlign: 'center', maxWidth: '44rem', margin: '0 auto 2.5rem' }}>
          <span className="eyebrow">Identity &amp; Purpose</span>
          <h2 className="section-title">About Us &amp; Our Mission</h2>
        </div>

        <div className="grid-2">
          <div className="card">
            <h3 className="font-serif-display" style={{ margin: '0 0 0.75rem', fontSize: '1.4rem', color: 'var(--ink-primary)' }}>
              Who We Are
            </h3>
            <p style={{ margin: 0 }}>
              {s.about_text ||
                'Anjuman-e-Falah-o-Behbood-e-Jattan Karachi (Regd # 3324) is a non-political, registered community welfare organization dedicated to uniting Jatt families living across all towns and districts of Karachi.'}
            </p>
          </div>

          <div className="card" style={{ background: 'var(--bg-subtle)' }}>
            <h3 className="font-serif-display" style={{ margin: '0 0 0.75rem', fontSize: '1.4rem', color: 'var(--brand-primary)' }}>
              Our Core Mission
            </h3>
            <p style={{ margin: 0 }}>
              {s.mission_text ||
                'To promote brotherhood, provide educational scholarships to deserving students, arrange medical relief camps, support families in times of need, and preserve our noble heritage in Karachi.'}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export function UnitsDirectorySection() {
  const { siteData, applyUnderUnit } = useSite();
  const [query, setQuery] = useState('');

  if (siteData.settings?.show_units_section === false) return null;

  const filtered = (siteData.units || []).filter((u) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return [u.name, u.code, u.area, u.incharge, u.general_secretary]
      .filter(Boolean)
      .some((v) => v.toLowerCase().includes(q));
  });

  return (
    <section id="units-section" className="section-band alt">
      <div className="container-wide">
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: '1rem', marginBottom: '2rem' }}>
          <div>
            <span className="eyebrow">Our Local Network</span>
            <h2 className="section-title">Karachi Organizational Units</h2>
            <p className="section-subtitle">
              Locate your neighborhood unit in Karachi, view unit leadership, or apply directly under your local unit.
            </p>
          </div>
          <div style={{ width: '100%', maxWidth: '20rem' }}>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search unit, area, or in-charge..."
              className="input-control"
            />
          </div>
        </div>

        <div className="grid-3">
          {filtered.length ? (
            filtered.map((u) => {
              const leaders = (siteData.unitLeadership || []).filter((l) => l.unit_id === u.id);
              const cleanPhone = (u.phone || '').replace(/[^0-9]/g, '').replace(/^0/, '92');
              const waHref = cleanPhone
                ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(`Assalam-o-Alaikum ${u.incharge}, contacting regarding ${u.name}.`)}`
                : '';

              return (
                <div key={u.id} className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1.1rem' }}>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', marginBottom: '0.6rem' }}>
                      <span className="eyebrow">{u.code}</span>
                      <span style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--brand-primary)' }}>Official Unit</span>
                    </div>
                    <h3 className="font-serif-display" style={{ margin: '0 0 0.45rem', fontSize: '1.25rem', color: 'var(--ink-primary)' }}>
                      {u.name}
                    </h3>
                    <p style={{ margin: '0 0 0.75rem', fontSize: '0.84rem' }}>
                      <strong>Area:</strong> {u.area}
                    </p>
                    <div style={{ background: 'var(--bg-canvas)', border: '1px solid var(--border-hairline)', borderRadius: '10px', padding: '0.75rem', fontSize: '0.8rem' }}>
                      <div><strong>In-Charge:</strong> {u.incharge}</div>
                      {u.general_secretary && <div><strong>Secretary:</strong> {u.general_secretary}</div>}
                      {u.office_address && <div><strong>Office:</strong> {u.office_address}</div>}
                    </div>
                    {u.description && (
                      <p style={{ margin: '0.65rem 0 0', fontSize: '0.8rem', color: 'var(--ink-muted)' }}>{u.description}</p>
                    )}

                    {leaders.length > 0 && (
                      <div style={{ marginTop: '0.85rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border-hairline)' }}>
                        <div style={{ fontSize: '0.72rem', fontWeight: 800, textTransform: 'uppercase', color: 'var(--brand-primary)', marginBottom: '0.45rem' }}>
                          Unit Leadership
                        </div>
                        <div style={{ display: 'grid', gap: '0.5rem' }}>
                          {leaders.map((ul) => (
                            <div key={ul.id} style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                              <img
                                src={ul.photo_url || 'https://placehold.co/80x80/e6efed/164e4b?text=UL'}
                                alt={ul.name}
                                style={{ width: '36px', height: '36px', borderRadius: '999px', objectFit: 'cover' }}
                              />
                              <div style={{ fontSize: '0.78rem' }}>
                                <div style={{ fontWeight: 700, color: 'var(--ink-primary)' }}>{ul.name}</div>
                                <div style={{ color: 'var(--ink-muted)' }}>{ul.role}</div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button
                      type="button"
                      onClick={() => applyUnderUnit(u.name)}
                      className="btn btn-primary btn-compact"
                      style={{ flex: 1, paddingBlock: '0.6rem' }}
                    >
                      Apply Under Unit
                    </button>
                    {waHref && (
                      <a
                        href={waHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-secondary btn-compact"
                        style={{ paddingBlock: '0.6rem' }}
                      >
                        WhatsApp
                      </a>
                    )}
                  </div>
                </div>
              );
            })
          ) : (
            <p style={{ gridColumn: '1 / -1', textAlign: 'center', color: 'var(--ink-muted)' }}>
              No Karachi units found in database or matching your search.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

export function LeadershipSection({ homeOnly = false }) {
  const { siteData } = useSite();
  const list = homeOnly
    ? (siteData.leadership || []).filter((l) => l.show_on_home)
    : siteData.leadership || [];

  return (
    <section id="leadership" className="section-band">
      <div className="container-wide">
        <div style={{ textAlign: 'center', maxWidth: '44rem', margin: '0 auto 2.5rem' }}>
          <span className="eyebrow">Executive Leadership</span>
          <h2 className="section-title">Our Leadership</h2>
          <p className="section-subtitle">
            Office bearers guiding governance, community welfare, and unit coordination across Karachi.
          </p>
        </div>

        <div className="grid-4">
          {list.length ? (
            list.map((leader) => (
              <article key={leader.id} className="card" style={{ padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                <div style={{ aspectRatio: '1 / 1', background: 'var(--bg-subtle)', overflow: 'hidden' }}>
                  <img
                    src={leader.photo_url || `https://placehold.co/400x400/e6efed/164e4b?text=${encodeURIComponent(leader.name)}`}
                    alt={leader.name}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                </div>
                <div style={{ padding: '1.15rem', flex: 1 }}>
                  <div style={{ fontSize: '0.72rem', fontWeight: 800, textTransform: 'uppercase', color: 'var(--accent-bronze)' }}>
                    {leader.role}
                  </div>
                  {leader.urdu_role && (
                    <div dir="rtl" className="font-urdu" style={{ fontSize: '0.9rem', color: 'var(--brand-primary)' }}>
                      {leader.urdu_role}
                    </div>
                  )}
                  <h3 className="font-serif-display" style={{ margin: '0.25rem 0', fontSize: '1.15rem', color: 'var(--ink-primary)' }}>
                    {leader.name}
                  </h3>
                  {leader.sub_cast && (
                    <span style={{ display: 'inline-block', fontSize: '0.72rem', fontWeight: 700, color: 'var(--ink-secondary)', background: 'var(--bg-subtle)', padding: '0.15rem 0.55rem', borderRadius: '999px' }}>
                      Gotra: {leader.sub_cast}
                    </span>
                  )}
                  {leader.bio && <p style={{ margin: '0.6rem 0 0', fontSize: '0.82rem' }}>{leader.bio}</p>}
                </div>
              </article>
            ))
          ) : (
            <p style={{ gridColumn: '1 / -1', textAlign: 'center', color: 'var(--ink-muted)' }}>
              Leadership profiles will appear here once published in Supabase.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

export function ProjectsSection() {
  const { siteData } = useSite();
  const [category, setCategory] = useState('All');
  const categories = ['All', 'Education', 'Healthcare', 'Welfare', 'Culture'];

  const filtered =
    category === 'All'
      ? siteData.projects || []
      : (siteData.projects || []).filter((p) => (p.category || '').toLowerCase() === category.toLowerCase());

  return (
    <section id="projects" className="section-band alt">
      <div className="container-wide">
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: '1rem', marginBottom: '2rem' }}>
          <div>
            <span className="eyebrow">Community Welfare</span>
            <h2 className="section-title">Our Welfare Programmes</h2>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`btn btn-compact ${category === cat ? 'btn-primary' : 'btn-secondary'}`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid-3">
          {filtered.length ? (
            filtered.map((p) => (
              <article key={p.id} className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', marginBottom: '0.65rem' }}>
                  <span className="eyebrow">{p.category}</span>
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--brand-primary)' }}>{p.status || 'Active'}</span>
                </div>
                <h3 className="font-serif-display" style={{ margin: '0 0 0.5rem', fontSize: '1.25rem', color: 'var(--ink-primary)' }}>
                  {p.title}
                </h3>
                <p style={{ margin: 0, fontSize: '0.88rem' }}>{p.description}</p>
                {p.impact_stat && (
                  <div style={{ marginTop: '1rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border-hairline)', fontSize: '0.8rem', fontWeight: 800, color: 'var(--accent-bronze)' }}>
                    Impact: {p.impact_stat}
                  </div>
                )}
              </article>
            ))
          ) : (
            <p style={{ gridColumn: '1 / -1', textAlign: 'center', color: 'var(--ink-muted)' }}>
              No welfare programmes found in this category.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

export function ActivitiesSection() {
  const { siteData } = useSite();
  const [selectedActivity, setSelectedActivity] = useState(null);

  return (
    <section id="activities" className="section-band white">
      <div className="container-wide">
        <div style={{ textAlign: 'center', maxWidth: '44rem', margin: '0 auto 2.5rem' }}>
          <span className="eyebrow">Events &amp; Gatherings</span>
          <h2 className="section-title">Community in Action</h2>
        </div>

        <div className="grid-3">
          {(siteData.activities || []).length ? (
            siteData.activities.map((act) => {
              const photos = Array.isArray(act.photos) ? act.photos : [];
              const cover = photos[0] || `https://placehold.co/800x500/e6efed/164e4b?text=${encodeURIComponent(act.category || 'Event')}`;
              return (
                <article key={act.id} className="card" style={{ padding: 0, overflow: 'hidden' }}>
                  <div
                    onClick={() => setSelectedActivity(act)}
                    style={{ height: '210px', cursor: 'pointer', position: 'relative', background: 'var(--bg-subtle)' }}
                  >
                    <img src={cover} alt={act.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    {photos.length > 1 && (
                      <span style={{ position: 'absolute', bottom: '0.65rem', right: '0.65rem', background: 'rgba(16,28,32,0.78)', color: '#fff', fontSize: '0.72rem', fontWeight: 700, padding: '0.2rem 0.55rem', borderRadius: '6px' }}>
                        +{photos.length - 1} Photos
                      </span>
                    )}
                  </div>
                  <div style={{ padding: '1.25rem' }}>
                    <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent-bronze)' }}>
                      {act.date} {act.location ? `• ${act.location}` : ''}
                    </div>
                    <h3 className="font-serif-display" style={{ margin: '0.25rem 0 0.45rem', fontSize: '1.15rem', color: 'var(--ink-primary)' }}>
                      {act.title}
                    </h3>
                    <p style={{ margin: '0 0 0.85rem', fontSize: '0.85rem' }}>{act.description}</p>
                    <button type="button" onClick={() => setSelectedActivity(act)} className="nav-link-btn active">
                      View Event Gallery →
                    </button>
                  </div>
                </article>
              );
            })
          ) : (
            <p style={{ gridColumn: '1 / -1', textAlign: 'center', color: 'var(--ink-muted)' }}>
              Community activities and event photos will appear here once published.
            </p>
          )}
        </div>

        {selectedActivity && (
          <div className="modal-backdrop" onClick={() => setSelectedActivity(null)}>
            <div className="modal-card" style={{ maxWidth: '820px' }} onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <div>
                  <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase' }}>{selectedActivity.category}</div>
                  <h3 className="font-serif-display" style={{ margin: 0, fontSize: '1.25rem' }}>{selectedActivity.title}</h3>
                </div>
                <button type="button" className="btn btn-compact btn-secondary" onClick={() => setSelectedActivity(null)}>Close</button>
              </div>
              <div style={{ padding: '1.5rem' }}>
                <p style={{ marginTop: 0, fontSize: '0.82rem', color: 'var(--ink-muted)' }}>
                  {selectedActivity.date} {selectedActivity.location ? `• ${selectedActivity.location}` : ''}
                </p>
                <p>{selectedActivity.description}</p>
                <div className="grid-2" style={{ marginTop: '1rem' }}>
                  {(selectedActivity.photos || []).map((url, idx) => (
                    <img key={idx} src={url} alt={`${selectedActivity.title} ${idx + 1}`} style={{ width: '100%', height: '240px', objectFit: 'cover', borderRadius: '10px' }} />
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export function NewsSection({ limit = null }) {
  const { siteData } = useSite();
  const items = limit ? (siteData.news || []).slice(0, limit) : siteData.news || [];

  return (
    <section id="news-section" className="section-band alt">
      <div className="container-wide">
        <div style={{ marginBottom: '2rem' }}>
          <span className="eyebrow">Latest Updates</span>
          <h2 className="section-title">News &amp; Announcements</h2>
        </div>

        <div className="grid-3">
          {items.length ? (
            items.map((n) => (
              <article key={n.id} className="card">
                <span className="eyebrow">{n.date}</span>
                <h3 className="font-serif-display" style={{ margin: '0.6rem 0 0.35rem', fontSize: '1.2rem', color: 'var(--ink-primary)' }}>
                  {n.title}
                </h3>
                {n.title_urdu && (
                  <p dir="rtl" className="font-urdu" style={{ margin: '0 0 0.4rem', fontSize: '1rem', color: 'var(--brand-primary)' }}>
                    {n.title_urdu}
                  </p>
                )}
                <p style={{ margin: 0, fontSize: '0.88rem' }}>{n.summary}</p>
              </article>
            ))
          ) : (
            <p style={{ gridColumn: '1 / -1', color: 'var(--ink-muted)' }}>No announcements posted yet.</p>
          )}
        </div>
      </div>
    </section>
  );
}