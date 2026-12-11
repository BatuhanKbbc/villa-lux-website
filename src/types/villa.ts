export type Language = 'tr' | 'en' | 'de' | 'ru' | 'es';
export type Currency = 'TRY' | 'EUR' | 'USD' | 'GBP';

export type LocalizedString = {
  tr: string;
  en: string;
  de?: string;
  ru?: string;
  es?: string;
};

export interface SiteSettings {
  companyName: string;
  phone: string;
  phoneDisplay: string;
  whatsappNumber: string;
  email: string;
  address: string;
  instagramUrl: string;
  facebookUrl: string;
  defaultWeeklyDiscountPercent: number;
  agencyCommissionSavingPercent: number;
  // Not: iCal linkleri güvenlik nedeniyle burada TUTULMAZ — sadece sunucudaki
  // sunucuda public_html dışındaki ical-config.php dosyasında bulunur (bkz. public/ical-proxy.php).
  carRentalWhatsappNumber?: string;
}

export type RoomCategory = 'all' | 'pool' | 'living' | 'kitchen' | 'bedroom' | 'spa' | 'outdoor' | 'bathroom' | 'video';

export interface CategorizedAmenityItem {
  name: LocalizedString;
  description?: LocalizedString;
  iconName: string;
}

export interface AmenityCategory {
  id: string;
  categoryName: LocalizedString;
  iconName: string;
  items: CategorizedAmenityItem[];
}

export interface PhotoItem {
  id: string;
  url: string;
  mediaType?: 'photo' | 'video';
  title: LocalizedString;
  category: RoomCategory;
  description?: LocalizedString;
}

export interface RoomDetail {
  name: LocalizedString;
  beds: LocalizedString;
  features: LocalizedString[];
  image: string;
  capacity?: number; // Bu odada rahatça konaklayabilecek misafir sayısı (Schema.org occupancy için)
}

export interface SeasonalPrice {
  season: 'low' | 'mid' | 'high';
  name: LocalizedString;
  months: string;
  pricePerNightTRY: number;
  minNights: number;
}

export interface VillaSEO {
  metaTitle?: LocalizedString;
  metaDescription?: LocalizedString;
  metaKeywords?: LocalizedString;
  canonicalUrl?: string;
  ogImage?: string;
}

export interface Villa {
  id: string;
  name: string;
  /**
   * true ise villa sitede (liste, seçici, sitemap, ön-render) GÖSTERİLMEZ.
   * Yeni bir villayı veriler/fotoğraflar hazırlanırken gizli eklemek için kullanılır;
   * hazır olunca kaldırın veya false yapın.
   */
  hidden?: boolean;
  subtitle: LocalizedString;
  location: string;
  description: LocalizedString;
  aboutThisSpace?: LocalizedString;
  theSpace?: LocalizedString;
  guestAccess?: LocalizedString;
  otherThingsToNote?: LocalizedString;
  registrationNumber?: string;
  seo?: VillaSEO;
  bedrooms: number;
  bathrooms: number;
  maxGuests: number;
  poolSize: string;
  distanceToSea: string;
  distanceToAirport: string;
  distanceToMarket: string;
  distanceToSaklikent: string;
  featuredImage: string;
  videoUrl?: string;
  amenities: {
    id: string;
    label: LocalizedString;
    iconName: string;
    category: 'pool' | 'indoor' | 'outdoor' | 'tech';
  }[];
  amenityCategories?: AmenityCategory[];
  rooms: RoomDetail[];
  photos: PhotoItem[];
  seasonalPrices: SeasonalPrice[];
  cleaningFeeTRY?: number;
  discountPercentage?: number;
  monthlyPrices?: Record<string, number>;
  blockedDates: string[]; // YYYY-MM-DD
  // iCal linkleri (Airbnb/Booking.com) istemci verisinde tutulmaz — bkz. public/ical-proxy.php (config public_html dışında)
}

export interface Attraction {
  id: string;
  name: string;
  category: 'beach' | 'canyon' | 'ancient' | 'nature' | 'town' | 'activity';
  distanceKm: number;
  driveTimeMin: number;
  image: string;
  description: LocalizedString;
  highlights: {
    tr: string[];
    en: string[];
    de?: string[];
    ru?: string[];
    es?: string[];
  };
  mapCoordinates: {
    lat: number;
    lng: number;
  };
}

export interface Review {
  id: string;
  guestName: string;
  city: string;
  date: string;
  dateISO: string;
  rating: number;
  villaId: string;
  stayType: LocalizedString;
  comment: LocalizedString;
  verified: boolean;
}

export interface FaqItem {
  id: string;
  question: LocalizedString;
  answer: LocalizedString;
}

export interface BookingCalculation {
  villaId: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  adults: number;
  childrenCount: number;
  basePriceTRY: number;
  cleaningFeeTRY: number;
  discountPercentage: number;
  discountAmountTRY: number;
  seasonType: 'low' | 'mid' | 'high' | 'mixed';
  commissionSavedTRY: number; // 18% savings vs Airbnb/Booking
  totalTRY: number;
}
