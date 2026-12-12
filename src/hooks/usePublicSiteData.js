import { useCallback, useEffect, useState } from 'react';
import { fetchPublicSiteData } from '../services/siteData.js';
import { isSupabaseConfigured } from '../lib/supabase.js';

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
    refresh();
  }, [refresh]);

  return { data, loading, error, refresh };
}
