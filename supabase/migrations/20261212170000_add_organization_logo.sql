-- Organization logo storage and settings.
-- Safe to re-run: bucket, column, and policies are created idempotently.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'organization-branding',
  'organization-branding',
  true,
  5242880,
  array['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml']
)
on conflict (id) do update
set public = true,
    file_size_limit = 5242880,
    allowed_mime_types = array['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml'];

alter table public.site_settings
  add column if not exists logo_url text;

drop policy if exists "public view organization logo" on storage.objects;
create policy "public view organization logo"
on storage.objects for select to anon, authenticated
using (bucket_id = 'organization-branding');

drop policy if exists "admin view organization logo objects" on storage.objects;
create policy "admin view organization logo objects"
on storage.objects for select to authenticated
using (
  bucket_id = 'organization-branding'
  and (select auth.jwt()->'app_metadata'->>'role') = 'admin'
);

drop policy if exists "admin upload organization logo" on storage.objects;
create policy "admin upload organization logo"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'organization-branding'
  and (select auth.jwt()->'app_metadata'->>'role') = 'admin'
);

drop policy if exists "admin update organization logo" on storage.objects;
create policy "admin update organization logo"
on storage.objects for update to authenticated
using (
  bucket_id = 'organization-branding'
  and (select auth.jwt()->'app_metadata'->>'role') = 'admin'
)
with check (
  bucket_id = 'organization-branding'
  and (select auth.jwt()->'app_metadata'->>'role') = 'admin'
);

drop policy if exists "admin delete organization logo" on storage.objects;
create policy "admin delete organization logo"
on storage.objects for delete to authenticated
using (
  bucket_id = 'organization-branding'
  and (select auth.jwt()->'app_metadata'->>'role') = 'admin'
);
