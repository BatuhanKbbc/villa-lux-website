-- ============================================================
-- Villa Lux - villa-photos bucket'ının dosya boyutu limitini artır
-- Videolar için varsayılan limit çok düşük olabilir (genelde 50MB).
-- Bunu Supabase SQL Editor'de çalıştırın.
-- ============================================================

update storage.buckets
set file_size_limit = 314572800  -- 300 MB
where id = 'villa-photos';
