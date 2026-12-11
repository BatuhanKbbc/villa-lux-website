import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { getUiText } from "../../ui-translations";
import { useApp } from '../../context/AppContext';
import { fetchApprovedReviews } from '../../lib/reviews';
import { fetchSiteImageUrl, FEATURED_CARD_KEY } from '../../lib/siteImages';
import { fetchPricingData } from '../../lib/pricing';

export const SEOHead: React.FC = () => {
  const { selectedVilla, language, siteSettings } = useApp();
  const location = useLocation();

  useEffect(() => {
    let cancelled = false;

    // Script etiketini HEMEN, senkron olarak garanti altına al (veri beklemeden).
    // Bu, art arda tetiklenen effect çalıştırmalarının aynı anda iki ayrı script
    // etiketi oluşturup "containsPlace/review vb. yineleniyor" hatasına yol
    // açmasını önler — JS tek iş parçacıklı olduğu için bu senkron blok atomiktir.
    let scriptLd = document.getElementById('villa-schema-jsonld') as HTMLScriptElement | null;
    if (!scriptLd) {
      scriptLd = document.createElement('script');
      scriptLd.id = 'villa-schema-jsonld';
      scriptLd.type = 'application/ld+json';
      document.head.appendChild(scriptLd);
    }
    const schemaScriptEl = scriptLd;
    // Ön-render edilmiş bir blog sayfasından gelindiyse onun BlogPosting şemasını kaldır
    document.getElementById('page-schema-jsonld')?.remove();

    // Helper function to update or create a meta tag
    const setMetaTag = (attributeName: string, attributeValue: string, content: string) => {
      let element = document.querySelector(`meta[${attributeName}="${attributeValue}"]`);
      if (!element) {
        element = document.createElement('meta');
        element.setAttribute(attributeName, attributeValue);
        document.head.appendChild(element);
      }
      element.setAttribute('content', content);
    };

    if (!selectedVilla) {
      const defaultSiteTitle = getUiText('Seydikemer Kiralık Villa | Fethiye Özel Havuzlu Villa – Villa Lux','Villa Lux | Luxury Villa Rentals in Seydikemer Fethiye', language);
      const defaultSiteDesc = getUiText('Seydikemer villa kiralama: Fethiye’ye yakın, 4 yatak odalı, 8 kişilik özel havuzlu Villa Lux. Doğayla iç içe, komisyonsuz doğrudan rezervasyon.','Luxury secluded pool vacation villas in Seydikemer and Fethiye. Direct booking with zero commission under Villa Lux guarantee.', language);

      document.title = defaultSiteTitle;
      setMetaTag('name', 'description', defaultSiteDesc);
      setMetaTag('property', 'og:title', defaultSiteTitle);
      setMetaTag('property', 'og:description', defaultSiteDesc);
      return;
    }

    // 1. Determine Title
    const defaultTitle = getUiText(`${selectedVilla.name} | Seydikemer Korunaklı Havuzlu Lüks Villa - Fethiye`, `${selectedVilla.name} | Luxury Secluded Pool Villa in Seydikemer Fethiye`, language);
    
    const pageTitle = selectedVilla.seo?.metaTitle?.[language] ||
      selectedVilla.seo?.metaTitle?.tr ||
      defaultTitle;

    document.title = pageTitle;

    // 2. Determine Description
    const defaultDesc = getUiText(`${selectedVilla.name}, Seydikemer Saklıkent vadisinde ${selectedVilla.bedrooms} yatak odası, ${selectedVilla.maxGuests} misafir kapasitesi, özel korunaklı havuzu ve jakuzisi ile komisyonsuz doğrudan rezervasyon imkanı sunar.`, `${selectedVilla.name} in Seydikemer features ${selectedVilla.bedrooms} bedrooms, ${selectedVilla.maxGuests} guest capacity, private secluded pool and jacuzzi. Direct booking with no commission.`, language);

    const metaDesc = selectedVilla.seo?.metaDescription?.[language] ||
      selectedVilla.seo?.metaDescription?.tr ||
      (typeof selectedVilla.description === 'object' ? selectedVilla.description[language] || selectedVilla.description.tr : selectedVilla.description) ||
      defaultDesc;

    setMetaTag('name', 'description', metaDesc);

    // 3. meta keywords artık kullanılmıyor (arama motorları dikkate almıyor) — varsa kaldır
    document.querySelector('meta[name="keywords"]')?.remove();

    // 4. Open Graph Tags (Facebook, WhatsApp, LinkedIn)
    const siteUrl = window.location.origin || 'https://luxgrouptr.com';
    // Gerçek, indexlenebilir bir canonical URL: /villa/:id sayfasındaysak onu,
    // değilse ana sayfayı kullanır. Artık "#" tabanlı sahte bir adres kullanmıyoruz.
    const canonicalUrl = location.pathname.startsWith('/villa/')
      ? `${siteUrl}/villa/${selectedVilla.id}`
      : `${siteUrl}/`;
    // Gerçek villa fotoğrafından üretilmiş 1200x630 paylaşım görseli (public/og-image.jpg)
    const rawFallbackImage = selectedVilla.featuredImage || '/og-image.jpg';
    const fallbackImageUrl = rawFallbackImage.startsWith('/') ? `${siteUrl}${rawFallbackImage}` : rawFallbackImage;

    setMetaTag('property', 'og:title', pageTitle);
    setMetaTag('property', 'og:description', metaDesc);
    setMetaTag('property', 'og:url', canonicalUrl);
    setMetaTag('property', 'og:type', 'website');
    setMetaTag('property', 'og:site_name', 'Villa Lux');

    // 5. Twitter Card Tags
    setMetaTag('name', 'twitter:card', 'summary_large_image');
    setMetaTag('name', 'twitter:title', pageTitle);
    setMetaTag('name', 'twitter:description', metaDesc);

    // 6. Canonical Link Tag
    let canonicalLink = document.querySelector('link[rel="canonical"]') as HTMLLinkElement;
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.setAttribute('href', canonicalUrl);

    // 7. Schema.org JSON-LD Structured Data (VacationRental / LodgingBusiness)
    // Statik veri, gerçek Supabase fiyatları alınamazsa yedek olarak kullanılır
    const fallbackMinPrice = selectedVilla.seasonalPrices && selectedVilla.seasonalPrices.length > 0
      ? Math.min(...selectedVilla.seasonalPrices.map(p => p.pricePerNightTRY))
      : 5000;
    const fallbackMaxPrice = selectedVilla.seasonalPrices && selectedVilla.seasonalPrices.length > 0
      ? Math.max(...selectedVilla.seasonalPrices.map(p => p.pricePerNightTRY))
      : 25000;

    const buildAndInjectSchema = async () => {
      // Admin panelindeki gerçek, güncel sezon fiyatlarını çek (eski statik alan artık kullanılmıyor)
      let minPrice = fallbackMinPrice;
      let maxPrice = fallbackMaxPrice;
      try {
        const pricing = await fetchPricingData(selectedVilla.id);
        if (!cancelled && pricing.seasonPrices.length > 0) {
          minPrice = Math.min(...pricing.seasonPrices.map((p) => p.price_per_night_try));
          maxPrice = Math.max(...pricing.seasonPrices.map((p) => p.price_per_night_try));
        }
      } catch (e) {
        // Alınamazsa statik yedek değerlerle devam et
      }

      // Sadece gerçek, onaylanmış yorumlardan hesaplanan puan — sahte veri Google tarafından cezalandırılabilir
      let aggregateRating: Record<string, unknown> | undefined;
      let reviewList: Record<string, unknown>[] = [];
      try {
        const reviews = await fetchApprovedReviews(selectedVilla.id);
        if (!cancelled && reviews.length > 0) {
          const avg = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
          aggregateRating = {
            '@type': 'AggregateRating',
            ratingValue: avg.toFixed(2),
            reviewCount: String(reviews.length),
            bestRating: '5',
            worstRating: '1',
          };
          reviewList = reviews.map((r) => ({
            '@type': 'Review',
            datePublished: r.dateISO,
            author: { '@type': 'Person', name: r.guestName },
            reviewRating: { '@type': 'Rating', ratingValue: String(r.rating), bestRating: '5', worstRating: '1' },
            reviewBody: r.comment[language] || r.comment.en,
          }));
        }
      } catch (e) {
        // Yorumlar alınamazsa sessizce atla — aggregateRating undefined kalır
      }

      // Admin panelinden gerçekten yüklenmiş bir kapak görseli varsa onu kullan;
      // yoksa (henüz yüklenmediyse) yer tutucu stok görsele düş.
      let finalImageUrl = fallbackImageUrl;
      try {
        const realImage = await fetchSiteImageUrl(FEATURED_CARD_KEY);
        if (!cancelled && realImage) finalImageUrl = realImage;
      } catch (e) {
        // Alınamazsa yer tutucu ile devam et
      }

      if (cancelled) return;

      setMetaTag('property', 'og:image', finalImageUrl);
      setMetaTag('name', 'twitter:image', finalImageUrl);

      const schemaData: Record<string, unknown> = {
        '@context': 'https://schema.org',
        '@type': ['LodgingBusiness', 'VacationRental'],
        identifier: selectedVilla.registrationNumber || selectedVilla.id,
        additionalType: 'Villa',
        name: selectedVilla.name,
        description: metaDesc,
        // Yalnızca fotoğraflar — video dosyaları (.mp4 vb.) görsel listesine girmez
        image: [
          finalImageUrl,
          ...(selectedVilla.photos
            ? selectedVilla.photos
                .map(p => p.url)
                .filter(u => !/\.(mp4|webm|mov|m4v)(\?|$)/i.test(u))
            : [])
        ],
        url: canonicalUrl,
        telephone: siteSettings.phone || '+905370197153',
        priceRange: `${minPrice} TRY - ${maxPrice} TRY`,
        currenciesAccepted: 'TRY, EUR, USD, GBP',
        paymentAccepted: 'Cash, Credit Card, Bank Transfer',
        address: {
          '@type': 'PostalAddress',
          streetAddress: 'Seydikemer Merkez',
          addressLocality: 'Seydikemer',
          addressRegion: 'Muğla',
          addressCountry: 'TR'
        },
        geo: {
          '@type': 'GeoCoordinates',
          latitude: 36.49500,
          longitude: 29.35800
        },
        numberOfRooms: selectedVilla.bedrooms,
        occupancy: {
          '@type': 'QuantitativeValue',
          value: selectedVilla.maxGuests,
          maxValue: selectedVilla.maxGuests
        },
        amenityFeature: selectedVilla.amenities ? selectedVilla.amenities.map(a => ({
          '@type': 'LocationFeatureSpecification',
          name: typeof a.label === 'object' ? a.label[language] || a.label.tr : a.label,
          value: true
        })) : [],
        // Google'ın VacationRental şeması, containsPlace'i BİR DİZİ değil TEK bir
        // "Accommodation" nesnesi olarak bekliyor — tüm yatak tiplerini ve genel
        // kapasiteyi bu tek nesnenin içinde topluyoruz.
        containsPlace: {
          '@type': 'Accommodation',
          additionalType: 'EntirePlace',
          bed: (selectedVilla.rooms || [])
            .slice(0, selectedVilla.bedrooms || 4)
            .map((r) => {
              const bedText = r.beds[language] || r.beds.en;
              const m = bedText.match(/^\s*(\d+)/);
              return {
                '@type': 'BedDetails',
                numberOfBeds: m ? parseInt(m[1], 10) : 1,
                typeOfBed: bedText,
              };
            }),
          numberOfBedrooms: selectedVilla.bedrooms,
          numberOfBathroomsTotal: selectedVilla.bathrooms,
          amenityFeature: [
            { '@type': 'LocationFeatureSpecification', name: language === 'tr' ? 'Özel Havuz' : 'Private Pool', value: true },
            { '@type': 'LocationFeatureSpecification', name: language === 'tr' ? 'Klima ve Isıtma' : 'Air Conditioning & Heating', value: true },
            { '@type': 'LocationFeatureSpecification', name: 'WiFi', value: true },
          ],
          occupancy: {
            '@type': 'QuantitativeValue',
            value: selectedVilla.maxGuests,
          },
          numberOfRooms: selectedVilla.bedrooms,
        },
      };

      if (aggregateRating) {
        schemaData.aggregateRating = aggregateRating;
      }
      if (reviewList.length > 0) {
        schemaData.review = reviewList;
      }

      schemaScriptEl.textContent = JSON.stringify(schemaData, null, 2);
    };

    buildAndInjectSchema();

    return () => {
      cancelled = true;
    };
  }, [selectedVilla, language, siteSettings, location.pathname]);

  return null; // Head-only component
};
