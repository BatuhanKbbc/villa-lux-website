---
name: Villa Lux tasarım sistemi
description: Fethiye/Seydikemer'de özel havuzlu lüks villa kiralama sitesi (luxgrouptr.com). Fotoğraf öne çıkar, arayüz geri çekilir. Tek vurgu rengi altın (amber), başlıklarda Playfair Display serif, gövdede Plus Jakarta Sans. Koyu ve açık tema birlikte çalışır.
references:
  - Airbnb (VoltAgent/awesome-design-md): fotoğraf öncelikli ilan düzeni, yapışkan rezervasyon kartı, tek gölge seviyesi, 48px dokunma hedefleri
  - Saint Laurent (VoltAgent/awesome-design-md): lüks sadelik, arayüzün fotoğrafın arkasına çekilmesi

colors:
  gold: "#f59e0b"          # amber-500 — TEK vurgu rengi: birincil butonlar, seçili tarih, ikon vurguları
  gold-strong: "#d97706"   # amber-600 — açık temada altın metin, butonun basılı hali
  gold-soft: "#fbbf24"     # amber-400 — koyu temada altın metin ve hover
  logo-sun: "#C5A059"      # logodaki güneş (Lux Group "Kemer & Ufuk"); logo dışında kullanma
  logo-cream: "#F6F1E7"    # logo kemeri ve yazısı, koyu zemin
  logo-olive: "#3E4A2F"    # logo kemeri ve yazısı, açık zemin
  canvas-dark: "#0a0a0a"   # neutral-950 — koyu tema zemini
  surface-dark: "#171717"  # neutral-900 — koyu tema kartları
  border-dark: "#262626"   # neutral-800 — koyu tema çizgileri
  canvas-light: "#ffffff"
  surface-light: "#f5f5f5" # neutral-100
  border-light: "#e5e5e5"  # neutral-200
  ink: "#171717"           # açık temada metin (saf siyah değil)
  ink-inverse: "#f5f5f5"   # koyu temada metin
  muted: "#737373"         # neutral-500 — ikincil metin
  success: "#10b981"       # emerald-500 — yalnızca "müsait", onay, WhatsApp durumu
  scrim: "rgba(0,0,0,0.6)" # modal ve popup arka planı

typography:
  display: { fontFamily: "Playfair Display", weight: 600-700, use: "h1-h3, villa adı, bölüm başlıkları, takvim ay adı" }
  display-italic: { fontFamily: "Playfair Display", style: italic, weight: 400, use: "tek kelimelik vurgu, slogan" }
  body: { fontFamily: "Plus Jakarta Sans", weight: 400-500, size: 16px, lineHeight: 1.6 }
  label: { fontFamily: "Plus Jakarta Sans", weight: 600, size: 12-13px, letterSpacing: "0.12em", transform: uppercase, use: "bölüm üst etiketleri (ör. GALERİ, YORUMLAR)" }
  button: { fontFamily: "Plus Jakarta Sans", weight: 600, size: 15-16px }

rounded:
  sm: 8px      # rounded-lg — input, küçük rozet
  md: 16px     # rounded-2xl — kartlar, fotoğraflar, rezervasyon kartı
  lg: 24px     # rounded-3xl — yalnızca büyük hero/modal panelleri
  full: 9999px # butonlar (pill), ikon butonları, takvim günleri

spacing:
  base: 4px
  scale: [4, 8, 12, 16, 24, 32, 48, 64, 96]
  section-y: "96px masaüstü / 64px mobil"
  container: "max-w 1200px, yatay padding 16px mobil / 24px masaüstü"
---

# Villa Lux — DESIGN.md

Bu dosya sitenin nasıl **görünmesi** gerektiğini anlatır. Yeni bir bileşen yazmadan ya da mevcut bir bileşeni değiştirmeden önce bu kurallara uy. Kurallar sitenin şu anki kimliğinden çıkarıldı. Yeni bir stil icat etme, var olanı tutarlı hale getir.

## Ruh

- **Satan şey villa, arayüz değil.** Fotoğraflar büyük ve kenardan kenara olmalı. Arayüz geri çekilir.
- **Sakin lüks.** Az renk, bol boşluk, serif başlıklar. "Bağıran" indirim estetiğinden (kırmızı rozetler, yanıp sönen ögeler, çok sayıda gradyan) kaçın. İndirim popup'ı da altın ve nötr renklerde kalmalı.
- **Güven sinyalleri ön planda.** Google'da 5.0 puan ve 21 yorum, turizm tescil numarası, komisyonsuz doğrudan rezervasyon. Bunlar gizlenmez, ilk ekranda veya ona yakın bir yerde görünür.

## Renk kuralları

1. **Altın tek vurgu rengidir.** Bir ekranda en fazla 1-2 altın "an" olur: ana CTA, seçili tarih, aktif menü. Her başlığı, ikonu ve çizgiyi altın yapma.
2. Mavi, mor, pembe veya yeni bir marka rengi **ekleme**. Yeşil (`success`) yalnızca müsaitlik ve onay için kullanılır, dekor değildir.
3. Metin hiçbir zaman saf siyah (#000) olmaz: açık temada `ink`, koyu temada `ink-inverse`.
4. Her bileşen **iki temada da** çalışmalı (`dark:` varyantları). Yalnız birinde test edilmiş bileşen bitmiş sayılmaz.
5. Logo, Lux Group "Kemer & Ufuk" kimliğidir (`VillaLuxLogo.tsx`): kemerli kapı + altın güneş, yazı Cormorant Garamond. Güneş her zaman `logo-sun` kalır; kemer ve yazı koyu zeminde krem, açık zeminde zeytin. Logoyu esnetme, gölgesiz zemine parlama ekleme, eski çelenk/defne logosunu geri getirme. 48 px altında sade işaret (`ArchMarkSmall`) kullanılır.

## Tipografi kuralları

- Başlıklar **Playfair Display**, geri kalan her şey **Plus Jakarta Sans**. Üçüncü bir font ekleme. Tek istisna: **Cormorant Garamond** yalnızca logo yazısında kullanılır.
- Başlık ağırlığı 600-700, gövde 400-500. Gövde metnini kalın yazma.
- Bölüm başında küçük, büyük harfli, harf aralığı geniş bir `label` ve altında serif başlık kullan. Bu, sitenin imza kalıbı.
- Fiyatlar ve puan (5.0) büyük ve net yazılır. Güven veren rakamlar sayfanın en yüksek sesli tipografisidir.

## Şekil ve derinlik

- Köşe yuvarlaklığı yalnızca `rounded` tablosundaki dört değerdir. Kartlar `rounded-2xl`, butonlar `rounded-full`. Aynı türdeki iki bileşen farklı yuvarlaklıkta olmamalı.
- **Tek gölge seviyesi:** hover'da yükselen kart, açılır menü, takvim ve rezervasyon kartı. Geri kalan her şey düzdür. Derinliği gölgeler değil, fotoğraf ve zemin farkı verir.
- Çizgiler 1px'tir: koyu temada `border-dark`, açık temada `border-light`. Altın çizgi yalnızca odak ve seçili durumda kullanılır.

## Bileşenler

**Butonlar**
- *Birincil:* altın zemin, koyu (`ink`) metin, `rounded-full`, en az 48px yükseklik. Sayfa başına tek ana eylem vardır: "Müsaitliği Gör / Rezervasyon Talebi".
- *İkincil:* şeffaf zemin, 1px kenarlık, temaya göre metin rengi.
- *WhatsApp:* tek istisna. Yeşil, sabit ve yüzen buton (mevcut `WhatsAppFloat`). İkinci bir yeşil buton ekleme.

**Fotoğraflar ve galeri**
- Hero tam genişlikte olur, üstünde okunabilirlik için alttan yukarı koyu bir gradyan bulunur.
- Kart fotoğrafları `rounded-2xl`, oranlar sabittir (4:3 veya 3:2). Fotoğrafı esnetme, `object-cover` kullan.
- Lazy loading ve doğru `sizes` zorunlu. Fotoğraf sitenin en ağır kısmıdır.

**Rezervasyon ve takvim**
- Masaüstünde villa detayında sağda **yapışkan rezervasyon kartı** olur: fiyat, tarih seçimi, kişi sayısı, ana CTA. Mobilde bu kart altta yapışkan bir çubuğa dönüşür (fiyat + CTA).
- Takvim günleri yuvarlaktır ve en az 40×40px'tir. Seçili gün altın, aralık altın tonunun soluk hali, dolu günler soluk ve üstü çizili olur.
- Takvim senkronu başarısız olursa uyarı gösterilir ve WhatsApp talep butonu açık kalır. Bu bilinçli bir tercih, bozma.

**Yorumlar:** Puan (5.0) ve yorum sayısı büyük gösterilir. Yorum kartlarında isim, tarih ve 3 satırlık özet bulunur, devamı "Devamını oku" ile açılır.

**Formlar:** 1px kenarlık, `rounded-lg`, 48-56px yükseklik, etiket input'un üstünde. Odakta kenarlık altına döner. Parlama efekti kullanma.

## Hareket

- Mevcut kalıpları kullan: `ScrollReveal` (yumuşak fade/slide) ve tema geçişleri (350ms).
- Animasyonlar 200-400ms arasında kalır ve ease-out olur. Zıplayan, dönen veya sürekli oynayan animasyon ekleme.
- `prefers-reduced-motion` açıksa animasyonlar kapanır.
- `ParticleBackground` gibi dekoratif efektler yalnızca hero'da kullanılır, başka bir yere kopyalanmaz.

## Duyarlı tasarım

- Önce mobil. Misafirlerin çoğu Instagram ve WhatsApp'tan telefonla gelir.
- Dokunma hedefleri en az 48×48px.
- Grid'lerde sütun sayısı azalır, satırlar yeniden akmaz. Galeri mobilde kaydırılabilir şerit olur.
- Mobilde ilk ekranda villa fotoğrafı, villa adı, puan ve CTA görünmelidir.

## Yapma listesi

- Yeni renk, yeni font veya yeni köşe yuvarlaklığı değeri ekleme.
- Aynı ekranda birden fazla altın birincil buton kullanma.
- Ağır UI kütüphanesi ekleme. Tailwind ve mevcut bileşenler yeterli.
- Stok görsel kullanma. Yalnızca gerçek villa fotoğrafları kullanılır.
- Admin paneli bu kurallara gevşek tabi. Orada okunabilirlik süsten önce gelir.
