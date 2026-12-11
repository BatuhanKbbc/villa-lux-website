-- ============================================================
-- Villa Lux - Ek Şema: Yorumlar (Reviews) ve Kapak Görseli
-- Supabase Dashboard > SQL Editor içine yapıştırıp çalıştırın
-- (Bu, önceki schema.sql'e EK bir dosyadır, onun yerine geçmez)
-- ============================================================

-- 1) Yorumlar tablosu
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  villa_id text not null references public.villas(id) on delete cascade,
  guest_name text not null,
  city text,
  stay_type text,
  rating int not null check (rating between 1 and 5),
  comment text not null,
  verified boolean not null default false,  -- admin onaylayana kadar sitede görünmez
  created_at timestamptz not null default now()
);

create index if not exists reviews_villa_id_idx on public.reviews(villa_id);
create index if not exists reviews_verified_idx on public.reviews(verified);

alter table public.reviews enable row level security;

-- Herkes SADECE onaylanmış yorumları görebilir
create policy "reviews_public_read" on public.reviews
  for select using (verified = true);

-- Ziyaretçiler yeni yorum GÖNDEREBİLİR, ama sadece onaysız (verified=false) olarak
create policy "reviews_public_insert" on public.reviews
  for insert with check (verified = false);

-- Admin (giriş yapmış) her şeyi görebilir, onaylayabilir, silebilir
create policy "reviews_admin_all" on public.reviews
  for all using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

-- 2) Site görselleri (ana sayfa kapak fotoğrafı gibi tekil görseller için)
create table if not exists public.site_images (
  key text primary key,        -- örn: 'hero_background'
  storage_path text not null,
  updated_at timestamptz not null default now()
);

alter table public.site_images enable row level security;

create policy "site_images_public_read" on public.site_images
  for select using (true);

create policy "site_images_admin_write" on public.site_images
  for all using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');
