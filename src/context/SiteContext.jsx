import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabase.js';
import { fetchAllPublicSiteData } from '../services/siteData.js';

const SiteContext = createContext(null);

const PAGE_HASH_MAP = {
  home: '',
  about: '#about-mission',
  organization: '#units-section',
  leadership: '#leadership',
  projects: '#projects',
  activities: '#activities',
  news: '#news-section',
  membership: '#membership-section',
};

function pageFromHash(hash) {
  const clean = (hash || '').replace(/^#/, '');
  return (
    {
      'about-mission': 'about',
      'units-section': 'organization',
      organization: 'organization',
      leadership: 'leadership',
      projects: 'projects',
      activities: 'activities',
      'news-section': 'news',
      'membership-section': 'membership',
    }[clean] || 'home'
  );
}

export function SiteProvider({ children }) {
  const [siteData, setSiteData] = useState({
    settings: {},
    units: [],
    leadership: [],
    unitLeadership: [],
    news: [],
    activities: [],
    projects: [],
  });
  const [connected, setConnected] = useState(false);
  const [activePage, setActivePage] = useState(() => pageFromHash(window.location.hash));
  const [selectedUnitForApply, setSelectedUnitForApply] = useState('');
  const [session, setSession] = useState(null);
  const [certModalOpen, setCertModalOpen] = useState(false);
  const [certInitialNo, setCertInitialNo] = useState('');
  const [adminLoginOpen, setAdminLoginOpen] = useState(false);
  const [adminPortalOpen, setAdminPortalOpen] = useState(false);
  const [toast, setToast] = useState('');

  const showToast = useCallback((msg) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(''), 4500);
    return () => clearTimeout(t);
  }, [toast]);

  const refreshPublicData = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) {
      setConnected(false);
      return;
    }
    try {
      const next = await fetchAllPublicSiteData();
      setSiteData(next);
      setConnected(true);
    } catch (err) {
      setConnected(false);
      showToast('Could not sync public data: ' + (err.message || 'Network error'));
    }
  }, [showToast]);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return undefined;
    supabase.auth.getSession().then(({ data }) => setSession(data?.session || null));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession || null);
    });
    return () => listener?.subscription?.unsubscribe();
  }, []);

  useEffect(() => {
    refreshPublicData();
    const onFocus = () => refreshPublicData();
    const onVis = () => {
      if (document.visibilityState === 'visible') refreshPublicData();
    };
    const onHash = () => {
      if (window.location.hash.startsWith('#certificate/')) {
        setCertInitialNo(decodeURIComponent(window.location.hash.replace('#certificate/', '').trim()));
        setCertModalOpen(true);
      } else {
        setActivePage(pageFromHash(window.location.hash));
      }
    };

    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('hashchange', onHash);
    onHash();

    if (!isSupabaseConfigured || !supabase) {
      return () => {
        window.removeEventListener('focus', onFocus);
        document.removeEventListener('visibilitychange', onVis);
        window.removeEventListener('hashchange', onHash);
      };
    }

    const channel = supabase
      .channel('react-public-content-sync')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'site_settings' }, refreshPublicData)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'units' }, refreshPublicData)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'leadership' }, refreshPublicData)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'unit_leadership' }, refreshPublicData)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'news' }, refreshPublicData)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'activities' }, refreshPublicData)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'projects' }, refreshPublicData)
      .subscribe();

    return () => {
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('hashchange', onHash);
      supabase.removeChannel(channel);
    };
  }, [refreshPublicData]);

  const navigateToPage = useCallback((pageKey, sectionId) => {
    setActivePage(pageKey);
    const targetHash = sectionId ? `#${sectionId}` : PAGE_HASH_MAP[pageKey] || '';
    history.replaceState(null, '', targetHash || window.location.pathname);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const applyUnderUnit = useCallback(
    (unitName) => {
      setSelectedUnitForApply(unitName);
      navigateToPage('membership', 'membership-section');
    },
    [navigateToPage],
  );

  const openAdmin = useCallback(() => {
    if (session) setAdminPortalOpen(true);
    else setAdminLoginOpen(true);
  }, [session]);

  const value = {
    siteData,
    connected,
    activePage,
    selectedUnitForApply,
    setSelectedUnitForApply,
    session,
    setSession,
    certModalOpen,
    setCertModalOpen,
    certInitialNo,
    setCertInitialNo,
    adminLoginOpen,
    setAdminLoginOpen,
    adminPortalOpen,
    setAdminPortalOpen,
    toast,
    showToast,
    refreshPublicData,
    navigateToPage,
    applyUnderUnit,
    openAdmin,
  };

  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;
}

export function useSite() {
  return useContext(SiteContext);
}