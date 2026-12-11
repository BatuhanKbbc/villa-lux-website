-- ============================================================
-- Villa Lux - Ek Şema: İndirim Popup'ı
-- Supabase Dashboard > SQL Editor içine yapıştırıp çalıştırın
-- ============================================================

create table if not exists public.promo_popup (
  id text primary key default 'main',
  enabled boolean not null default false,
  discount_percent int,
  headline text not null default '',
  message text not null default '',
  cta_text text not null default 'Hemen Rezervasyon Yap',
  updated_at timestamptz not null default now()
);

insert into public.promo_popup (id) values ('main')
on conflict (id) do nothing;

alter table public.promo_popup enable row level security;

-- Herkes okuyabilir (popup'ın aktif olup olmadığını görmek için)
create policy "promo_popup_public_read" on public.promo_popup
  for select using (true);

-- Sadece admin (giriş yapmış) düzenleyebilir
create policy "promo_popup_admin_write" on public.promo_popup
  for all using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');
