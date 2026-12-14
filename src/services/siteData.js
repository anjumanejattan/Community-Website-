import { requireSupabase } from '../lib/supabase.js';

export const DEFAULT_NAV_ORDER = [
  'about-mission',
  'units-section',
  'leadership',
  'projects',
  'activities',
  'news-section',
];

export function resolveNavigationOrder(rawOrder) {
  const valid = Array.isArray(rawOrder)
    ? rawOrder.filter((id) => DEFAULT_NAV_ORDER.includes(id))
    : [];
  return [...new Set([...valid, ...DEFAULT_NAV_ORDER])];
}

export async function fetchAllPublicSiteData() {
  const sb = requireSupabase();
  const [
    settingsRes,
    unitsRes,
    leadersRes,
    unitLeadersRes,
    newsRes,
    activitiesRes,
    projectsRes,
  ] = await Promise.all([
    sb.from('site_settings').select('*').eq('id', 1).maybeSingle(),
    sb.from('units').select('*').order('sort_order', { ascending: true }),
    sb.from('leadership').select('*').order('sort_order', { ascending: true }),
    sb.from('unit_leadership').select('*').order('sort_order', { ascending: true }),
    sb.from('news').select('*').order('date', { ascending: false }),
    sb.from('activities').select('*').order('date', { ascending: false }),
    sb.from('projects').select('*').order('sort_order', { ascending: true }),
  ]);

  for (const res of [
    settingsRes,
    unitsRes,
    leadersRes,
    unitLeadersRes,
    newsRes,
    activitiesRes,
    projectsRes,
  ]) {
    if (res.error) throw res.error;
  }

  return {
    settings: settingsRes.data || {},
    units: unitsRes.data || [],
    leadership: leadersRes.data || [],
    unitLeadership: unitLeadersRes.data || [],
    news: newsRes.data || [],
    activities: activitiesRes.data || [],
    projects: projectsRes.data || [],
  };
}

export async function removePublicStorageFiles(bucket, urls) {
  const sb = requireSupabase();
  const marker = `/storage/v1/object/public/${bucket}/`;
  const paths = [
    ...new Set(
      (urls || [])
        .filter(Boolean)
        .map((url) => {
          try {
            const parsed = new URL(url);
            const idx = parsed.pathname.indexOf(marker);
            if (idx < 0) return null;
            return decodeURIComponent(parsed.pathname.slice(idx + marker.length));
          } catch {
            return null;
          }
        })
        .filter(Boolean),
    ),
  ];

  if (!paths.length) return null;
  const { error } = await sb.storage.from(bucket).remove(paths);
  return error || null;
}