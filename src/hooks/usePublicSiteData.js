import { useCallback, useEffect, useState } from 'react';
import { fetchPublicSiteData } from '../services/siteData.js';
import { isSupabaseConfigured, supabase } from '../lib/supabase.js';

const PUBLIC_TABLES = ['site_settings', 'units', 'leadership', 'news', 'activities', 'projects'];

export function usePublicSiteData() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      setError('Supabase environment variables are not configured.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      setData(await fetchPublicSiteData());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load public website data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    const load = async () => {
      if (!isSupabaseConfigured) {
        if (active) {
          setLoading(false);
          setError('Supabase environment variables are not configured.');
        }
        return;
      }

      if (active) {
        setLoading(true);
        setError('');
      }

      try {
        const nextData = await fetchPublicSiteData();
        if (active) setData(nextData);
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : 'Unable to load public website data.');
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    load();

    if (!supabase) return () => { active = false; };

    // Keep converted React sections in sync with the same public tables used
    // by the existing site. RLS remains enforced by Supabase on every read.
    const channel = supabase
      .channel('react-public-site-data')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'site_settings' }, load)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'units' }, load)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'leadership' }, load)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'news' }, load)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'activities' }, load)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'projects' }, load)
      .subscribe();

    return () => {
      active = false;
      supabase.removeChannel(channel);
    };
  }, []);

  return { data, loading, error, refresh };
}
