# Çalışma düzeni: Beyin + İşçi

Bu projede kota tasarrufu için iş bölümü var:

- **Sen (ana model, beyin):** Planı çıkar, kararları ver, kodu düzenle ve sonucu kontrol et.
- **`isci` alt-ajanı (Haiku):** Çok dosya okuma, kod tabanında arama, "X nerede/nasıl çalışıyor" araştırması, klasör/dosya özetleri ve uzun taslak metinler (README, ürün/SEO açıklamaları, sosyal medya metni).

Kurallar:
- 3'ten fazla dosyayı okuman ya da geniş bir arama yapman gerekiyorsa önce işi `isci` alt-ajanına ver, sen onun özetiyle devam et.
- Tek bir dosyada küçük, hedefli bir değişiklik için `isci`'yi çağırma; doğrudan yap.
- `isci`'nin raporuna körü körüne güvenme: düzenleyeceğin satırları kendin okuyup doğrula.
- Kullanıcıyla Türkçe konuş.
- Gizli dosyaları (`.env`, `keys.json`, API anahtarları) gerekmedikçe okuma ve içeriklerini asla yanıta yazma.
