-- ============================================================
-- Villa Lux - Supabase Şema Kurulumu
-- Supabase Dashboard > SQL Editor içine yapıştırıp çalıştırın
-- ============================================================

-- 1) Fotoğraf kategorileri (sabit liste, sitedeki galeri filtreleriyle eşleşir)
create type room_category as enum (
  'pool', 'living', 'kitchen', 'bedroom', 'spa', 'outdoor', 'bathroom', 'video'
);

-- 2) Villalar tablosu
create table if not exists public.villas (
  id text primary key,              -- örn: 'villa-lux' (site-config.json'daki id ile aynı)
  name text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3) Fotoğraflar tablosu
create table if not exists public.photos (
  id uuid primary key default gen_random_uuid(),
  villa_id text not null references public.villas(id) on delete cascade,
  category room_category not null,
  storage_path text not null,       -- Storage bucket içindeki dosya yolu
  title_tr text not null default '',
  title_en text not null default '',
  description_tr text,
  description_en text,
  sort_order int not null default 0,
  media_type text not null default 'photo' check (media_type in ('photo','video')),
  created_at timestamptz not null default now()
);

create index if not exists photos_villa_id_idx on public.photos(villa_id);
create index if not exists photos_category_idx on public.photos(category);

-- 4) Otomatik updated_at güncellemesi
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists villas_set_updated_at on public.villas;
create trigger villas_set_updated_at
  before update on public.villas
  for each row execute function public.set_updated_at();

-- 5) Row Level Security: herkes okuyabilir, sadece giriş yapmış admin yazabilir
alter table public.villas enable row level security;
alter table public.photos enable row level security;

create policy "villas_public_read" on public.villas
  for select using (true);

create policy "villas_admin_write" on public.villas
  for all using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

create policy "photos_public_read" on public.photos
  for select using (true);

create policy "photos_admin_write" on public.photos
  for all using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

-- 6) Başlangıç villası
insert into public.villas (id, name) values ('villa-lux', 'Villa Lux')
on conflict (id) do nothing;

-- 7) Storage bucket: fotoğraflar (herkese açık okunur)
insert into storage.buckets (id, name, public)
values ('villa-photos', 'villa-photos', true)
on conflict (id) do nothing;

create policy "villa_photos_public_read" on storage.objects
  for select using (bucket_id = 'villa-photos');

create policy "villa_photos_admin_write" on storage.objects
  for insert with check (bucket_id = 'villa-photos' and auth.role() = 'authenticated');

create policy "villa_photos_admin_update" on storage.objects
  for update using (bucket_id = 'villa-photos' and auth.role() = 'authenticated');

create policy "villa_photos_admin_delete" on storage.objects
  for delete using (bucket_id = 'villa-photos' and auth.role() = 'authenticated');
