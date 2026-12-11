import { getUiText } from "../../ui-translations";
import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useApp } from '../../context/AppContext';
import { useNavigate } from 'react-router-dom';
import { RoomCategory } from '../../types/villa';
import { fetchSiteImages, FEATURED_CARD_KEY, roomImageKey } from '../../lib/siteImages';
import {
  BedDouble,
  Bath,
  Users,
  Waves,
  MapPin,
  Check,
  CalendarCheck,
  Crown,
  ListChecks,
  WashingMachine,
  ConciergeBell,
  SprayCan,
  Wifi,
  Flame,
  Utensils,
  Trees,
  Car,
  ShieldCheck,
  Tv,
  Wind,
  Sun,
  Home,
  Key,
  Baby,
  Tag,
  Bed,
  Feather,
  Layers,
  EyeOff,
  Zap,
  Shield,
  DoorClosed,
  Network,
  Volume2,
  Gamepad2,
  BookOpen,
  Armchair,
  ShieldAlert,
  Dices,
  ThermometerSun,
  AlertCircle,
  HeartPulse,
  Laptop,
  UtensilsCrossed,
  Refrigerator,
  CookingPot,
  Snowflake,
  Coffee,
  Wine,
  Square,
  DoorOpen,
  Smile,
  Heart,
  Briefcase,
  Calendar,
  CheckCircle2,
  Info,
  FileText,
  Search,
  ChevronDown,
  ChevronUp,
  Trophy,
  Droplets,
  Shirt,
  Moon,
  Tv2,
  Radio,
  Clock,
  Dog,
  Sparkle,
  Compass,
  Filter,
  MessageCircle,
  Phone,
  ArrowRight,
  ExternalLink,
  LayoutGrid,
  List,
  X,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

export const VillasSection: React.FC = () => {
  const {
    language,
    selectedVilla,
    openBookingWithDates,
    formatPrice,
    darkMode,
    siteSettings,
    villas,
  } = useApp();
  const navigate = useNavigate();

  const [categoryTab, setCategoryTab] = useState<RoomCategory>('all');
  const [amenitySearch, setAmenitySearch] = useState<string>('');
  const [activeAmenityCategory, setActiveAmenityCategory] = useState<string>('all');
  const [amenitiesViewMode, setAmenitiesViewMode] = useState<'category' | 'compact'>('category');
  // Mobilde sayfa çok uzamasın diye, "Tümü" seçiliyken kategoriler varsayılan olarak kapalı gelir
  const [expandedAmenityCategories, setExpandedAmenityCategories] = useState<Set<string>>(new Set());
  const toggleAmenityCategory = (id: string) => {
    setExpandedAmenityCategories((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  // Admin panelinden yüklenen villa kartı ve oda görselleri (Supabase site_images)
  const [customImages, setCustomImages] = useState<Record<string, string>>({});
  useEffect(() => {
    const keys = [FEATURED_CARD_KEY, ...Array.from({ length: 5 }, (_, i) => roomImageKey(i + 1))];
    fetchSiteImages(keys).then(setCustomImages);
  }, []);

  // Lightbox State
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [lightboxPhotos, setLightboxPhotos] = useState<{ url: string; title: string; description?: string }[]>([]);

  const openLightboxWithPhotos = (photos: { url: string; title: string; description?: string }[], index: number) => {
    setLightboxPhotos(photos);
    setLightboxIndex(index);
  };

  const featuredImageUrl = customImages[FEATURED_CARD_KEY] || selectedVilla?.featuredImage || '';

  const closeLightbox = () => {
    setLightboxIndex(null);
  };

  const nextLightboxPhoto = useCallback(() => {
    if (lightboxIndex !== null && lightboxPhotos.length > 0) {
      setLightboxIndex((prev) => (prev! + 1) % lightboxPhotos.length);
    }
  }, [lightboxIndex, lightboxPhotos.length]);

  const prevLightboxPhoto = useCallback(() => {
    if (lightboxIndex !== null && lightboxPhotos.length > 0) {
      setLightboxIndex((prev) => (prev! === 0 ? lightboxPhotos.length - 1 : prev! - 1));
    }
  }, [lightboxIndex, lightboxPhotos.length]);

  // Keyboard navigation & body scroll lock for lightbox
  useEffect(() => {
    if (lightboxIndex === null) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowRight') nextLightboxPhoto();
      if (e.key === 'ArrowLeft') prevLightboxPhoto();
    };
    window.addEventListener('keydown', handleKeyDown);
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = originalOverflow;
    };
  }, [lightboxIndex, nextLightboxPhoto, prevLightboxPhoto]);

  const categories: { id: RoomCategory; label: { tr: string; en: string } }[] = [
    { id: 'all', label: { tr: 'Tüm Fotoğraflar', en: 'All Photos' } },
    { id: 'pool', label: { tr: 'Havuz', en: 'Pool' } },
    { id: 'outdoor', label: { tr: 'Bahçe & Bostan', en: 'Garden & Orchard' } },
    { id: 'living', label: { tr: 'Salon', en: 'Living Room' } },
    { id: 'kitchen', label: { tr: 'Mutfak', en: 'Kitchen' } },
    { id: 'bedroom', label: { tr: 'Yatak Odaları', en: 'Bedrooms' } },
    { id: 'bathroom', label: { tr: 'Banyolar', en: 'Bathrooms' } },
  ];

  if (!selectedVilla) {
    return null;
  }

  const filteredPhotos =
    categoryTab === 'all'
      ? (selectedVilla.photos || [])
      : (selectedVilla.photos || []).filter((p) => p.category === categoryTab);

  const getIcon = (iconName: string, className: string = "w-5 h-5") => {
    switch (iconName) {
      case 'Waves':
        return <Waves className={className} />;
      case 'WashingMachine':
        return <WashingMachine className={className} />;
      case 'ConciergeBell':
        return <ConciergeBell className={className} />;
      case 'SprayCan':
        return <SprayCan className={className} />;
      case 'Tv':
      case 'Tv2':
        return <Tv className={className} />;
      case 'Flame':
        return <Flame className={className} />;
      case 'Utensils':
        return <Utensils className={className} />;
      case 'Trees':
        return <Trees className={className} />;
      case 'Car':
        return <Car className={className} />;
      case 'Wifi':
        return <Wifi className={className} />;
      case 'ShieldCheck':
        return <ShieldCheck className={className} />;
      case 'Wind':
        return <Wind className={className} />;
      case 'Sun':
        return <Sun className={className} />;
      case 'Key':
        return <Key className={className} />;
      case 'Bath':
        return <Bath className={className} />;
      case 'BedDouble':
      case 'Bed':
        return <BedDouble className={className} />;
      case 'Tag':
        return <Tag className={className} />;
      case 'Feather':
        return <Feather className={className} />;
      case 'Layers':
        return <Layers className={className} />;
      case 'EyeOff':
      case 'Moon':
        return <EyeOff className={className} />;
      case 'Zap':
        return <Zap className={className} />;
      case 'Shield':
        return <Shield className={className} />;
      case 'DoorClosed':
        return <DoorClosed className={className} />;
      case 'DoorOpen':
        return <DoorOpen className={className} />;
      case 'Network':
        return <Network className={className} />;
      case 'Volume2':
      case 'Radio':
        return <Volume2 className={className} />;
      case 'Gamepad2':
        return <Gamepad2 className={className} />;
      case 'Trophy':
        return <Trophy className={className} />;
      case 'BookOpen':
        return <BookOpen className={className} />;
      case 'Baby':
        return <Baby className={className} />;
      case 'Armchair':
        return <Armchair className={className} />;
      case 'ShieldAlert':
        return <ShieldAlert className={className} />;
      case 'Dices':
        return <Dices className={className} />;
      case 'ThermometerSun':
        return <ThermometerSun className={className} />;
      case 'AlertCircle':
        return <AlertCircle className={className} />;
      case 'HeartPulse':
        return <HeartPulse className={className} />;
      case 'Laptop':
        return <Laptop className={className} />;
      case 'UtensilsCrossed':
        return <UtensilsCrossed className={className} />;
      case 'Refrigerator':
        return <Refrigerator className={className} />;
      case 'CookingPot':
        return <CookingPot className={className} />;
      case 'Snowflake':
        return <Snowflake className={className} />;
      case 'Coffee':
        return <Coffee className={className} />;
      case 'Wine':
        return <Wine className={className} />;
      case 'Square':
        return <Square className={className} />;
      case 'Smile':
        return <Smile className={className} />;
      case 'Heart':
      case 'Dog':
        return <Heart className={className} />;
      case 'Briefcase':
        return <Briefcase className={className} />;
      case 'Calendar':
        return <Calendar className={className} />;
      case 'Check':
        return <Check className={className} />;
      case 'MapPin':
      case 'Compass':
        return <MapPin className={className} />;
      case 'Droplets':
        return <Droplets className={className} />;
      case 'Shirt':
        return <Shirt className={className} />;
      default:
        return <CheckCircle2 className={className} />;
    }
  };

  const getCategoryTheme = (categoryId: string) => {
    switch (categoryId) {
      case 'bathroom':
        return {
          iconColor: 'text-sky-600 dark:text-sky-400',
          bgBadge: darkMode ? 'bg-sky-500/20 border-sky-500/30 text-sky-300' : 'bg-sky-50 border-sky-200 text-sky-800',
          accentBorder: 'hover:border-sky-500/40',
          cardBg: darkMode ? 'bg-neutral-900/90 border-neutral-800' : 'bg-white border-neutral-200/90 shadow-sm',
          glow: 'from-sky-500/10 to-transparent',
        };
      case 'bedroom_laundry':
        return {
          iconColor: 'text-indigo-600 dark:text-indigo-400',
          bgBadge: darkMode ? 'bg-indigo-500/20 border-indigo-500/30 text-indigo-300' : 'bg-indigo-50 border-indigo-200 text-indigo-800',
          accentBorder: 'hover:border-indigo-500/40',
          cardBg: darkMode ? 'bg-neutral-900/90 border-neutral-800' : 'bg-white border-neutral-200/90 shadow-sm',
          glow: 'from-indigo-500/10 to-transparent',
        };
      case 'entertainment':
        return {
          iconColor: 'text-purple-600 dark:text-purple-400',
          bgBadge: darkMode ? 'bg-purple-500/20 border-purple-500/30 text-purple-300' : 'bg-purple-50 border-purple-200 text-purple-800',
          accentBorder: 'hover:border-purple-500/40',
          cardBg: darkMode ? 'bg-neutral-900/90 border-neutral-800' : 'bg-white border-neutral-200/90 shadow-sm',
          glow: 'from-purple-500/10 to-transparent',
        };
      case 'family':
        return {
          iconColor: 'text-rose-600 dark:text-rose-400',
          bgBadge: darkMode ? 'bg-rose-500/20 border-rose-500/30 text-rose-300' : 'bg-rose-50 border-rose-200 text-rose-800',
          accentBorder: 'hover:border-rose-500/40',
          cardBg: darkMode ? 'bg-neutral-900/90 border-neutral-800' : 'bg-white border-neutral-200/90 shadow-sm',
          glow: 'from-rose-500/10 to-transparent',
        };
      case 'heating_cooling':
        return {
          iconColor: 'text-cyan-600 dark:text-cyan-400',
          bgBadge: darkMode ? 'bg-cyan-500/20 border-cyan-500/30 text-cyan-300' : 'bg-cyan-50 border-cyan-200 text-cyan-800',
          accentBorder: 'hover:border-cyan-500/40',
          cardBg: darkMode ? 'bg-neutral-900/90 border-neutral-800' : 'bg-white border-neutral-200/90 shadow-sm',
          glow: 'from-cyan-500/10 to-transparent',
        };
      case 'safety':
        return {
          iconColor: 'text-emerald-600 dark:text-emerald-400',
          bgBadge: darkMode ? 'bg-emerald-500/20 border-emerald-500/30 text-emerald-300' : 'bg-emerald-50 border-emerald-200 text-emerald-800',
          accentBorder: 'hover:border-emerald-500/40',
          cardBg: darkMode ? 'bg-neutral-900/90 border-neutral-800' : 'bg-white border-neutral-200/90 shadow-sm',
          glow: 'from-emerald-500/10 to-transparent',
        };
      case 'internet_office':
        return {
          iconColor: 'text-blue-600 dark:text-blue-400',
          bgBadge: darkMode ? 'bg-blue-500/20 border-blue-500/30 text-blue-300' : 'bg-blue-50 border-blue-200 text-blue-800',
          accentBorder: 'hover:border-blue-500/40',
          cardBg: darkMode ? 'bg-neutral-900/90 border-neutral-800' : 'bg-white border-neutral-200/90 shadow-sm',
          glow: 'from-blue-500/10 to-transparent',
        };
      case 'kitchen_dining':
        return {
          iconColor: 'text-amber-600 dark:text-amber-400',
          bgBadge: darkMode ? 'bg-amber-500/20 border-amber-500/30 text-amber-300' : 'bg-amber-50 border-amber-200 text-amber-900',
          accentBorder: 'hover:border-amber-500/40',
          cardBg: darkMode ? 'bg-neutral-900/90 border-neutral-800' : 'bg-white border-neutral-200/90 shadow-sm',
          glow: 'from-amber-500/10 to-transparent',
        };
      case 'location_features':
        return {
          iconColor: 'text-teal-600 dark:text-teal-400',
          bgBadge: darkMode ? 'bg-teal-500/20 border-teal-500/30 text-teal-300' : 'bg-teal-50 border-teal-200 text-teal-800',
          accentBorder: 'hover:border-teal-500/40',
          cardBg: darkMode ? 'bg-neutral-900/90 border-neutral-800' : 'bg-white border-neutral-200/90 shadow-sm',
          glow: 'from-teal-500/10 to-transparent',
        };
      case 'outdoor':
        return {
          iconColor: 'text-emerald-600 dark:text-emerald-400',
          bgBadge: darkMode ? 'bg-emerald-500/20 border-emerald-500/30 text-emerald-300' : 'bg-emerald-50 border-emerald-200 text-emerald-800',
          accentBorder: 'hover:border-emerald-500/40',
          cardBg: darkMode ? 'bg-neutral-900/90 border-neutral-800' : 'bg-white border-neutral-200/90 shadow-sm',
          glow: 'from-emerald-500/10 to-transparent',
        };
      case 'parking_facilities':
        return {
          iconColor: 'text-cyan-600 dark:text-cyan-400',
          bgBadge: darkMode ? 'bg-cyan-500/20 border-cyan-500/30 text-cyan-300' : 'bg-cyan-50 border-cyan-200 text-cyan-800',
          accentBorder: 'hover:border-cyan-500/40',
          cardBg: darkMode ? 'bg-neutral-900/90 border-neutral-800' : 'bg-white border-neutral-200/90 shadow-sm',
          glow: 'from-cyan-500/10 to-transparent',
        };
      default:
        return {
          iconColor: 'text-amber-600 dark:text-amber-400',
          bgBadge: darkMode ? 'bg-amber-500/20 border-amber-500/30 text-amber-300' : 'bg-amber-50 border-amber-200 text-amber-900',
          accentBorder: 'hover:border-amber-500/40',
          cardBg: darkMode ? 'bg-neutral-900/90 border-neutral-800' : 'bg-white border-neutral-200/90 shadow-sm',
          glow: 'from-amber-500/10 to-transparent',
        };
    }
  };

  const amenityCategories = selectedVilla.amenityCategories || [];

  return (
    <section
      id="villas-section"
      className={`py-20 transition-colors ${
        darkMode ? 'bg-neutral-950 text-white' : 'bg-neutral-50 text-neutral-900'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Villa seçici — portföyde birden fazla villa olduğunda otomatik görünür */}
        {villas.length > 1 && (
          <div className="mb-10 flex flex-wrap justify-center gap-3" role="tablist" aria-label={getUiText('Villalarımız', 'Our Villas', language)}>
            {villas.map((v) => {
              const active = v.id === selectedVilla.id;
              return (
                <button
                  key={v.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => navigate(`/villa/${v.id}#villas-section`)}
                  className={`flex items-center gap-3 pl-2 pr-5 py-2 rounded-2xl border text-left transition-all ${
                    active
                      ? 'bg-amber-500 border-amber-500 text-neutral-950 shadow-lg'
                      : darkMode
                      ? 'bg-neutral-900 border-neutral-800 text-neutral-200 hover:border-amber-500/50'
                      : 'bg-white border-neutral-200 text-neutral-800 hover:border-amber-500/50 shadow-sm'
                  }`}
                >
                  {v.featuredImage && (
                    <img src={v.featuredImage} alt="" className="w-12 h-12 rounded-xl object-cover" loading="lazy" />
                  )}
                  <span>
                    <span className="block font-serif font-bold text-sm sm:text-base">{v.name}</span>
                    <span className={`block text-xs ${active ? 'text-neutral-900/80' : 'text-neutral-500'}`}>
                      {v.bedrooms} {getUiText('Yatak Odası', 'Bedrooms', language)} · {v.maxGuests} {getUiText('Kişi', 'Guests', language)}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-10">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-600 dark:text-amber-400 font-semibold text-xs tracking-wider uppercase mb-3">
            <Crown className="w-3.5 h-3.5" />
            <span>{getUiText('Lüks & Korunaklı Tatil Villası', 'Luxury & Secluded Holiday Villa', language)}</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-serif font-bold mb-3 tracking-tight">
            {selectedVilla.name}
          </h2>
          <p className="text-sm sm:text-base text-amber-600 dark:text-amber-400 font-medium max-w-2xl mx-auto mb-3">
            {selectedVilla.subtitle ? (selectedVilla.subtitle[language] || selectedVilla.subtitle.en) : ''}
          </p>

          {/* Different Villas VIP WhatsApp Quick Notice Bar */}
          <div className="mt-6 p-4 rounded-2xl bg-gradient-to-r from-emerald-500/10 via-amber-500/10 to-emerald-500/10 border border-emerald-500/30 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left shadow-sm">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500 text-white flex items-center justify-center shrink-0 shadow-md">
                <MessageCircle className="w-5 h-5" />
              </div>
              <div className="text-xs sm:text-sm">
                <span className="font-bold text-emerald-600 dark:text-emerald-400 block sm:inline mr-1">
                  {getUiText('Farklı Bir Villa mı Arıyorsunuz?', 'Looking for Different Villas?', language)}
                </span>
                <span className="opacity-90">
                  {getUiText('Portföyümüzdeki diğer 2-14 kişilik lüks villa alternatifleri için WhatsApp danışmanımıza 7/24 yazabilirsiniz.', 'Contact our WhatsApp VIP concierge 24/7 for other 2-14 guest luxury villas in our regional portfolio.', language)}
                </span>
              </div>
            </div>
            <a
              href={`https://wa.me/${siteSettings?.whatsappNumber || '905370197153'}?text=${encodeURIComponent(
                getUiText(`Merhaba Villa Lux! Sitenizdeki ${selectedVilla.name} villasını inceledim. Portföyünüzdeki diğer farklı villa seçenekleri, kapasiteleri ve müsaitlikleri hakkında bilgi almak istiyorum.`, 'Hello Villa Lux! I would like to inquire about your other available villa options, capacities, and rates in the region.', language)
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs flex items-center gap-1.5 shrink-0 shadow-md hover:scale-105 transition-all cursor-pointer"
            >
              <MessageCircle className="w-4 h-4" />
              <span>{getUiText('WhatsApp ile Sor', 'Inquire on WhatsApp', language)}</span>
            </a>
          </div>
        </div>

        {/* Villa Lux Master Showcase Card */}
        <div
          className={`rounded-3xl border p-6 sm:p-10 mb-14 shadow-xl ${
            darkMode
              ? 'bg-neutral-900/70 border-neutral-800'
              : 'bg-white border-neutral-200 shadow-neutral-200/50'
          }`}
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left Column: Quick Details, Specs, Distances */}
            <div className="lg:col-span-7">
              <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-amber-600 dark:text-amber-400 font-bold mb-2">
                <MapPin className="w-4 h-4" />
                <span>{selectedVilla.location}</span>
              </div>
              <h3 className="text-2xl sm:text-3xl font-serif font-bold mb-4">
                {selectedVilla.name} • {selectedVilla.location.split(',').pop()?.split('/')[0].trim() || selectedVilla.location}
              </h3>
              
              <p className="text-sm sm:text-base leading-relaxed opacity-90 mb-6">
                {(selectedVilla.aboutThisSpace?.[language] || selectedVilla.aboutThisSpace?.en || (selectedVilla.description && (selectedVilla.description[language] || selectedVilla.description.en)) || '')}
              </p>

              {/* Key Capacity Badges */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
                <div
                  className={`p-3.5 rounded-2xl border flex flex-col items-center justify-center text-center ${
                    darkMode ? 'bg-neutral-800/60 border-neutral-700' : 'bg-neutral-100/80 border-neutral-200'
                  }`}
                >
                  <Users className="w-5 h-5 text-amber-500 mb-1.5" />
                  <span className="font-bold text-sm">
                    {selectedVilla.maxGuests} {getUiText('Kişi Kapasite', 'Guests Max', language)}
                  </span>
                  <span className="text-[11px] opacity-70">
                    {getUiText('2 Çift + 4 Tekli Yatak', '2 Double + 4 Single', language)}
                  </span>
                </div>

                <div
                  className={`p-3.5 rounded-2xl border flex flex-col items-center justify-center text-center ${
                    darkMode ? 'bg-neutral-800/60 border-neutral-700' : 'bg-neutral-100/80 border-neutral-200'
                  }`}
                >
                  <BedDouble className="w-5 h-5 text-amber-500 mb-1.5" />
                  <span className="font-bold text-sm">
                    {selectedVilla.bedrooms + 1} {getUiText('Oda & Salon', 'Rooms & Living', language)}
                  </span>
                  <span className="text-[11px] opacity-70">
                    {getUiText('Birleşik Salon & Mutfak', 'Open Kitchen & Living', language)}
                  </span>
                </div>

                <div
                  className={`p-3.5 rounded-2xl border flex flex-col items-center justify-center text-center ${
                    darkMode ? 'bg-neutral-800/60 border-neutral-700' : 'bg-neutral-100/80 border-neutral-200'
                  }`}
                >
                  <Bath className="w-5 h-5 text-amber-500 mb-1.5" />
                  <span className="font-bold text-sm">
                    {selectedVilla.bathrooms} {getUiText('Banyo & WC', 'Bathrooms', language)}
                  </span>
                  <span className="text-[11px] opacity-70">
                    {getUiText('1 Ebeveyn + 2 Genel', '1 En-suite + 2 Shared', language)}
                  </span>
                </div>

                <div
                  className={`p-3.5 rounded-2xl border flex flex-col items-center justify-center text-center ${
                    darkMode ? 'bg-neutral-800/60 border-neutral-700' : 'bg-neutral-100/80 border-neutral-200'
                  }`}
                >
                  <Waves className="w-5 h-5 text-amber-500 mb-1.5" />
                  <span className="font-bold text-xs truncate w-full">
                    {getUiText('Özel Korunaklı Havuz', 'Private Pool', language)}
                  </span>
                  <span className="text-[11px] opacity-70">
                    9.00m x 4.00m (1.40m)
                  </span>
                </div>
              </div>

              {/* Distance Badges */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs opacity-90 border-t pt-5 border-neutral-500/20">
                <div className="flex items-center gap-1.5">
                  <Trees className="w-4 h-4 text-amber-500 shrink-0" />
                  <span><strong>Saklıkent:</strong> {selectedVilla.distanceToSaklikent}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Sun className="w-4 h-4 text-amber-500 shrink-0" />
                  <span><strong>{getUiText('Plaj/Deniz:', 'Beach:', language)}</strong> {selectedVilla.distanceToSea}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Car className="w-4 h-4 text-amber-500 shrink-0" />
                  <span><strong>{getUiText('Havalimanı:', 'Airport:', language)}</strong> {selectedVilla.distanceToAirport}</span>
                </div>
              </div>
            </div>

            {/* Right Column: Featured Image & Booking Action Card */}
            <div className="lg:col-span-5 flex flex-col gap-4">
              <div
                onClick={() => {
                  const all = (selectedVilla.photos && selectedVilla.photos.length > 0)
                    ? selectedVilla.photos.map(p => ({
                        url: p.url,
                        title: (p.title[language] || p.title.en),
                        description: (p.description?.[language] || p.description?.en)
                      }))
                    : [{ url: featuredImageUrl, title: selectedVilla.name, description: '' }];
                  openLightboxWithPhotos(all, 0);
                }}
                className="relative rounded-2xl overflow-hidden shadow-2xl group aspect-video cursor-pointer"
              >
                <img
                  src={featuredImageUrl}
                  alt={selectedVilla.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-3 right-3 bg-neutral-950/85 backdrop-blur-md px-3.5 py-1.5 rounded-full text-xs font-bold text-amber-400 border border-amber-500/40 shadow-lg">
                  {getUiText('%100 Korunaklı Özel Havuz & Bahçe', '100% Private Pool & Garden', language)}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Narrative & Detailed Sections: Bu Mekân Hakkında, Mekân, Misafir Erişimi, Dikkat Edilecekler */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-14">
          {/* Left: About The Space & Nature / Fruit Garden Detail */}
          <div className="lg:col-span-7 space-y-6">
            {/* The Space (Mekân) */}
            <div
              className={`p-6 sm:p-8 rounded-3xl border shadow-sm ${
                darkMode ? 'bg-neutral-900/60 border-neutral-800' : 'bg-white border-neutral-200'
              }`}
            >
              <div className="flex items-center gap-2.5 text-amber-600 dark:text-amber-400 font-bold text-base mb-4">
                <Trees className="w-5 h-5" />
                <span>{getUiText('Mekân', 'The Space', language)}</span>
              </div>
              <div className="prose dark:prose-invert max-w-none text-sm sm:text-base leading-relaxed opacity-90 whitespace-pre-line">
                {selectedVilla.theSpace?.[language] || selectedVilla.theSpace?.en || ''}
              </div>
            </div>

            {/* Guest Access (Misafir Erişimi) */}
            <div
              className={`p-6 sm:p-8 rounded-3xl border shadow-sm ${
                darkMode ? 'bg-neutral-900/60 border-neutral-800' : 'bg-white border-neutral-200'
              }`}
            >
              <div className="flex items-center gap-2.5 text-amber-600 dark:text-amber-400 font-bold text-base mb-3">
                <Key className="w-5 h-5" />
                <span>{getUiText('Misafir Erişimi', 'Guest Access', language)}</span>
              </div>
              <p className="text-sm sm:text-base leading-relaxed opacity-90">
                {selectedVilla.guestAccess?.[language] || selectedVilla.guestAccess?.en || ''}
              </p>
            </div>
          </div>

          {/* Right: Guest Rules (Dikkat Edilecek Diğer Şeyler) & Registration info */}
          <div className="lg:col-span-5 space-y-6">
            <div
              className={`p-6 sm:p-8 rounded-3xl border shadow-sm ${
                darkMode ? 'bg-neutral-900/60 border-neutral-800' : 'bg-white border-neutral-200'
              }`}
            >
              <div className="flex items-center gap-2.5 text-amber-600 dark:text-amber-400 font-bold text-base mb-4">
                <Info className="w-5 h-5" />
                <span>{getUiText('Dikkat Edilecek Diğer Şeyler', 'Things to Note', language)}</span>
              </div>
              <div className="text-sm sm:text-base leading-relaxed opacity-90 whitespace-pre-line">
                {selectedVilla.otherThingsToNote?.[language] || selectedVilla.otherThingsToNote?.en || ''}
              </div>
            </div>

            {/* Official Registration & Verification Card — sadece tescil no'su olan villada */}
            {selectedVilla.registrationNumber && (
            <div
              className={`p-6 rounded-3xl border flex items-start gap-4 ${
                darkMode ? 'bg-amber-500/10 border-amber-500/30' : 'bg-amber-50/80 border-amber-200'
              }`}
            >
              <div className="p-3 rounded-2xl bg-amber-500 text-neutral-950 shrink-0 shadow-md">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-serif font-bold text-base text-amber-800 dark:text-amber-300 mb-1">
                  {getUiText('T.C. Kültür ve Turizm Bakanlığı Belgeli', 'Officially Registered & Verified Holiday Villa', language)}
                </h4>
                <p className="text-xs sm:text-sm text-neutral-700 dark:text-neutral-300 mb-2">
                  {getUiText(`${selectedVilla.name}, turizm amaçlı kiralanan konut izin belgesine sahiptir. Güvenli ve şeffaf tatil deneyimi sunar.`, `${selectedVilla.name} is officially licensed for holiday residential leasing.`, language)}
                </p>
                <div className="inline-flex items-center gap-1.5 font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-700 dark:text-amber-300">
                  <span>{getUiText('Tescil Belge No', 'License No', language)}: {selectedVilla.registrationNumber}</span>
                </div>
              </div>
            </div>
            )}
          </div>
        </div>

        {/* Room-by-Room Breakdown Header & Summary Banner */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
            <div>
              <h4 className="text-xl sm:text-2xl font-serif font-bold mb-2">
                {getUiText('Oda & Yatak Dağılımı (4 Yatak Odası + Salon - 8 Kişilik Kapasite)', 'Rooms & Bed Layout (4 Bedrooms + Living Room - 8 Guests)', language)}
              </h4>
              <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400">
                {getUiText('4 Ayrı Yatak Odası (2 Çift Kişilik, 4 Tekli Yatak) + 1 Birleşik Açık Mutfak/Salon, 1 Ebeveyn Banyosu ve 2 Normal Aile Banyosu', '4 Bedrooms (2 Double, 4 Single Beds) + 1 Open Kitchen/Living Room, 1 En-suite Bathroom and 2 Shared Family Bathrooms', language)}
              </p>
            </div>
            
            {/* Quick badges */}
            <div className="flex flex-wrap gap-2 text-xs">
              <span className="px-3 py-1 rounded-full font-semibold bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/30">
                {getUiText('1 Ebeveyn Banyosu + 2 Genel Banyo', '1 En-suite + 2 Shared Bathrooms', language)}
              </span>
              <span className="px-3 py-1 rounded-full font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
                {getUiText('2 Çift Kişilik + 4 Tekli Yatak', '2 Double + 4 Single Beds', language)}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 sm:gap-5 mb-14">
            {(selectedVilla.rooms || []).map((room, idx) => (
              <div
                key={idx}
                className={`rounded-2xl overflow-hidden border transition-all duration-300 flex flex-col justify-between hover:shadow-xl hover:border-amber-500/30 ${
                  darkMode ? 'bg-neutral-900 border-neutral-800' : 'bg-white border-neutral-200 shadow-sm'
                }`}
              >
                <div>
                  <div
                    onClick={() => {
                      const roomList = (selectedVilla.rooms || []).map((r, i) => ({
                        url: customImages[roomImageKey(i + 1)] || r.image,
                        title: `${getUiText('Oda', 'Room', language)} ${i + 1}: ${(r.name[language] || r.name.en)}`,
                        description: `${(r.beds[language] || r.beds.en)} • ${r.features.map((f) => f[language] || f.en).join(', ')}`,
                      }));
                      openLightboxWithPhotos(roomList, idx);
                    }}
                    className="h-44 overflow-hidden relative group cursor-pointer"
                  >
                    <img
                      src={customImages[roomImageKey(idx + 1)] || room.image}
                      alt={(room.name[language] || room.name.en)}
                      className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-500"
                    />
                    <div className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-amber-500 text-neutral-950 font-bold text-xs shadow-md">
                      {getUiText(`Oda #${idx + 1}`, `Room #${idx + 1}`, language)}
                    </div>
                    {idx === 0 && (
                      <div className="absolute top-3 right-3 px-2.5 py-1 rounded-md bg-neutral-950/85 backdrop-blur text-amber-400 font-bold text-[10px] border border-amber-500/40 shadow-md">
                        {getUiText('Ebeveyn Banyolu', 'En-suite Bath', language)}
                      </div>
                    )}
                    {idx === 4 && (
                      <div className="absolute top-3 right-3 px-2.5 py-1 rounded-md bg-neutral-950/85 backdrop-blur text-emerald-400 font-bold text-[10px] border border-emerald-500/40 shadow-md">
                        {getUiText('Birleşik Mutfak', 'Open Concept', language)}
                      </div>
                    )}
                  </div>
                  <div className="p-4 sm:p-5">
                    <h5 className="font-serif font-bold text-sm sm:text-base mb-1.5 line-clamp-2">
                      {(room.name[language] || room.name.en)}
                    </h5>
                    <p className="text-xs text-amber-600 dark:text-amber-400 font-semibold mb-3">
                      {(room.beds[language] || room.beds.en)}
                    </p>
                    <ul className="space-y-1.5 text-xs opacity-80">
                      {room.features.map((feat, fIdx) => (
                        <li key={fIdx} className="flex items-start gap-1.5">
                          <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                          <span>{(feat[language] || feat.en)}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Different Villas VIP Concierge & Portfolio Card */}
          <div
            className={`p-6 sm:p-10 rounded-3xl border mb-14 relative overflow-hidden transition-all shadow-xl ${
              darkMode
                ? 'bg-gradient-to-br from-neutral-900 via-neutral-900/95 to-neutral-950 border-neutral-800'
                : 'bg-gradient-to-br from-white via-amber-500/5 to-emerald-500/5 border-neutral-200 shadow-neutral-200/50'
            }`}
          >
            {/* Ambient decorative glow */}
            <div className="absolute -top-24 -right-24 w-72 h-72 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

            <div className="relative z-10">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 font-bold text-xs tracking-wider uppercase">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                  <Crown className="w-3.5 h-3.5" />
                  <span>{getUiText('VIP Villa Portföy & Danışmanlık', 'VIP Villa Portfolio & Concierge', language)}</span>
                </div>

                <div className="flex items-center gap-2 text-xs font-semibold text-neutral-500 dark:text-neutral-400">
                  <ShieldCheck className="w-4 h-4 text-emerald-500" />
                  <span>{getUiText('%18 Komisyonsuz Doğrudan İletişim', 'Zero Commission Direct Booking', language)}</span>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                {/* Left Column: Text & Features */}
                <div className="lg:col-span-7 space-y-4">
                  <h3 className="text-2xl sm:text-3xl font-serif font-bold tracking-tight">
                    {getUiText('Farklı Bir Villa veya Özel Konsept mi Arıyorsunuz?', 'Looking for Different Villas or a Tailored Concept?', language)}
                  </h3>
                  <p className="text-sm sm:text-base leading-relaxed opacity-90">
                    {getUiText('Villa Lux bünyesinde Seydikemer, Saklıkent, Fethiye, Ölüdeniz ve Kalkan bölgelerinde yer alan diğer özel havuzlu lüks villalarımız (2 kişiden 14 kişiye kadar balayı villaları, muhafazakâr korunaklı aile villaları, jakuzili & ısıtmalı havuzlu alternatifler) için 7/24 WhatsApp VIP danışmanımıza ulaşabilirsiniz.', 'Explore our full portfolio of private pool luxury villas (2 to 14 guests: honeymoon, strictly secluded, sea/mountain view villas in Seydikemer, Fethiye, and Kalkan). Message our 24/7 WhatsApp VIP concierge for instant photo catalogs and direct host rates.', language)}
                  </p>

                  {/* 4 Feature highlight pills */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                    <div className="p-3 rounded-2xl bg-neutral-100 dark:bg-neutral-800/60 border border-neutral-200 dark:border-neutral-700/60 flex items-start gap-2.5">
                      <div className="p-1.5 rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-400 shrink-0">
                        <BedDouble className="w-4 h-4" />
                      </div>
                      <div>
                        <span className="font-bold text-xs block">
                          {getUiText('2 - 14 Kişilik Kapasiteler', '2 to 14 Guest Options', language)}
                        </span>
                        <span className="text-[11px] opacity-75 leading-tight block">
                          {getUiText('Balayı, çekirdek & geniş aile villaları', 'Honeymoon & large family villas', language)}
                        </span>
                      </div>
                    </div>

                    <div className="p-3 rounded-2xl bg-neutral-100 dark:bg-neutral-800/60 border border-neutral-200 dark:border-neutral-700/60 flex items-start gap-2.5">
                      <div className="p-1.5 rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 shrink-0">
                        <MapPin className="w-4 h-4" />
                      </div>
                      <div>
                        <span className="font-bold text-xs block">
                          {getUiText('Fethiye, Saklıkent & Kalkan', 'Fethiye, Saklıkent & Kalkan', language)}
                        </span>
                        <span className="text-[11px] opacity-75 leading-tight block">
                          {getUiText('Bölgenin en seçkin lokasyonları', 'Prime Mediterranean locations', language)}
                        </span>
                      </div>
                    </div>

                    <div className="p-3 rounded-2xl bg-neutral-100 dark:bg-neutral-800/60 border border-neutral-200 dark:border-neutral-700/60 flex items-start gap-2.5">
                      <div className="p-1.5 rounded-lg bg-purple-500/15 text-purple-600 dark:text-purple-400 shrink-0">
                        <Waves className="w-4 h-4" />
                      </div>
                      <div>
                        <span className="font-bold text-xs block">
                          {getUiText('%100 Korunaklı & Jakuzili', 'Secluded & Heated Pools', language)}
                        </span>
                        <span className="text-[11px] opacity-75 leading-tight block">
                          {getUiText('Muhafazakâr & doğa manzaralı', 'Private gardens & mountain views', language)}
                        </span>
                      </div>
                    </div>

                    <div className="p-3 rounded-2xl bg-neutral-100 dark:bg-neutral-800/60 border border-neutral-200 dark:border-neutral-700/60 flex items-start gap-2.5">
                      <div className="p-1.5 rounded-lg bg-cyan-500/15 text-cyan-600 dark:text-cyan-400 shrink-0">
                        <Zap className="w-4 h-4" />
                      </div>
                      <div>
                        <span className="font-bold text-xs block">
                          {getUiText('5 Dk’da WhatsApp Kataloğu', 'Instant 5-Min WhatsApp Catalog', language)}
                        </span>
                        <span className="text-[11px] opacity-75 leading-tight block">
                          {getUiText('Güncel fotoğraflar & özel teklif', 'Photo tours & direct proposal', language)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Column: Interactive WhatsApp & Call Box */}
                <div className="lg:col-span-5 flex flex-col justify-center">
                  <div className="p-6 rounded-3xl bg-neutral-950 border border-emerald-500/40 text-white shadow-2xl space-y-5">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-400 to-emerald-600 text-neutral-950 flex items-center justify-center font-bold text-xl shrink-0 shadow-lg">
                        <MessageCircle className="w-6 h-6" />
                      </div>
                      <div>
                        <h4 className="font-serif font-bold text-base sm:text-lg text-emerald-300">
                          {getUiText('WhatsApp Portföy Danışmanı', 'WhatsApp Portfolio Concierge', language)}
                        </h4>
                        <p className="text-xs text-neutral-400">
                          {siteSettings?.phoneDisplay || siteSettings?.phone || '+90 537 019 71 53'} (7/24 Aktif)
                        </p>
                      </div>
                    </div>

                    <p className="text-xs text-neutral-300 leading-relaxed">
                      {getUiText('Konaklamak istediğiniz tarihleri ve kişi sayısını WhatsApp üzerinden yazın; size en uygun villa seçeneklerini ve özel fiyat teklifini anında iletelim.', 'Share your desired stay dates and number of guests on WhatsApp; we will promptly send you the best matching villas with exclusive rates.', language)}
                    </p>

                    <div className="space-y-2.5 pt-1">
                      <a
                        href={`https://wa.me/${siteSettings?.whatsappNumber || '905370197153'}?text=${encodeURIComponent(
                          getUiText('Merhaba Villa Lux! Web sitenizdeki villaları inceledim. Portföyünüzdeki diğer farklı villa alternatifleri, kişi kapasiteleri ve müsaitlikleri hakkında bilgi ve fiyat teklifi almak istiyorum.', 'Hello Villa Lux! I reviewed your villas on your website. I would like to inquire about your other available luxury villa options, capacities, and rates in the region.', language)
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full py-3.5 px-5 rounded-2xl bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-white font-bold text-sm shadow-lg shadow-emerald-500/25 flex items-center justify-center gap-2 hover:scale-[1.02] transition-all cursor-pointer"
                      >
                        <MessageCircle className="w-5 h-5" />
                        <span>{getUiText('WhatsApp ile Diğer Villaları Sor', 'Inquire Other Villas on WhatsApp', language)}</span>
                      </a>

                      <a
                        href={`tel:${siteSettings?.phone?.replace(/\s+/g, '') || '+905370197153'}`}
                        className="w-full py-3 px-5 rounded-2xl bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-neutral-200 font-semibold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
                      >
                        <Phone className="w-4 h-4 text-amber-400" />
                        <span>{getUiText('7/24 VIP Telefon ile Ara', 'Call 24/7 VIP Concierge', language)}</span>
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Comprehensive Categorized Amenities Section */}
        <div
          id="amenities-container"
          className={`rounded-3xl border p-5 sm:p-7 mb-8 shadow-sm transition-all ${
            darkMode ? 'bg-neutral-900/70 border-neutral-800' : 'bg-white border-neutral-200 shadow-neutral-200/40'
          }`}
        >
          {/* Header & Controls Bar */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-5 border-b pb-4 border-neutral-500/20">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/25 text-amber-600 dark:text-amber-400 font-semibold text-xs tracking-wider uppercase mb-1.5">
                <ListChecks className="w-3.5 h-3.5" />
                <span>{getUiText('Eksiksiz & Konforlu Donanım', 'Comprehensive Villa Amenities', language)}</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-serif font-bold tracking-tight">
                {getUiText('Bu Mekânın Sunduğu Tüm Olanaklar', 'What This Space Offers', language)}
              </h3>
              <p className="text-xs sm:text-sm opacity-75 mt-0.5">
                {getUiText('Konforunuz ve huzurunuz için her ayrıntı özenle hazırlanmıştır', 'Every detail is thoughtfully curated for your ultimate comfort', language)}
              </p>
            </div>

            {/* Quick Search & Layout Mode Switcher */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              {/* Search input */}
              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={amenitySearch}
                  onChange={(e) => setAmenitySearch(e.target.value)}
                  placeholder={getUiText('Olanaklarda ara (örn: langırt, mutfak, wifi)...', 'Search amenities (e.g. foosball, wifi)...', language)}
                  className="w-full pl-9 pr-8 py-2 rounded-xl border text-xs sm:text-sm bg-neutral-100 dark:bg-neutral-800/80 border-neutral-300 dark:border-neutral-700 focus:outline-none focus:border-amber-500 transition-colors"
                />
                {amenitySearch && (
                  <button
                    onClick={() => setAmenitySearch('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200"
                  >
                    ✕
                  </button>
                )}
              </div>

              {/* View Toggle */}
              <div className="inline-flex p-1 rounded-xl bg-neutral-100 dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 self-end sm:self-auto shrink-0">
                <button
                  onClick={() => setAmenitiesViewMode('category')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
                    amenitiesViewMode === 'category'
                      ? 'bg-amber-500 text-neutral-950 font-bold shadow-xs'
                      : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200'
                  }`}
                  title={getUiText('Kategori Izgarası', 'Category Grid', language)}
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{getUiText('Kategoriler', 'Categories', language)}</span>
                </button>
                <button
                  onClick={() => setAmenitiesViewMode('compact')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
                    amenitiesViewMode === 'compact'
                      ? 'bg-amber-500 text-neutral-950 font-bold shadow-xs'
                      : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200'
                  }`}
                  title={getUiText('Kompakt Tüm Liste', 'Compact Matrix', language)}
                >
                  <List className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{getUiText('Tüm Liste', 'All Matrix', language)}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Top 6 Visual Bento Highlight Cards */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2.5 sm:gap-3 mb-5">
            {/* Havuz */}
            <div className={`p-3 rounded-2xl border transition-all hover:scale-[1.02] ${
              darkMode ? 'bg-sky-950/20 border-sky-500/30' : 'bg-sky-50/90 border-sky-200 shadow-xs'
            }`}>
              <div className="p-2 w-fit rounded-xl bg-sky-500 text-white mb-2 shadow-sm">
                <Waves className="w-4 h-4" />
              </div>
              <h4 className="font-serif font-bold text-xs sm:text-sm leading-tight mb-0.5 text-neutral-900 dark:text-neutral-100">
                {getUiText('Özel Korunaklı Havuz', 'Private Pool', language)}
              </h4>
              <p className="text-[11px] font-medium leading-tight text-neutral-700 dark:text-neutral-300">
                {getUiText('9x4m (1.40m), %100 Mahremiyet', '9x4m (1.40m), 100% Secluded', language)}
              </p>
            </div>

            {/* Eğlence: Langırt & Pinpon */}
            <div className={`p-3 rounded-2xl border transition-all hover:scale-[1.02] ${
              darkMode ? 'bg-purple-950/20 border-purple-500/30' : 'bg-purple-50/90 border-purple-200 shadow-xs'
            }`}>
              <div className="p-2 w-fit rounded-xl bg-purple-500 text-white mb-2 shadow-sm">
                <Gamepad2 className="w-4 h-4" />
              </div>
              <h4 className="font-serif font-bold text-xs sm:text-sm leading-tight mb-0.5 text-neutral-900 dark:text-neutral-100">
                {getUiText('Langırt & Oyunlar', 'Foosball & Games', language)}
              </h4>
              <p className="text-[11px] font-medium leading-tight text-neutral-700 dark:text-neutral-300">
                {getUiText('Langırt, Pinpon, Tavla, Okey', 'Foosball, Ping Pong & Sets', language)}
              </p>
            </div>

            {/* Doğa & Bahçe */}
            <div className={`p-3 rounded-2xl border transition-all hover:scale-[1.02] ${
              darkMode ? 'bg-emerald-950/20 border-emerald-500/30' : 'bg-emerald-50/90 border-emerald-200 shadow-xs'
            }`}>
              <div className="p-2 w-fit rounded-xl bg-emerald-500 text-white mb-2 shadow-sm">
                <Trees className="w-4 h-4" />
              </div>
              <h4 className="font-serif font-bold text-xs sm:text-sm leading-tight mb-0.5 text-neutral-900 dark:text-neutral-100">
                {getUiText('Geniş Bahçe & Bostan', 'Garden & Orchard', language)}
              </h4>
              <p className="text-[11px] font-medium leading-tight text-neutral-700 dark:text-neutral-300">
                {getUiText('Meyve Ağaçları, Şömine, Hamak', 'Fruit Trees, Fireplace, BBQ', language)}
              </p>
            </div>

            {/* Mutfak */}
            <div className={`p-3 rounded-2xl border transition-all hover:scale-[1.02] ${
              darkMode ? 'bg-amber-950/20 border-amber-500/30' : 'bg-amber-50/90 border-amber-200 shadow-xs'
            }`}>
              <div className="p-2 w-fit rounded-xl bg-amber-500 text-neutral-950 mb-2 shadow-sm">
                <CookingPot className="w-4 h-4" />
              </div>
              <h4 className="font-serif font-bold text-xs sm:text-sm leading-tight mb-0.5 text-neutral-900 dark:text-neutral-100">
                {getUiText('Tam Donanım Mutfak', 'Equipped Kitchen', language)}
              </h4>
              <p className="text-[11px] font-medium leading-tight text-neutral-700 dark:text-neutral-300">
                {getUiText('Granit Tencereler, Çift Fırın', 'Full Cookware & Appliances', language)}
              </p>
            </div>

            {/* Aile & Bebek */}
            <div className={`p-3 rounded-2xl border transition-all hover:scale-[1.02] ${
              darkMode ? 'bg-rose-950/20 border-rose-500/30' : 'bg-rose-50/90 border-rose-200 shadow-xs'
            }`}>
              <div className="p-2 w-fit rounded-xl bg-rose-500 text-white mb-2 shadow-sm">
                <Baby className="w-4 h-4" />
              </div>
              <h4 className="font-serif font-bold text-xs sm:text-sm leading-tight mb-0.5 text-neutral-900 dark:text-neutral-100">
                {getUiText('Bebek & Aile Dostu', 'Baby & Family', language)}
              </h4>
              <p className="text-[11px] font-medium leading-tight text-neutral-700 dark:text-neutral-300">
                {getUiText('Beşik, Mama Sandalyesi, Prizler', 'Crib, Highchair, Childware', language)}
              </p>
            </div>

            {/* Wifi & Çalışma */}
            <div className={`p-3 rounded-2xl border transition-all hover:scale-[1.02] ${
              darkMode ? 'bg-blue-950/20 border-blue-500/30' : 'bg-blue-50/90 border-blue-200 shadow-xs'
            }`}>
              <div className="p-2 w-fit rounded-xl bg-blue-500 text-white mb-2 shadow-sm">
                <Wifi className="w-4 h-4" />
              </div>
              <h4 className="font-serif font-bold text-xs sm:text-sm leading-tight mb-0.5 text-neutral-900 dark:text-neutral-100">
                {getUiText('Fiber Wifi & Çalışma', 'Fiber Wifi & Desk', language)}
              </h4>
              <p className="text-[11px] font-medium leading-tight text-neutral-700 dark:text-neutral-300">
                {getUiText('100 Mbps İnternet, Çalışma Masası', '100 Mbps Fast Internet & Desk', language)}
              </p>
            </div>
          </div>

          {/* Category Filter Pills */}
          <div className="flex flex-wrap gap-1.5 sm:gap-2 mb-5">
            <button
              onClick={() => setActiveAmenityCategory('all')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                activeAmenityCategory === 'all'
                  ? 'bg-amber-500 text-neutral-950 font-bold shadow-md scale-105'
                  : darkMode
                  ? 'bg-neutral-800/80 text-neutral-300 hover:bg-neutral-700 border border-neutral-700'
                  : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200 border border-neutral-200'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5 text-amber-500" />
              <span>{getUiText('Tüm Kategoriler', 'All Categories', language)}</span>
              <span className={`text-[10px] px-1.5 py-0.5 rounded-md ${activeAmenityCategory === 'all' ? 'bg-neutral-950/20 text-neutral-950 font-bold' : 'bg-neutral-500/20'}`}>
                {amenityCategories.reduce((acc, cat) => acc + cat.items.length, 0)}
              </span>
            </button>
            {amenityCategories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveAmenityCategory(cat.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                  activeAmenityCategory === cat.id
                    ? 'bg-amber-500 text-neutral-950 font-bold shadow-md scale-105'
                    : darkMode
                    ? 'bg-neutral-800/80 text-neutral-300 hover:bg-neutral-700 border border-neutral-700'
                    : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200 border border-neutral-200'
                }`}
              >
                {getIcon(cat.iconName, "w-3.5 h-3.5")}
                <span>{(cat.categoryName[language] || cat.categoryName.en)}</span>
                <span className={`text-[10px] px-1.5 py-0.5 rounded-md ${activeAmenityCategory === cat.id ? 'bg-neutral-950/20 text-neutral-950 font-bold' : 'bg-neutral-500/20'}`}>
                  {cat.items.length}
                </span>
              </button>
            ))}
          </div>

          {/* VIEW 1: Categorized Aesthetic Bento Masonry */}
          {amenitiesViewMode === 'category' ? (
            <div className="columns-1 lg:columns-2 gap-4 sm:gap-5 [column-fill:_balance]">
              {amenityCategories
                .filter((cat) => activeAmenityCategory === 'all' || activeAmenityCategory === cat.id)
                .map((cat) => {
                  const filteredItems = cat.items.filter((item) => {
                    if (!amenitySearch.trim()) return true;
                    const query = amenitySearch.toLowerCase();
                    const nameTr = item.name.tr.toLowerCase();
                    const nameEn = item.name.en.toLowerCase();
                    const descTr = item.description?.tr?.toLowerCase() || '';
                    const descEn = item.description?.en?.toLowerCase() || '';
                    return (
                      nameTr.includes(query) ||
                      nameEn.includes(query) ||
                      descTr.includes(query) ||
                      descEn.includes(query)
                    );
                  });

                  if (filteredItems.length === 0) return null;

                  const theme = getCategoryTheme(cat.id);
                  // Bir kategori sekmesi seçiliyse (arama/filtre) her zaman açık göster;
                  // "Tümü" seçiliyken sadece kullanıcı tıklarsa açılsın (mobilde uzun sayfa sorununu önler)
                  const isExpanded = activeAmenityCategory !== 'all' || expandedAmenityCategories.has(cat.id);

                  return (
                    <div
                      key={cat.id}
                      className={`break-inside-avoid mb-4 sm:mb-5 rounded-2xl border p-4 sm:p-5 transition-all duration-300 relative overflow-hidden flex flex-col justify-start ${theme.cardBg} ${theme.accentBorder}`}
                    >
                      {/* Ambient background glow */}
                      <div className={`absolute top-0 right-0 w-36 h-36 rounded-full blur-2xl opacity-15 pointer-events-none bg-gradient-to-br ${theme.glow}`} />

                      <div>
                        {/* Category Card Header */}
                        <button
                          type="button"
                          onClick={() => activeAmenityCategory === 'all' && toggleAmenityCategory(cat.id)}
                          className={`w-full flex items-center justify-between pb-2.5 mb-0 border-b border-neutral-500/15 relative z-10 text-left ${activeAmenityCategory === 'all' ? 'cursor-pointer' : 'cursor-default'} ${isExpanded ? 'mb-3' : ''}`}
                        >
                          <div className="flex items-center gap-2.5">
                            <div className={`p-2 rounded-xl border ${theme.bgBadge} shrink-0 shadow-xs`}>
                              {getIcon(cat.iconName, `w-4 h-4 ${theme.iconColor}`)}
                            </div>
                            <div>
                              <h4 className="font-serif font-bold text-sm sm:text-base tracking-tight text-neutral-900 dark:text-neutral-100">
                                {(cat.categoryName[language] || cat.categoryName.en)}
                              </h4>
                              <span className="text-[10px] text-neutral-600 dark:text-neutral-400 font-medium">
                                {filteredItems.length} {getUiText('özenle hazırlanmış donanım', 'curated features', language)}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${theme.bgBadge}`}>
                              {filteredItems.length} {getUiText('Özellik', 'Features', language)}
                            </span>
                            {activeAmenityCategory === 'all' && (
                              isExpanded
                                ? <ChevronUp className="w-4 h-4 opacity-60" />
                                : <ChevronDown className="w-4 h-4 opacity-60" />
                            )}
                          </div>
                        </button>

                        {/* Aesthetic Items CSS Grid (2 Columns) */}
                        {isExpanded && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-2.5 relative z-10">
                          {filteredItems.map((item, idx) => (
                            <div
                              key={idx}
                              className={`p-2.5 sm:p-3 rounded-xl border transition-all duration-200 group flex items-start gap-2.5 relative ${
                                darkMode
                                  ? 'bg-neutral-800/60 border-neutral-700/70 hover:bg-neutral-800 hover:border-amber-500/40 hover:shadow-md'
                                  : 'bg-neutral-50/90 border-neutral-200/90 hover:bg-white hover:border-amber-400/80 hover:shadow-md'
                              }`}
                            >
                              {/* Item Custom Lucide Icon Box */}
                              <div className={`w-8 h-8 rounded-lg shrink-0 flex items-center justify-center border transition-all duration-300 group-hover:scale-110 shadow-xs ${
                                darkMode
                                  ? 'bg-neutral-800 border-neutral-700 text-amber-400 group-hover:bg-amber-500/20 group-hover:border-amber-500/40'
                                  : 'bg-white border-neutral-200 text-amber-600 group-hover:bg-amber-500/15 group-hover:border-amber-400/50'
                              }`}>
                                {getIcon(item.iconName, "w-3.5 h-3.5 text-amber-500 dark:text-amber-400")}
                              </div>

                              {/* Item Text & Description */}
                              <div className="min-w-0 flex-1">
                                <div className="flex items-start justify-between gap-1">
                                  <span className="font-semibold text-xs sm:text-sm block leading-snug text-neutral-900 dark:text-neutral-100 group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
                                    {(item.name[language] || item.name.en)}
                                  </span>
                                  <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 opacity-60 group-hover:opacity-100 shrink-0 mt-0.5 transition-opacity" />
                                </div>
                                {item.description && (
                                  <span className="text-[11px] font-medium block mt-0.5 leading-snug text-neutral-700 dark:text-neutral-300">
                                    {(item.description[language] || item.description.en)}
                                  </span>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                        )}
                      </div>
                    </div>
                  );
                })}
            </div>
          ) : (
            /* VIEW 2: Compact Matrix CSS Grid */
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5">
              {amenityCategories
                .filter((cat) => activeAmenityCategory === 'all' || activeAmenityCategory === cat.id)
                .flatMap((cat) => cat.items.map((item) => ({ ...item, categoryId: cat.id, categoryName: cat.categoryName })))
                .filter((item) => {
                  if (!amenitySearch.trim()) return true;
                  const query = amenitySearch.toLowerCase();
                  const nameTr = item.name.tr.toLowerCase();
                  const nameEn = item.name.en.toLowerCase();
                  const descTr = item.description?.tr?.toLowerCase() || '';
                  const descEn = item.description?.en?.toLowerCase() || '';
                  return (
                    nameTr.includes(query) ||
                    nameEn.includes(query) ||
                    descTr.includes(query) ||
                    descEn.includes(query)
                  );
                })
                .map((item, idx) => {
                  const theme = getCategoryTheme(item.categoryId);
                  return (
                    <div
                      key={idx}
                      className={`p-2.5 sm:p-3 rounded-xl border transition-all duration-200 group flex items-start gap-2.5 ${
                        darkMode
                          ? 'bg-neutral-800/60 border-neutral-700/70 hover:bg-neutral-800 hover:border-amber-500/50 hover:shadow-md'
                          : 'bg-neutral-50/90 border-neutral-200/90 hover:bg-white hover:border-amber-400/80 hover:shadow-md'
                      }`}
                    >
                      <div className={`w-8 h-8 rounded-lg shrink-0 flex items-center justify-center border transition-transform duration-300 group-hover:scale-110 shadow-xs ${
                        darkMode
                          ? 'bg-neutral-800 border-neutral-700 text-amber-400 group-hover:bg-amber-500/20'
                          : 'bg-white border-neutral-200 text-amber-600 group-hover:bg-amber-500/15'
                      }`}>
                        {getIcon(item.iconName, "w-3.5 h-3.5 text-amber-500 dark:text-amber-400")}
                      </div>
                      <div className="min-w-0 flex-1">
                        <span className="font-semibold text-xs sm:text-sm block leading-snug text-neutral-900 dark:text-neutral-100 group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
                          {(item.name[language] || item.name.en)}
                        </span>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium border ${theme.bgBadge}`}>
                            {(item.categoryName[language] || item.categoryName.en)}
                          </span>
                        </div>
                        {item.description && (
                          <span className="text-[11px] font-medium block mt-0.5 leading-snug line-clamp-2 text-neutral-700 dark:text-neutral-300">
                            {(item.description[language] || item.description.en)}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
            </div>
          )}

          {/* Empty search state */}
          {amenitySearch.trim() && amenityCategories.every(cat => cat.items.filter(item => {
            const query = amenitySearch.toLowerCase();
            return (
              item.name.tr.toLowerCase().includes(query) ||
              item.name.en.toLowerCase().includes(query) ||
              item.description?.tr?.toLowerCase().includes(query) ||
              item.description?.en?.toLowerCase().includes(query)
            );
          }).length === 0) && (
            <div className="text-center py-12 border rounded-3xl border-dashed border-neutral-500/30">
              <p className="text-sm opacity-70">
                {getUiText(`"${amenitySearch}" ile eşleşen bir özellik bulunamadı.`, `No amenities found matching "${amenitySearch}".`, language)}
              </p>
              <button
                onClick={() => setAmenitySearch('')}
                className="mt-3 px-4 py-2 rounded-xl bg-amber-500 text-neutral-950 font-bold text-xs hover:bg-amber-400 transition-colors cursor-pointer"
              >
                {getUiText('Aramayı Temizle', 'Clear Search', language)}
              </button>
            </div>
          )}

          {/* Bottom Direct Reservation Banner inside Amenities */}
          <div className="mt-10 p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-amber-500/20 via-amber-500/10 to-transparent border border-amber-500/30 flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="p-3.5 rounded-2xl bg-amber-500 text-neutral-950 font-bold shrink-0 shadow-lg">
                <CalendarCheck className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-serif font-bold text-base sm:text-lg mb-0.5">
                  {getUiText(`${selectedVilla.name} için Hayalinizdeki Tatil Tarihlerini Seçin`, `Choose Dates for Your Dream Vacation at ${selectedVilla.name}`, language)}
                </h4>
                <p className="text-xs sm:text-sm opacity-80">
                  {getUiText('Komisyonsuz doğrudan rezervasyon avantajı ve 7/24 VIP ev sahibi desteği.', 'Zero agency commission and 24/7 direct host support.', language)}
                </p>
              </div>
            </div>

            <button
              onClick={() => openBookingWithDates && openBookingWithDates(selectedVilla.id)}
              className="px-6 py-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-sm shadow-md transition-all shrink-0 hover:scale-105 cursor-pointer"
            >
              {getUiText('Takvimi ve Müsaitliği Gör', 'Check Calendar & Rates', language)}
            </button>
          </div>
        </div>

      {/* FULLSCREEN SMOOTH LIGHTBOX MODAL */}
      <AnimatePresence>
        {lightboxIndex !== null && lightboxPhotos[lightboxIndex] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28, ease: "easeOut" }}
            className="fixed inset-0 z-50 bg-neutral-950/95 backdrop-blur-2xl flex flex-col justify-between p-4 sm:p-6 select-none"
            onClick={closeLightbox}
          >
            {/* Top Bar */}
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.25, delay: 0.05 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-7xl mx-auto flex items-center justify-between gap-4 z-20"
            >
              <div className="flex items-center gap-3">
                <span className="px-3.5 py-1.5 rounded-full bg-amber-500 text-neutral-950 font-bold text-xs tracking-wider shadow-md">
                  {lightboxIndex + 1} / {lightboxPhotos.length}
                </span>
                <h4 className="text-white font-serif font-bold text-sm sm:text-base md:text-lg truncate max-w-xs sm:max-w-md md:max-w-xl">
                  {lightboxPhotos[lightboxIndex].title}
                </h4>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={closeLightbox}
                  className="p-2.5 sm:p-3 rounded-full bg-white/10 hover:bg-amber-500 hover:text-neutral-950 text-white transition-all duration-200 cursor-pointer shadow-lg active:scale-95"
                  title={getUiText('Kapat (ESC)', 'Close (ESC)', language)}
                >
                  <X className="w-5 h-5 sm:w-6 sm:h-6" />
                </button>
              </div>
            </motion.div>

            {/* Main Image Stage with Soft Transition */}
            <div
              className="relative flex-1 w-full max-w-6xl mx-auto flex items-center justify-center my-2 sm:my-4 overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Navigation Left Arrow */}
              {lightboxPhotos.length > 1 && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    prevLightboxPhoto();
                  }}
                  className="absolute left-2 sm:left-4 z-30 p-3 sm:p-4 rounded-full bg-black/60 hover:bg-amber-500 hover:text-neutral-950 text-white border border-white/10 transition-all duration-200 cursor-pointer shadow-2xl active:scale-90"
                  title={getUiText('Önceki Fotoğraf (←)', 'Previous Photo (←)', language)}
                >
                  <ChevronLeft className="w-6 h-6 sm:w-7 sm:h-7" />
                </button>
              )}

              {/* Animated Image */}
              <div className="relative w-full h-full flex items-center justify-center">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={lightboxPhotos[lightboxIndex].url}
                    initial={{ opacity: 0, scale: 0.94, y: 8 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.97, y: -8 }}
                    transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
                    className="max-w-full max-h-[72vh] flex flex-col items-center justify-center"
                  >
                    <img
                      src={lightboxPhotos[lightboxIndex].url}
                      alt={lightboxPhotos[lightboxIndex].title}
                      className="max-w-full max-h-[68vh] object-contain rounded-2xl shadow-2xl border border-white/10"
                    />
                    {lightboxPhotos[lightboxIndex].description && (
                      <motion.p
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.15 }}
                        className="mt-3 text-center text-xs sm:text-sm text-neutral-300 max-w-2xl px-4 line-clamp-2 bg-neutral-900/80 backdrop-blur-md py-1.5 px-4 rounded-full border border-white/10"
                      >
                        {lightboxPhotos[lightboxIndex].description}
                      </motion.p>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Navigation Right Arrow */}
              {lightboxPhotos.length > 1 && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    nextLightboxPhoto();
                  }}
                  className="absolute right-2 sm:right-4 z-30 p-3 sm:p-4 rounded-full bg-black/60 hover:bg-amber-500 hover:text-neutral-950 text-white border border-white/10 transition-all duration-200 cursor-pointer shadow-2xl active:scale-90"
                  title={getUiText('Sonraki Fotoğraf (→)', 'Next Photo (→)', language)}
                >
                  <ChevronRight className="w-6 h-6 sm:w-7 sm:h-7" />
                </button>
              )}
            </div>

            {/* Bottom Thumbnail Bar */}
            {lightboxPhotos.length > 1 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                transition={{ duration: 0.25, delay: 0.05 }}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-4xl mx-auto flex items-center justify-center gap-2 overflow-x-auto py-2 px-4 scrollbar-none z-20"
              >
                {lightboxPhotos.map((photo, tIdx) => (
                  <button
                    key={tIdx}
                    onClick={() => setLightboxIndex(tIdx)}
                    className={`relative rounded-xl overflow-hidden shrink-0 transition-all duration-200 cursor-pointer ${
                      tIdx === lightboxIndex
                        ? 'w-16 h-12 sm:w-20 sm:h-14 ring-2 ring-amber-500 scale-105 shadow-lg'
                        : 'w-12 h-10 sm:w-16 sm:h-11 opacity-40 hover:opacity-80'
                    }`}
                  >
                    <img
                      src={photo.url}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
