# Siteye yeni villa ekleme

Site çoklu villaya hazır. İkinci villa eklendiğinde şunlar **otomatik** çalışır:

- Villalar bölümünün üstünde villa seçici çıkar (tek villa varken görünmez)
- Her villanın kendi sayfası olur: `/villa/<villa-id>` (sitemap'e ve ön-render'a kendiliğinden eklenir)
- Takvim, fiyatlar, fotoğraflar ve yorumlar seçili villaya göre gelir
- Ana sayfadaki hızlı arama kutusunda villa seçilebilir
- İndirim popup'ı tüm villalar içindeki en düşük gecelik fiyatı gösterir

## Adımlar

### 1. Villa bilgileri — `src/data/villasData.ts`
`VILLAS_DATA` dizisine Villa Lux'un kopyasını ekleyip doldurun:

- `id`: kısa, Türkçe karaktersiz, tireli (ör. `villa-zeytin`). **Sonradan değiştirmeyin** — takvim, fiyat, fotoğraf ve yorumlar bu kimlikle eşleşir.
- `hidden: true` — bilgiler/fotoğraflar hazırlanırken villa sitede görünmez. Hazır olunca bu satırı silin.
- `name`, `subtitle`, `location`, `description`, `bedrooms`, `bathrooms`, `maxGuests`, `poolSize`, mesafeler, `rooms`, `amenityCategories`, `seo` (başlık/açıklama)
- `registrationNumber`: villanın turizm tescil belge no'su (yoksa boş bırakın; rozet gizlenir)
- `featuredImage`: kapak görseli

### 2. Supabase'de villa kaydı
Supabase > SQL Editor:

```sql
insert into public.villas (id, name) values ('villa-zeytin', 'Villa Zeytin');
```

Bundan sonra admin panelindeki villa açılır menülerinde yeni villa görünür.

### 3. Admin panelinden içerik
`/admin` → villa olarak yeni villayı seçin:
- **Fotoğraflar** yükleyin
- **Fiyatlandırma**: sezon fiyatları ve temizlik ücreti

### 4. Airbnb / Booking takvim linkleri (sunucu)
cPanel > Dosya Yöneticisi > **public_html'in bir üst klasöründeki** `ical-config.php` dosyasına yeni villayı ekleyin:

```php
'villa-zeytin' => [
    'airbnb'  => 'https://www.airbnb.com/calendar/ical/....ics?s=....',
    'booking' => 'https://ical.booking.com/v1/export?t=....',
],
```

Linkler gizlidir — GitHub'a, koda veya `site-config.json`'a yazmayın.

### 5. Yayına alma
1. `hidden: true` satırını silin
2. `npm run build`
3. `dist/` içeriğini sunucuya yükleyin (her zamanki gibi)
4. Google Search Console'da sitemap'i yeniden gönderin

### Not: `public/site-config.json`
Bu dosya kod yeniden derlenmeden villa bilgilerini düzenlemek için kullanılabilir. İçinde olmayan villalar `villasData.ts`'ten gelir; yeni villayı oraya eklemek zorunlu değildir.
