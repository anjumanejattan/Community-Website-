import React from 'react';
import { useSite } from '../context/SiteContext.jsx';

export default function Footer() {
  const { siteData, navigateToPage, setCertModalOpen, openAdmin } = useSite();
  const s = siteData.settings || {};
  const orgName = s.org_name || 'Anjuman-e-Falah-o-Behbood-e-Jattan Karachi';
  const regNo = s.reg_no || 'Regd # 3324';

  return (
    <footer className="site-footer">
      <div className="container-wide footer-grid">
        <div>
          <h3 className="font-serif-display" style={{ margin: '0 0 0.35rem', fontSize: '1.25rem', color: 'var(--ink-primary)' }}>
            {orgName}
          </h3>
          <div style={{ fontSize: '0.8rem', fontWeight: 800, color: 'var(--accent-bronze)', marginBottom: '0.6rem' }}>
            Government Registered • {regNo}
          </div>
          <p style={{ margin: 0, fontSize: '0.85rem' }}>
            Serving families across Karachi with unity, education, healthcare, and social welfare.
          </p>
        </div>

        <div style={{ fontSize: '0.85rem' }}>
          <div style={{ fontSize: '0.72rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--brand-primary)', marginBottom: '0.6rem' }}>
            Central Secretariat
          </div>
          <div>{s.contact_address || 'Main Shahrah-e-Faisal / Shah Faisal Colony, Karachi'}</div>
          <div>Phone: <strong>{s.contact_phone || '0300-8213324'}</strong></div>
          <div>WhatsApp: <strong>{s.contact_whatsapp || '0300-8213324'}</strong></div>
          <div>Email: <strong>{s.contact_email || 'info@anjumanjattankarachi.org'}</strong></div>
          <div>Hours: <strong>{s.office_hours || 'Mon - Sat: 5:00 PM - 9:00 PM'}</strong></div>
        </div>

        <div style={{ fontSize: '0.85rem', display: 'grid', gap: '0.45rem', alignContent: 'start' }}>
          <div style={{ fontSize: '0.72rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--brand-primary)', marginBottom: '0.15rem' }}>
            Portals &amp; Sections
          </div>
          <button type="button" className="nav-link-btn" style={{ textAlign: 'left', padding: 0 }} onClick={() => navigateToPage('membership', 'membership-section')}>
            Apply for Membership
          </button>
          <button type="button" className="nav-link-btn" style={{ textAlign: 'left', padding: 0 }} onClick={() => setCertModalOpen(true)}>
            Verify / Download Certificate
          </button>
          <button type="button" className="nav-link-btn" style={{ textAlign: 'left', padding: 0 }} onClick={() => navigateToPage('organization', 'units-section')}>
            Karachi Units Directory
          </button>
          <button type="button" className="nav-link-btn" style={{ textAlign: 'left', padding: 0 }} onClick={openAdmin}>
            Secretariat Admin Login
          </button>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="container-wide">
          &copy; 2026 {orgName} ({regNo}). All Rights Reserved.
        </div>
      </div>
    </footer>
  );
}