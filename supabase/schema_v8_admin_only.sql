-- schema_v8_admin_only.sql
-- Yazma yetkisini "giriş yapmış herkes" yerine sadece admin listesindeki hesaplara daraltır.
-- Supabase > SQL Editor'e yapıştırıp "Run" ile çalıştırın. Mevcut veriye dokunmaz.

create schema if not exists private;

create table if not exists private.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

insert into private.admin_users (user_id)
select id from auth.users where email = 'buraya admin e-postası'
on conflict do nothing;

create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from private.admin_users where user_id = (select auth.uid()));
$$;

revoke all on function private.is_admin() from public;
grant usage on schema private to authenticated;
grant execute on function private.is_admin() to authenticated;

alter policy photos_admin_write on public.photos to authenticated using (private.is_admin()) with check (private.is_admin());
alter policy price_overrides_admin_write on public.price_overrides to authenticated using (private.is_admin()) with check (private.is_admin());
alter policy pricing_settings_admin_write on public.pricing_settings to authenticated using (private.is_admin()) with check (private.is_admin());
alter policy promo_popup_admin_write on public.promo_popup to authenticated using (private.is_admin()) with check (private.is_admin());
alter policy reviews_admin_all on public.reviews to authenticated using (private.is_admin()) with check (private.is_admin());
alter policy season_prices_admin_write on public.season_prices to authenticated using (private.is_admin()) with check (private.is_admin());
alter policy site_images_admin_write on public.site_images to authenticated using (private.is_admin()) with check (private.is_admin());
alter policy villas_admin_write on public.villas to authenticated using (private.is_admin()) with check (private.is_admin());

alter policy villa_photos_admin_write on storage.objects to authenticated with check (bucket_id = 'villa-photos' and private.is_admin());
alter policy villa_photos_admin_update on storage.objects to authenticated using (bucket_id = 'villa-photos' and private.is_admin());
alter policy villa_photos_admin_delete on storage.objects to authenticated using (bucket_id = 'villa-photos' and private.is_admin());

-- Kontrol: aşağıdaki sorgu 1 satır (admin hesabı) döndürmeli.
select u.email from private.admin_users a join auth.users u on u.id = a.user_id;
