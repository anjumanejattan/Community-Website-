import React from 'react';
import { SiteProvider, useSite } from './context/SiteContext.jsx';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import { HeroSection, RegistryStatsSection } from './components/HeroAndStats.jsx';
import {
  AboutMissionSection,
  ActivitiesSection,
  LeadershipSection,
  NewsSection,
  ProjectsSection,
  UnitsDirectorySection,
} from './components/PublicSections.jsx';
import { CertificatePortalModal, MembershipSection } from './components/MembershipAndCertificate.jsx';
import { AdminLoginModal, AdminPortalModal } from './components/AdminPortal.jsx';

function PageContent() {
  const { activePage, toast } = useSite();

  return (
    <div className="app-shell">
      <Header />
      <main style={{ flex: 1 }}>
        {activePage === 'home' && (
          <>
            <HeroSection />
            <AboutMissionSection />
            <LeadershipSection homeOnly />
            <RegistryStatsSection />
            <NewsSection limit={2} />
          </>
        )}
        {activePage === 'about' && <AboutMissionSection />}
        {activePage === 'organization' && <UnitsDirectorySection />}
        {activePage === 'leadership' && <LeadershipSection />}
        {activePage === 'projects' && <ProjectsSection />}
        {activePage === 'activities' && <ActivitiesSection />}
        {activePage === 'news' && <NewsSection />}
        {activePage === 'membership' && <MembershipSection />}
      </main>
      <Footer />
      <CertificatePortalModal />
      <AdminLoginModal />
      <AdminPortalModal />
      {toast && (
        <div className="toast-box" role="status">
          {toast}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <SiteProvider>
      <PageContent />
    </SiteProvider>
  );
}