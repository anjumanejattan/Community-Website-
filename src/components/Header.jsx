import React, { useState } from 'react';
import { useSite } from '../context/SiteContext.jsx';
import { resolveNavigationOrder } from '../services/siteData.js';

const SECTION_NAV_ITEMS = [
  { id: 'about-mission', page: 'about', label: 'About & Mission' },
  { id: 'units-section', page: 'organization', label: 'Karachi Units' },
  { id: 'leadership', page: 'leadership', label: 'Leadership' },
  { id: 'projects', page: 'projects', label: 'Projects' },
  { id: 'activities', page: 'activities', label: 'Activities' },
  { id: 'news-section', page: 'news', label: 'News' },
];

export default function Header() {
  const {
    siteData,
    connected,
    activePage,
    navigateToPage,
    setCertModalOpen,
    openAdmin,
    session,
  } = useSite();
  const [mobileOpen, setMobileOpen] = useState(false);

  const orgName = siteData.settings?.org_name || 'Anjuman-e-Falah-o-Behbood-e-Jattan Karachi';
  const regNo = siteData.settings?.reg_no || 'Regd # 3324';
  const showUnits = siteData.settings?.show_units_section !== false;
  const order = resolveNavigationOrder(siteData.settings?.nav_section_order);

  const orderedSections = order
    .map((id) => SECTION_NAV_ITEMS.find((item) => item.id === id))
    .filter(Boolean)
    .filter((item) => (item.id === 'units-section' ? showUnits : true));

  const tickerItems = (siteData.news || []).filter((n) => n.is_ticker);

  return (
    <>
      <div className="top-ticker">
        <div className="container-wide top-ticker-inner">
          <div className="status-pill">
            <span className={`status-dot ${connected ? '' : 'warn'}`} />
            <span>{connected ? 'Live Cloud Connected' : 'Supabase Ready'}</span>
            <span>|</span>
            <span>{regNo}</span>
          </div>
          <div className="ticker-scroll">
            <div className="ticker-track">
              {tickerItems.length ? (
                [...tickerItems, ...tickerItems].map((item, i) => (
                  <span key={`${item.id}-${i}`}>
                    <strong>[{item.date}]</strong> {item.title}
                  </span>
                ))
              ) : (
                <span>
                  Welcome to {orgName} ({regNo}) — Serving Community &amp; Humanity Across Karachi.
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      <header className="site-header">
        <div className="container-wide header-row">
          <button
            type="button"
            onClick={() => navigateToPage('home')}
            className="brand-link"
            style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', textAlign: 'left' }}
          >
            <div className="brand-mark">
              {siteData.settings?.logo_url ? (
                <img src={siteData.settings.logo_url} alt={orgName} />
              ) : (
                <span className="font-serif-display" style={{ fontWeight: 800 }}>AF</span>
              )}
            </div>
            <div>
              <span className="brand-title">{orgName.replace(' Karachi', '')}</span>
              <span className="brand-sub">Karachi • {regNo}</span>
            </div>
          </button>

          <nav className="desktop-nav" aria-label="Primary Navigation">
            {orderedSections.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateToPage(item.page, item.id)}
                className={`nav-link-btn ${activePage === item.page ? 'active' : ''}`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="header-actions">
            <button
              type="button"
              onClick={() => navigateToPage('membership', 'membership-section')}
              className="btn btn-primary btn-compact"
            >
              Apply
            </button>
            <button
              type="button"
              onClick={() => setCertModalOpen(true)}
              className="btn btn-secondary btn-compact"
            >
              Certificate
            </button>
            <button
              type="button"
              onClick={openAdmin}
              className="btn btn-ghost-dark btn-compact"
            >
              {session ? 'CMS' : 'Admin'}
            </button>
            <button
              type="button"
              className="hamburger-btn"
              aria-label="Toggle menu"
              onClick={() => setMobileOpen((prev) => !prev)}
            >
              ☰
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="mobile-drawer">
            <button
              type="button"
              className="nav-link-btn"
              style={{ textAlign: 'left' }}
              onClick={() => {
                setMobileOpen(false);
                navigateToPage('home');
              }}
            >
              Home
            </button>
            {orderedSections.map((item) => (
              <button
                key={item.id}
                type="button"
                className="nav-link-btn"
                style={{ textAlign: 'left' }}
                onClick={() => {
                  setMobileOpen(false);
                  navigateToPage(item.page, item.id);
                }}
              >
                {item.label}
              </button>
            ))}
          </div>
        )}
      </header>
    </>
  );
}