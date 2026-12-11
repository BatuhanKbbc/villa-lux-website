import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Language, Currency, Villa, SiteSettings } from '../types/villa';
import { VILLAS_DATA } from '../data/villasData';
import { fetchPhotosForVilla } from '../lib/photos';

/** Sitede gösterilecek villalar (hidden: true olanlar hariç). */
const VISIBLE_VILLAS: Villa[] = VILLAS_DATA.filter((v) => !v.hidden);

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  companyName: 'Villa Lux',
  phone: '+90 537 019 71 53',
  phoneDisplay: '+90 537 019 71 53 (7/24 VIP Destek)',
  whatsappNumber: '905370197153',
  email: 'info@luxgrouptr.com',
  address: 'Seydikemer Merkez, Seydikemer / Muğla',
  instagramUrl: 'https://www.instagram.com/villaluxseydikemer/',
  facebookUrl: '',
  defaultWeeklyDiscountPercent: 5,
  agencyCommissionSavingPercent: 18,
  carRentalWhatsappNumber: '905408480748',
};

interface AppContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  currency: Currency;
  setCurrency: (curr: Currency) => void;
  darkMode: boolean;
  setDarkMode: React.Dispatch<React.SetStateAction<boolean>>;
  toggleDarkMode: () => void;
  selectedVilla: Villa | null;
  setSelectedVilla: (villa: Villa | null) => void;
  selectedVillaId: string;
  selectVillaById: (id: string) => void;
  formatPrice: (amountTRY: number) => string;
  exchangeRate: { [key in Currency]: number };
  villas: Villa[];
  setVillas: React.Dispatch<React.SetStateAction<Villa[]>>;
  siteSettings: SiteSettings;
  bookingCheckIn: string;
  setBookingCheckIn: (val: string) => void;
  bookingCheckOut: string;
  setBookingCheckOut: (val: string) => void;
  openBookingWithDates?: (villaId?: string, checkIn?: string, checkOut?: string) => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const DEFAULT_EXCHANGE_RATES: { [key in Currency]: number } = {
  TRY: 1,
  EUR: 43.5,
  USD: 40.0,
  GBP: 51.5,
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Language>('tr');

  // Erişilebilirlik ve SEO için sayfanın gerçek dil etiketini seçili dile göre güncelle
  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);
  const [currency, setCurrency] = useState<Currency>('TRY');
  const [darkMode, setDarkMode] = useState<boolean>(false);
  const [villas, setVillas] = useState<Villa[]>(VISIBLE_VILLAS);
  const [selectedVilla, setSelectedVilla] = useState<Villa | null>(VISIBLE_VILLAS.length > 0 ? VISIBLE_VILLAS[0] : null);
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [activeTab, setActiveTab] = useState<string>('home');
  const [exchangeRates, setExchangeRates] = useState<{ [key in Currency]: number }>(DEFAULT_EXCHANGE_RATES);
  const [bookingCheckIn, setBookingCheckIn] = useState<string>('');
  const [bookingCheckOut, setBookingCheckOut] = useState<string>('');

  // Fotoğrafları Supabase veritabanından çekip villa listesine uygular.
  // Supabase'de o villa için hiç fotoğraf yoksa (henüz yüklenmediyse) mevcut listeyi korur.
  const applyPhotosFromSupabase = async (villaList: Villa[]): Promise<Villa[]> => {
    try {
      const photosByVilla = await Promise.all(
        villaList.map((v) => fetchPhotosForVilla(v.id))
      );
      return villaList.map((v, idx) => {
        const supaPhotos = photosByVilla[idx];
        return supaPhotos.length > 0 ? { ...v, photos: supaPhotos } : v;
      });
    } catch (e) {
      console.error('Supabase fotoğrafları yüklenemedi:', e);
      return villaList;
    }
  };

  // Load site configuration dynamically from /site-config.json (editable via cPanel File Manager)
  // Fotoğraflar artık site-config.json yerine Supabase'den geliyor.
  useEffect(() => {
    const loadSiteConfig = async () => {
      let baseVillas: Villa[] = VISIBLE_VILLAS;
      try {
        const response = await fetch(`/site-config.json?v=${new Date().getTime()}`);
        if (response.ok) {
          const config = await response.json();
          if (config.siteSettings) {
            setSiteSettings((prev) => ({ ...prev, ...config.siteSettings }));
          }
          if (Array.isArray(config.villas) && config.villas.length > 0) {
            // site-config.json yalnızca içindeki villaların bilgilerini EZER; koddaki
            // (villasData.ts) diğer villalar listeden düşmez. Böylece yeni villa sadece
            // villasData.ts'e eklenince de görünür.
            const cfgById = new Map<string, any>(config.villas.map((c: any) => [c.id, c]));
            const configOnly = config.villas.filter((c: any) => !VILLAS_DATA.some((v) => v.id === c.id));
            const merged = [...VILLAS_DATA.map((v) => cfgById.get(v.id) || v), ...configOnly];
            baseVillas = merged.map((cfgVilla: any) => {
              const defaultVilla = VILLAS_DATA.find((v) => v.id === cfgVilla.id) || VILLAS_DATA[0];
              return {
                ...defaultVilla,
                ...cfgVilla,
                seasonalPrices: cfgVilla.seasonalPrices && cfgVilla.seasonalPrices.length > 0
                  ? cfgVilla.seasonalPrices
                  : defaultVilla?.seasonalPrices || [],
                amenityCategories: cfgVilla.amenityCategories && cfgVilla.amenityCategories.length > 0
                  ? cfgVilla.amenityCategories
                  : defaultVilla?.amenityCategories || [],
                amenities: cfgVilla.amenities && cfgVilla.amenities.length > 0
                  ? cfgVilla.amenities
                  : defaultVilla?.amenities || [],
                rooms: cfgVilla.rooms && cfgVilla.rooms.length > 0
                  ? cfgVilla.rooms
                  : defaultVilla?.rooms || [],
                // Not: cfgVilla.photos (eski site-config.json fotoğrafları) artık kullanılmıyor.
                // Fotoğrafların tek kaynağı Supabase'dir, aşağıda uygulanır.
                photos: defaultVilla?.photos || [],
                aboutThisSpace: cfgVilla.aboutThisSpace || defaultVilla?.aboutThisSpace,
                theSpace: cfgVilla.theSpace || defaultVilla?.theSpace,
                guestAccess: cfgVilla.guestAccess || defaultVilla?.guestAccess,
                otherThingsToNote: cfgVilla.otherThingsToNote || defaultVilla?.otherThingsToNote,
                registrationNumber: cfgVilla.registrationNumber || defaultVilla?.registrationNumber,
              };
            }).filter((v: Villa) => !v.hidden);
          }
        }
      } catch (e) {
        console.info('Using built-in villa and site settings data');
      }

      const villasWithPhotos = await applyPhotosFromSupabase(baseVillas);
      setVillas(villasWithPhotos);
      // /villa/:id sayfasında seçilmiş villa varsa koru; yoksa ilk villayı seç
      setSelectedVilla((prev) => villasWithPhotos.find((v) => v.id === prev?.id) || villasWithPhotos[0] || null);
    };
    loadSiteConfig();
  }, []);

  // Load saved preferences if available
  useEffect(() => {
    const savedLang = localStorage.getItem('villalux_lang') as Language;
    if (['tr', 'en', 'de', 'ru', 'es'].includes(savedLang)) {
      setLanguage(savedLang);
    }
    const savedDark = localStorage.getItem('villalux_dark');
    if (savedDark === 'true') {
      setDarkMode(true);
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    const savedCurrency = localStorage.getItem('villalux_curr') as Currency;
    if (['TRY', 'USD', 'EUR', 'GBP'].includes(savedCurrency)) {
      setCurrency(savedCurrency);
    }
  }, []);

  // Fetch real-time exchange rates
  useEffect(() => {
    const fetchRates = async () => {
      try {
        const cached = localStorage.getItem('villalux_rates');
        const cacheTime = localStorage.getItem('villalux_rates_time');
        const now = new Date().getTime();
        
        if (cached && cacheTime && now - parseInt(cacheTime) < 24 * 60 * 60 * 1000) {
          setExchangeRates(JSON.parse(cached));
          return;
        }

        const response = await fetch('https://open.er-api.com/v6/latest/TRY');
        if (response.ok) {
          const data = await response.json();
          const rates = data.rates;
          
          if (rates) {
            const newRates: { [key in Currency]: number } = {
              TRY: 1,
              EUR: 1 / rates.EUR,
              USD: 1 / rates.USD,
              GBP: 1 / rates.GBP,
            };
            setExchangeRates(newRates);
            localStorage.setItem('villalux_rates', JSON.stringify(newRates));
            localStorage.setItem('villalux_rates_time', now.toString());
          }
        }
      } catch (error) {
        console.error('Failed to fetch exchange rates:', error);
      }
    };
    fetchRates();
  }, []);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const handleSetLanguage = (lang: Language) => {
    setLanguage(lang);
    localStorage.setItem('villalux_lang', lang);
  };

  const handleSetCurrency = (curr: Currency) => {
    setCurrency(curr);
    localStorage.setItem('villalux_curr', curr);
  };

  const toggleDarkMode = () => {
    const performToggle = () => {
      setDarkMode((prev) => {
        const next = !prev;
        localStorage.setItem('villalux_dark', String(next));
        if (next) {
          document.documentElement.classList.add('dark');
        } else {
          document.documentElement.classList.remove('dark');
        }
        return next;
      });
    };

    if (typeof document !== 'undefined' && 'startViewTransition' in document) {
      (document as any).startViewTransition(() => {
        performToggle();
      });
    } else {
      performToggle();
    }
  };

  const selectVillaById = (id: string) => {
    const found = villas.find((v) => v.id === id);
    if (found) {
      setSelectedVilla(found);
    }
  };

  const formatPrice = (amountTRY: number): string => {
    const rate = exchangeRates[currency];
    const converted = amountTRY / rate;

    if (currency === 'TRY') {
      return new Intl.NumberFormat(language === 'tr' ? 'tr-TR' : 'en-US', {
        style: 'currency',
        currency: 'TRY',
        maximumFractionDigits: 0,
      }).format(converted);
    } else if (currency === 'EUR') {
      return new Intl.NumberFormat(language === 'tr' ? 'tr-TR' : 'en-US', {
        style: 'currency',
        currency: 'EUR',
        maximumFractionDigits: 0,
      }).format(converted);
    } else if (currency === 'USD') {
      return new Intl.NumberFormat(language === 'tr' ? 'tr-TR' : 'en-US', {
        style: 'currency',
        currency: 'USD',
        maximumFractionDigits: 0,
      }).format(converted);
    } else {
      return new Intl.NumberFormat(language === 'tr' ? 'tr-TR' : 'en-US', {
        style: 'currency',
        currency: 'GBP',
        maximumFractionDigits: 0,
      }).format(converted);
    }
  };

  const openBookingWithDates = (villaId?: string, checkIn?: string, checkOut?: string) => {
    if (villaId) {
      selectVillaById(villaId);
    }
    if (checkIn) {
      setBookingCheckIn(checkIn);
    }
    if (checkOut) {
      setBookingCheckOut(checkOut);
    }
    setActiveTab('booking');
    const el = document.getElementById('booking-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <AppContext.Provider
      value={{
        language,
        setLanguage: handleSetLanguage,
        currency,
        setCurrency: handleSetCurrency,
        darkMode,
        setDarkMode,
        toggleDarkMode,
        selectedVilla,
        setSelectedVilla,
        selectedVillaId: selectedVilla ? selectedVilla.id : '',
        selectVillaById,
        formatPrice,
        exchangeRate: exchangeRates,
        villas,
        setVillas,
        siteSettings,
        bookingCheckIn,
        setBookingCheckIn,
        bookingCheckOut,
        setBookingCheckOut,
        openBookingWithDates,
        activeTab,
        setActiveTab,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
