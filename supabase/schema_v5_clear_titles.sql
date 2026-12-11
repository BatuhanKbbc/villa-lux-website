-- ============================================================
-- Villa Lux - Eski fotoğraflardaki dosya-adı başlıklarını temizle
-- (Kod artık yeni fotoğraflara otomatik başlık vermiyor, ama daha önce
-- yüklenenlerde "havuz6", "salon1" gibi başlıklar kalmış olabilir.)
-- Supabase SQL Editor'de çalıştırın.
-- ============================================================

update public.photos
set title_tr = '', title_en = ''
where media_type = 'photo';
