
-- Jay Ambe Profile media backend (Supabase)
-- Run this entire file in Supabase > SQL Editor after creating your project.
-- Then create your admin user in Authentication > Users and run the one-line
-- INSERT at the bottom with the exact admin email.

create extension if not exists pgcrypto;

create table if not exists public.catalog_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.catalog_admins enable row level security;
revoke all on table public.catalog_admins from anon, authenticated;
grant select on table public.catalog_admins to authenticated;
drop policy if exists "Admins can view own admin record" on public.catalog_admins;
create policy "Admins can view own admin record"
on public.catalog_admins for select to authenticated
using (user_id = auth.uid());

create or replace function public.is_catalog_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.catalog_admins where user_id = auth.uid()
  );
$$;
revoke all on function public.is_catalog_admin() from public;
grant execute on function public.is_catalog_admin() to anon, authenticated;

create table if not exists public.catalog_items (
  id uuid primary key default gen_random_uuid(),
  item_type text not null check (item_type in ('product','gallery')),
  category text not null,
  name text not null,
  code text not null default '',
  size text not null default '',
  colors text not null default '',
  image_url text not null,
  storage_path text not null default '',
  active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);
alter table public.catalog_items enable row level security;
grant select on table public.catalog_items to anon, authenticated;
grant insert, update, delete on table public.catalog_items to authenticated;
drop policy if exists "Public can read active catalogue items" on public.catalog_items;
create policy "Public can read active catalogue items"
on public.catalog_items for select to anon, authenticated
using (active = true or public.is_catalog_admin());
drop policy if exists "Admins can insert catalogue items" on public.catalog_items;
create policy "Admins can insert catalogue items"
on public.catalog_items for insert to authenticated
with check (public.is_catalog_admin());
drop policy if exists "Admins can update catalogue items" on public.catalog_items;
create policy "Admins can update catalogue items"
on public.catalog_items for update to authenticated
using (public.is_catalog_admin()) with check (public.is_catalog_admin());
drop policy if exists "Admins can delete catalogue items" on public.catalog_items;
create policy "Admins can delete catalogue items"
on public.catalog_items for delete to authenticated
using (public.is_catalog_admin());

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('jmb-media', 'jmb-media', true, 10485760, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update
set public = true, file_size_limit = 10485760,
    allowed_mime_types = array['image/jpeg','image/png','image/webp'];

drop policy if exists "Public can view JMB media" on storage.objects;
drop policy if exists "Admins can view JMB media" on storage.objects;
create policy "Admins can view JMB media"
on storage.objects for select to authenticated
using (bucket_id = 'jmb-media' and public.is_catalog_admin());
drop policy if exists "Admins can upload JMB media" on storage.objects;
create policy "Admins can upload JMB media"
on storage.objects for insert to authenticated
with check (bucket_id = 'jmb-media' and public.is_catalog_admin());
drop policy if exists "Admins can update JMB media" on storage.objects;
create policy "Admins can update JMB media"
on storage.objects for update to authenticated
using (bucket_id = 'jmb-media' and public.is_catalog_admin())
with check (bucket_id = 'jmb-media' and public.is_catalog_admin());
drop policy if exists "Admins can delete JMB media" on storage.objects;
create policy "Admins can delete JMB media"
on storage.objects for delete to authenticated
using (bucket_id = 'jmb-media' and public.is_catalog_admin());

-- After creating your admin user in Supabase Authentication > Users,
-- replace this email and run the line:
-- insert into public.catalog_admins(user_id)
-- select id from auth.users where email = 'YOUR_ADMIN_EMAIL';

-- Per-product image replacement. Public site reads these overrides by product code.
create table if not exists public.product_image_overrides (
  code text primary key,
  image_url text not null,
  storage_path text not null default '',
  updated_at timestamptz not null default now()
);
alter table public.product_image_overrides enable row level security;
grant select on table public.product_image_overrides to anon, authenticated;
grant insert, update, delete on table public.product_image_overrides to authenticated;
drop policy if exists "Public can read product image overrides" on public.product_image_overrides;
create policy "Public can read product image overrides"
on public.product_image_overrides for select to anon, authenticated
using (true);
drop policy if exists "Admins can replace product images" on public.product_image_overrides;
create policy "Admins can replace product images"
on public.product_image_overrides for insert to authenticated
with check (public.is_catalog_admin());
drop policy if exists "Admins can update product image overrides" on public.product_image_overrides;
create policy "Admins can update product image overrides"
on public.product_image_overrides for update to authenticated
using (public.is_catalog_admin()) with check (public.is_catalog_admin());
drop policy if exists "Admins can delete product image overrides" on public.product_image_overrides;
create policy "Admins can delete product image overrides"
on public.product_image_overrides for delete to authenticated
using (public.is_catalog_admin());

-- Replace a broken or expired image in the original static gallery, retaining its position/title.
create table if not exists public.gallery_image_overrides (
  source_url text primary key,
  image_url text not null,
  storage_path text not null default '',
  updated_at timestamptz not null default now()
);
alter table public.gallery_image_overrides enable row level security;
grant select on table public.gallery_image_overrides to anon, authenticated;
grant insert, update, delete on table public.gallery_image_overrides to authenticated;
drop policy if exists "Public can read gallery image overrides" on public.gallery_image_overrides;
create policy "Public can read gallery image overrides"
on public.gallery_image_overrides for select to anon, authenticated using (true);
drop policy if exists "Admins can add gallery image overrides" on public.gallery_image_overrides;
create policy "Admins can add gallery image overrides"
on public.gallery_image_overrides for insert to authenticated with check (public.is_catalog_admin());
drop policy if exists "Admins can update gallery image overrides" on public.gallery_image_overrides;
create policy "Admins can update gallery image overrides"
on public.gallery_image_overrides for update to authenticated
using (public.is_catalog_admin()) with check (public.is_catalog_admin());
drop policy if exists "Admins can delete gallery image overrides" on public.gallery_image_overrides;
create policy "Admins can delete gallery image overrides"
on public.gallery_image_overrides for delete to authenticated using (public.is_catalog_admin());
