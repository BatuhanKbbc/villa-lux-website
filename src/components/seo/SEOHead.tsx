import React, { useEffect } from 'react';
import { useApp } from '../../context/AppContext';

export const SEOHead: React.FC = () => {
  const { selectedVilla, language, siteSettings } = useApp();

  useEffect(() => {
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
      const defaultSiteTitle = language === 'tr'
        ? 'Villa Lux Group | Seydikemer Lüks Kiralık Villalar - Fethiye'
        : 'Villa Lux Group | Luxury Villa Rentals in Seydikemer Fethiye';
      const defaultSiteDesc = language === 'tr'
        ? 'Seydikemer ve Fethiye’de %100 korunaklı özel havuzlu lüks tatil villaları. Sıfır komisyon ile doğrudan Lux Group güvencesiyle rezervasyon.'
        : 'Luxury secluded pool vacation villas in Seydikemer and Fethiye. Direct booking with zero commission under Lux Group guarantee.';

      document.title = defaultSiteTitle;
      setMetaTag('name', 'description', defaultSiteDesc);
      setMetaTag('property', 'og:title', defaultSiteTitle);
      setMetaTag('property', 'og:description', defaultSiteDesc);
      return;
    }

    // 1. Determine Title
    const defaultTitle = language === 'tr'
      ? `${selectedVilla.name} | Seydikemer Korunaklı Havuzlu Lüks Villa - Fethiye`
      : `${selectedVilla.name} | Luxury Secluded Pool Villa in Seydikemer Fethiye`;
    
    const pageTitle = selectedVilla.seo?.metaTitle?.[language] ||
      selectedVilla.seo?.metaTitle?.tr ||
      defaultTitle;

    document.title = pageTitle;

    // 2. Determine Description
    const defaultDesc = language === 'tr'
      ? `${selectedVilla.name}, Seydikemer Saklıkent vadisinde ${selectedVilla.bedrooms} yatak odası, ${selectedVilla.maxGuests} misafir kapasitesi, özel korunaklı havuzu ve jakuzisi ile komisyonsuz doğrudan rezervasyon imkanı sunar.`
      : `${selectedVilla.name} in Seydikemer features ${selectedVilla.bedrooms} bedrooms, ${selectedVilla.maxGuests} guest capacity, private secluded pool and jacuzzi. Direct booking with no commission.`;

    const metaDesc = selectedVilla.seo?.metaDescription?.[language] ||
      selectedVilla.seo?.metaDescription?.tr ||
      (typeof selectedVilla.description === 'object' ? selectedVilla.description[language] || selectedVilla.description.tr : selectedVilla.description) ||
      defaultDesc;

    setMetaTag('name', 'description', metaDesc);

    // 3. Determine Keywords
    const defaultKeywords = language === 'tr'
      ? `${selectedVilla.name}, Seydikemer kiralık villa, Fethiye lüks villa tatili, korunaklı havuzlu villa, Saklıkent balayı villası, doğrudan rezervasyon, komisyonsuz tatil villası`
      : `${selectedVilla.name}, Seydikemer luxury villa, Fethiye villa rental, secluded pool holiday home Turkey, Saklikent honeymoon villa, direct booking`;

    const metaKeywords = selectedVilla.seo?.metaKeywords?.[language] ||
      selectedVilla.seo?.metaKeywords?.tr ||
      defaultKeywords;

    setMetaTag('name', 'keywords', metaKeywords);

    // 4. Open Graph Tags (Facebook, WhatsApp, LinkedIn)
    const siteUrl = window.location.origin || 'https://luxgrouptr.com';
    const canonicalUrl = `${siteUrl}/#${selectedVilla.id}`;
    const imageUrl = selectedVilla.featuredImage || 'https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&w=1200&q=80';

    setMetaTag('property', 'og:title', pageTitle);
    setMetaTag('property', 'og:description', metaDesc);
    setMetaTag('property', 'og:image', imageUrl);
    setMetaTag('property', 'og:url', canonicalUrl);
    setMetaTag('property', 'og:type', 'website');
    setMetaTag('property', 'og:site_name', siteSettings.companyName || 'Villa Lux Group');

    // 5. Twitter Card Tags
    setMetaTag('name', 'twitter:card', 'summary_large_image');
    setMetaTag('name', 'twitter:title', pageTitle);
    setMetaTag('name', 'twitter:description', metaDesc);
    setMetaTag('name', 'twitter:image', imageUrl);

    // 6. Canonical Link Tag
    let canonicalLink = document.querySelector('link[rel="canonical"]') as HTMLLinkElement;
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.setAttribute('href', canonicalUrl);

    // 7. Schema.org JSON-LD Structured Data (VacationRental / LodgingBusiness)
    const minPrice = selectedVilla.seasonalPrices && selectedVilla.seasonalPrices.length > 0
      ? Math.min(...selectedVilla.seasonalPrices.map(p => p.pricePerNightTRY))
      : 5000;
    const maxPrice = selectedVilla.seasonalPrices && selectedVilla.seasonalPrices.length > 0
      ? Math.max(...selectedVilla.seasonalPrices.map(p => p.pricePerNightTRY))
      : 25000;

    const schemaData = {
      '@context': 'https://schema.org',
      '@type': ['LodgingBusiness', 'VacationRental'],
      name: selectedVilla.name,
      description: metaDesc,
      image: [
        selectedVilla.featuredImage,
        ...(selectedVilla.photos ? selectedVilla.photos.map(p => p.url) : [])
      ],
      url: canonicalUrl,
      telephone: siteSettings.phone || '+905370197153',
      priceRange: `${minPrice} TRY - ${maxPrice} TRY`,
      currenciesAccepted: 'TRY, EUR, USD, GBP',
      paymentAccepted: 'Cash, Credit Card, Bank Transfer',
      address: {
        '@type': 'PostalAddress',
        streetAddress: 'Seydikemer Saklıkent Yolu',
        addressLocality: 'Seydikemer',
        addressRegion: 'Muğla',
        postalCode: '48300',
        addressCountry: 'TR'
      },
      geo: {
        '@type': 'GeoCoordinates',
        latitude: 36.4950,
        longitude: 29.3580
      },
      numberOfRooms: selectedVilla.bedrooms,
      occupancy: {
        '@type': 'QuantitativeValue',
        maxValue: selectedVilla.maxGuests
      },
      amenityFeature: selectedVilla.amenities ? selectedVilla.amenities.map(a => ({
        '@type': 'LocationFeatureSpecification',
        name: typeof a.label === 'object' ? a.label[language] || a.label.tr : a.label,
        value: true
      })) : [],
      aggregateRating: {
        '@type': 'AggregateRating',
        ratingValue: '4.98',
        reviewCount: '48',
        bestRating: '5',
        worstRating: '1'
      }
    };

    let scriptLd = document.getElementById('villa-schema-jsonld') as HTMLScriptElement;
    if (!scriptLd) {
      scriptLd = document.createElement('script');
      scriptLd.id = 'villa-schema-jsonld';
      scriptLd.type = 'application/ld+json';
      document.head.appendChild(scriptLd);
    }
    scriptLd.textContent = JSON.stringify(schemaData, null, 2);

  }, [selectedVilla, language, siteSettings]);

  return null; // Head-only component
};
