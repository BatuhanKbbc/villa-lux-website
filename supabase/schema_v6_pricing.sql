-- ============================================================
-- Villa Lux - Ek Şema: Fiyatlandırma (Sezon Fiyatları, Gün Bazlı
-- Özel Fiyatlar, Temizlik Ücreti)
-- Supabase Dashboard > SQL Editor içine yapıştırıp çalıştırın
-- ============================================================

-- 1) Sezon bazlı fiyatlar (tarih aralığı -> gecelik fiyat)
create table if not exists public.season_prices (
  id uuid primary key default gen_random_uuid(),
  villa_id text not null references public.villas(id) on delete cascade,
  season_name text not null,
  start_date date not null,
  end_date date not null,
  price_per_night_try numeric not null,
  min_stay_days int not null default 1,
  created_at timestamptz not null default now()
);

create index if not exists season_prices_villa_id_idx on public.season_prices(villa_id);

-- 2) Belirli bir güne özel fiyat (sezon fiyatını geçersiz kılar — bayram, özel gün vb.)
create table if not exists public.price_overrides (
  id uuid primary key default gen_random_uuid(),
  villa_id text not null references public.villas(id) on delete cascade,
  override_date date not null,
  price_try numeric not null,
  created_at timestamptz not null default now(),
  unique (villa_id, override_date)
);

create index if not exists price_overrides_villa_id_idx on public.price_overrides(villa_id);

-- 3) Temizlik ücreti (villa başına tek satır)
create table if not exists public.pricing_settings (
  villa_id text primary key references public.villas(id) on delete cascade,
  cleaning_fee_try numeric not null default 0,
  updated_at timestamptz not null default now()
);

-- Başlangıç verisi: mevcut site-config.json'daki 5 sezon
insert into public.season_prices (villa_id, season_name, start_date, end_date, price_per_night_try, min_stay_days)
values
  ('villa-lux', 'Bahar Sezonu (Nisan - Mayıs)', '2026-04-01', '2026-05-31', 6500, 3),
  ('villa-lux', 'Erken Yaz Sezonu (Haziran)', '2026-06-01', '2026-06-30', 9500, 4),
  ('villa-lux', 'Yüksek Yaz Sezonu (Temmuz - Ağustos)', '2026-07-01', '2026-08-31', 13500, 5),
  ('villa-lux', 'Sonbahar Başı Sezonu (Eylül)', '2026-09-01', '2026-09-30', 10000, 4),
  ('villa-lux', 'Sakin Sezon (Ekim - Kasım)', '2026-10-01', '2026-11-30', 7000, 3)
on conflict do nothing;

insert into public.pricing_settings (villa_id, cleaning_fee_try)
values ('villa-lux', 1500)
on conflict (villa_id) do nothing;

-- RLS: herkes okuyabilir, sadece admin (giriş yapmış) yazabilir
alter table public.season_prices enable row level security;
alter table public.price_overrides enable row level security;
alter table public.pricing_settings enable row level security;

create policy "season_prices_public_read" on public.season_prices
  for select using (true);
create policy "season_prices_admin_write" on public.season_prices
  for all using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

create policy "price_overrides_public_read" on public.price_overrides
  for select using (true);
create policy "price_overrides_admin_write" on public.price_overrides
  for all using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

create policy "pricing_settings_public_read" on public.pricing_settings
  for select using (true);
create policy "pricing_settings_admin_write" on public.pricing_settings
  for all using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');
