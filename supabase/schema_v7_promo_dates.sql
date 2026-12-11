-- ============================================================
-- Villa Lux - İndirim Popup'ına tarih aralığı ve min. gece ekle
-- Supabase Dashboard > SQL Editor içine yapıştırıp çalıştırın
-- ============================================================

alter table public.promo_popup
  add column if not exists valid_from date,
  add column if not exists valid_until date,
  add column if not exists min_nights int;
