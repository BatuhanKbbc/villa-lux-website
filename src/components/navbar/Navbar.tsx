import { getUiText } from "../../ui-translations";
import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {  useApp } from '../../context/AppContext';
import {  Currency } from '../../types/villa';
import {  VillaLuxLogo } from '../common/VillaLuxLogo';
import { 
  Moon,
  Sun,
  Globe,
  Menu,
  X,
  PhoneCall,
  CalendarCheck,
  ChevronDown,
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const {
    language,
    setLanguage,
    currency,
    setCurrency,
    darkMode,
    toggleDarkMode,
    activeTab,
    setActiveTab,
  } = useApp();

  const navigate = useNavigate();
  const location = useLocation();

  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [currencyDropdownOpen, setCurrencyDropdownOpen] = useState(false);
  const [languageDropdownOpen, setLanguageDropdownOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 30) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navItems = [
    { id: 'home', label: { tr: 'Ana Sayfa', en: 'Home', de: 'Startseite', ru: 'Главная', es: 'Inicio' } },
    { id: 'villas', label: { tr: 'Villalarımız', en: 'Our Villas', de: 'Unsere Villen', ru: 'Наши виллы', es: 'Nuestras Villas' } },
    { id: 'gallery', label: { tr: 'Galeri', en: 'Gallery', de: 'Galerie', ru: 'Галерея', es: 'Galería' } },
    { id: 'attractions', label: { tr: 'Gezilecek Yerler', en: 'Attractions', de: 'Sehenswürdigkeiten', ru: 'Достопримечательности', es: 'Atracciones' } },
    { id: 'transfer', label: { tr: 'VIP Transfer ve Araç Kiralama', en: 'VIP Transfer & Car Rental', de: 'VIP-Transfer & Autovermietung', ru: 'VIP-трансфер и аренда авто', es: 'Traslado VIP y Alquiler de Coche' } },
    { id: 'reviews', label: { tr: 'Yorumlar', en: 'Reviews', de: 'Bewertungen', ru: 'Отзывы', es: 'Opiniones' } },
    { id: 'blog', label: { tr: 'Blog', en: 'Blog', de: 'Blog', ru: 'Блог', es: 'Blog' } },
    { id: 'booking', label: { tr: 'Rezervasyon & Fiyat', en: 'Booking & Rates', de: 'Buchung & Preise', ru: 'Бронирование и цены', es: 'Reservas y Tarifas' } },
    { id: 'contact', label: { tr: 'İletişim', en: 'Contact', de: 'Kontakt', ru: 'Контакты', es: 'Contacto' } },
  ];

  const handleNavClick = (id: string) => {
    setMobileMenuOpen(false);

    if (id === 'blog') {
      navigate('/blog');
      return;
    }

    if (location.pathname !== '/') {
      // Ana sayfa dışındaysak, önce ana sayfaya dönüp ilgili bölüme kaydırıyoruz
      navigate(`/#${id}-section`);
      return;
    }

    setActiveTab(id);
    const el = document.getElementById(`${id}-section`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Kaydırma sırasında hangi bölümün görünümde olduğunu izleyip menüde otomatik vurgula
  // (sadece ana sayfadayken anlamlı, blog gibi ayrı sayfalarda çalıştırılmaz)
  useEffect(() => {
    if (location.pathname !== '/') return;
    const sectionIds = navItems.filter((item) => item.id !== 'blog').map((item) => item.id);
    const handleScrollSpy = () => {
      const scrollPosition = window.scrollY + 140; // navbar yüksekliği + pay
      let current = sectionIds[0];
      for (const id of sectionIds) {
        const el = document.getElementById(`${id}-section`);
        if (el && el.offsetTop <= scrollPosition) {
          current = id;
        }
      }
      setActiveTab(current);
    };
    window.addEventListener('scroll', handleScrollSpy, { passive: true });
    handleScrollSpy();
    return () => window.removeEventListener('scroll', handleScrollSpy);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname]);

  const currencies: { code: Currency; symbol: string; label: string }[] = [
    { code: 'TRY', symbol: '₺', label: 'TRY' },
    { code: 'EUR', symbol: '€', label: 'EUR' },
    { code: 'USD', symbol: '$', label: 'USD' },
    { code: 'GBP', symbol: '£', label: 'GBP' },
  ];

  const languages: { code: import('../../types/villa').Language; label: string }[] = [
    { code: 'tr', label: 'Türkçe (TR)' },
    { code: 'en', label: 'English (EN)' },
    { code: 'de', label: 'Deutsch (DE)' },
    { code: 'ru', label: 'Русский (RU)' },
    { code: 'es', label: 'Español (ES)' },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? darkMode
            ? 'bg-neutral-950/95 backdrop-blur-md border-b border-amber-500/20 shadow-xl'
            : 'bg-white/95 backdrop-blur-md border-b border-amber-500/20 shadow-lg'
          : 'bg-gradient-to-b from-black/90 via-black/50 to-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20 gap-2 lg:gap-4">
          {/* Logo */}
          <div
            onClick={() => handleNavClick('home')}
            className="cursor-pointer flex items-center shrink-0 group py-1"
          >
            <VillaLuxLogo variant="navbar" tone={scrolled && !darkMode ? 'dark' : 'light'} />
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden xl:flex items-center justify-center gap-0.5 2xl:gap-1 flex-1 max-w-4xl 2xl:max-w-5xl mx-2">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              const labelText = (item.label[language] || item.label.en) || item.label.en;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  className={`px-2.5 py-1.5 xl:px-3 xl:py-1.5 text-[13px] xl:text-[14px] font-medium tracking-wide transition-all rounded-full relative flex items-center justify-center text-center leading-tight max-w-[6.5rem] xl:max-w-[7.5rem] ${
                    isActive
                      ? 'text-amber-400 font-semibold bg-amber-500/10'
                      : scrolled && !darkMode
                      ? 'text-neutral-700 hover:text-amber-600 hover:bg-black/5'
                      : 'text-neutral-200 hover:text-amber-300 hover:bg-white/5'
                  }`}
                >
                  <span>{labelText}</span>
                  {isActive && (
                    <span className="absolute -bottom-1 left-3 right-3 h-[2px] bg-gradient-to-r from-amber-400 via-amber-300 to-amber-400 rounded-full shadow-[0_0_8px_rgba(251,191,36,0.8)]"></span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Controls: Currency, Language, Dark Mode & CTA */}
          <div className="hidden sm:flex items-center gap-1.5 lg:gap-2 shrink-0">
            {/* Currency Dropdown */}
            <div className="relative">
              <button
                onClick={() => {
                  setCurrencyDropdownOpen(!currencyDropdownOpen);
                  setLanguageDropdownOpen(false);
                }}
                className={`h-9 px-2.5 sm:px-3 rounded-full text-xs font-semibold border transition-all flex items-center gap-1 whitespace-nowrap ${
                  scrolled && !darkMode
                    ? 'border-neutral-300 bg-neutral-100/90 text-neutral-800 hover:border-amber-500 shadow-sm'
                    : 'border-white/20 bg-black/40 text-neutral-200 hover:border-amber-400/70'
                }`}
              >
                <span>{currency}</span>
                <ChevronDown className="w-3 h-3 opacity-70" />
              </button>
              {currencyDropdownOpen && (
                <div
                  className={`absolute right-0 mt-2 w-28 rounded-xl shadow-2xl py-1 z-50 border backdrop-blur-md ${
                    darkMode
                      ? 'bg-neutral-900/95 border-neutral-800 text-white'
                      : 'bg-white/95 border-neutral-200 text-neutral-800'
                  }`}
                >
                  {currencies.map((c) => (
                    <button
                      key={c.code}
                      onClick={() => {
                        setCurrency(c.code);
                        setCurrencyDropdownOpen(false);
                      }}
                      className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-amber-500/10 transition-colors ${
                        currency === c.code ? 'font-bold text-amber-500' : ''
                      }`}
                    >
                      <span>{c.label}</span>
                      <span className="opacity-70 font-mono">{c.symbol}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Language Switch */}
            <div className="relative">
              <button
                onClick={() => {
                  setLanguageDropdownOpen(!languageDropdownOpen);
                  setCurrencyDropdownOpen(false);
                }}
                className={`h-9 px-2.5 sm:px-3 rounded-full text-xs font-semibold border transition-all flex items-center gap-1.5 whitespace-nowrap ${
                  scrolled && !darkMode
                    ? 'border-neutral-300 bg-neutral-100/90 text-neutral-800 hover:border-amber-500 shadow-sm'
                    : 'border-white/20 bg-black/40 text-neutral-200 hover:border-amber-400/70'
                }`}
              >
                <Globe className="w-3.5 h-3.5 text-amber-400" />
                <span>{language.toUpperCase()}</span>
                <ChevronDown className="w-3 h-3 opacity-70" />
              </button>
              {languageDropdownOpen && (
                <div
                  className={`absolute right-0 mt-2 w-36 rounded-xl shadow-2xl py-1 z-50 border backdrop-blur-md ${
                    darkMode
                      ? 'bg-neutral-900/95 border-neutral-800 text-white'
                      : 'bg-white/95 border-neutral-200 text-neutral-800'
                  }`}
                >
                  {languages.map((l) => (
                    <button
                      key={l.code}
                      onClick={() => {
                        setLanguage(l.code);
                        setLanguageDropdownOpen(false);
                      }}
                      className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-amber-500/10 transition-colors ${
                        language === l.code ? 'font-bold text-amber-500' : ''
                      }`}
                    >
                      <span>{l.label}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Dark Mode Switch */}
            <button
              onClick={toggleDarkMode}
              className={`w-9 h-9 flex items-center justify-center rounded-full border transition-all duration-300 transform active:scale-95 shrink-0 ${
                scrolled && !darkMode
                  ? 'border-neutral-300 bg-neutral-100/90 text-neutral-800 hover:border-amber-500 shadow-sm'
                  : 'border-white/20 bg-black/40 text-neutral-200 hover:border-amber-400/70'
              }`}
              title={darkMode ? 'Gündüz Modu' : 'Karanlık Mod'}
              aria-label="Toggle Dark Mode"
            >
              <div className="relative w-4 h-4 flex items-center justify-center">
                <Sun
                  className={`absolute inset-0 w-4 h-4 text-amber-400 transition-all duration-500 transform ${
                    darkMode
                      ? 'opacity-100 rotate-0 scale-100'
                      : 'opacity-0 -rotate-90 scale-50 pointer-events-none'
                  }`}
                />
                <Moon
                  className={`absolute inset-0 w-4 h-4 text-neutral-300 transition-all duration-500 transform ${
                    darkMode
                      ? 'opacity-0 rotate-90 scale-50 pointer-events-none'
                      : 'opacity-100 rotate-0 scale-100'
                  }`}
                />
              </div>
            </button>

            {/* Book Now Button */}
            <button
              onClick={() => handleNavClick('booking')}
              className="h-9 px-3.5 sm:px-4 rounded-full bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 text-neutral-950 font-bold text-xs sm:text-sm tracking-wide shadow-md hover:shadow-amber-500/30 hover:scale-105 active:scale-95 transition-all flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <CalendarCheck className="w-4 h-4" />
              <span className="hidden xl:inline">{getUiText('Rezervasyon', 'Book Now', language)}</span>
            </button>
          </div>

          {/* Mobile Menu Toggle Button */}
          <div className="flex items-center gap-2 xl:hidden">
            <button
              onClick={toggleDarkMode}
              className="w-9 h-9 flex items-center justify-center rounded-full border border-white/20 bg-black/40 text-amber-400"
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="w-9 h-9 flex items-center justify-center rounded-lg text-amber-400 hover:bg-white/10"
              aria-label="Toggle Navigation Menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div
          className={`xl:hidden border-b transition-all px-4 pt-3 pb-6 ${
            darkMode ? 'bg-neutral-950/95 border-neutral-800' : 'bg-white/95 border-neutral-200 shadow-2xl'
          }`}
        >
          <div className="flex flex-col gap-2">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  className={`w-full text-left px-4 py-2.5 rounded-lg font-medium transition-all flex items-center justify-between ${
                    isActive
                      ? 'bg-amber-500/20 text-amber-500 font-bold'
                      : darkMode
                      ? 'text-neutral-200 hover:bg-neutral-900'
                      : 'text-neutral-800 hover:bg-neutral-100'
                  }`}
                >
                  <span>{(item.label[language] || item.label.en) || item.label.en}</span>
                  {isActive && <span className="w-2 h-2 rounded-full bg-amber-500"></span>}
                </button>
              );
            })}

            {/* Mobile Language selector */}
            <div className="flex items-center justify-between px-4 py-2 mt-2 border-t border-neutral-500/20">
              <span className="text-xs font-semibold uppercase text-neutral-600 dark:text-neutral-400">
                {getUiText('Dil Seçimi', 'Language', language)}
              </span>
              <div className="flex flex-wrap justify-end gap-1">
                {languages.map((l) => (
                  <button
                    key={l.code}
                    onClick={() => setLanguage(l.code)}
                    className={`px-2.5 py-1 text-xs rounded font-bold uppercase transition-colors ${
                      language === l.code
                        ? 'bg-amber-500 text-neutral-950'
                        : darkMode
                        ? 'bg-neutral-800 text-neutral-300 hover:bg-neutral-700'
                        : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
                    }`}
                  >
                    {l.code}
                  </button>
                ))}
              </div>
            </div>

            {/* Mobile Currency selector */}
            <div className="flex items-center justify-between px-4 py-2 mt-2 border-t border-neutral-500/20">
              <span className="text-xs font-semibold uppercase text-neutral-600 dark:text-neutral-400">
                {getUiText('Para Birimi', 'Currency', language)}
              </span>
              <div className="flex gap-1">
                {currencies.map((c) => (
                  <button
                    key={c.code}
                    onClick={() => setCurrency(c.code)}
                    className={`px-2.5 py-1 text-xs rounded font-bold transition-colors ${
                      currency === c.code
                        ? 'bg-amber-500 text-neutral-950'
                        : darkMode
                        ? 'bg-neutral-800 text-neutral-300 hover:bg-neutral-700'
                        : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Mobile Book Now CTA */}
            <button
              onClick={() => handleNavClick('booking')}
              className="mt-3 w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 text-neutral-950 font-bold text-center flex items-center justify-center gap-2 shadow-lg"
            >
              <CalendarCheck className="w-5 h-5" />
              <span>{getUiText('Hemen Rezervasyon Yap', 'Book Now', language)}</span>
            </button>

            {/* Direct Phone link */}
            <a
              href="tel:+905370197153"
              className="w-full py-2.5 rounded-xl border border-amber-500/30 text-amber-400 font-semibold text-center text-xs flex items-center justify-center gap-2"
            >
              <PhoneCall className="w-4 h-4" />
              <span>+90 537 019 71 53 (7/24 VIP Danışma)</span>
            </a>
          </div>
        </div>
      )}
    </header>
  );
};
