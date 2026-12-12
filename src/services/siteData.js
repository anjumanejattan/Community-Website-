import { requireSupabase } from '../lib/supabase.js';

// Public read-only data access for React sections. Database RLS remains the
// authority: this module does not elevate privileges or bypass table policies.
const PUBLIC_TABLES = ['site_settings', 'units', 'leadership', 'news', 'activities', 'projects'];

export async function fetchPublicTable(table) {
  if (!PUBLIC_TABLES.includes(table)) {
    throw new Error(`Table "${table}" is not available through the public site-data service.`);
  }

  const { data, error } = await requireSupabase()
    .from(table)
    .select('*');

  if (error) throw error;
  return data ?? [];
}

export async function fetchPublicSiteData() {
  const entries = await Promise.all(
    PUBLIC_TABLES.map(async (table) => [table, await fetchPublicTable(table)]),
  );
  return Object.fromEntries(entries);
}

// Membership applications contain private personal data. Do not add a public
// membership SELECT helper here. Submit through the dedicated application flow
// and use the existing narrowly scoped certificate-verification RPC.
