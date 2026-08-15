import DatePicker, { registerLocale } from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { tr, enUS } from "date-fns/locale";
registerLocale("tr", tr);
registerLocale("en", enUS);
import { getUiText } from "../../ui-translations";
import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { VillaLuxLogo } from '../common/VillaLuxLogo';

import {
  Calendar,
  Users,
  Home,
  ArrowRight,
  ShieldCheck,
  Award,
  Crown,
  Play,
  Image as ImageIcon,
  CheckCircle2,
} from 'lucide-react';

export const Hero: React.FC = () => {
  const { language, villas, openBookingWithDates, setActiveTab } = useApp();
  const [selectedVillaId, setSelectedVillaId] = useState<string>(villas[0]?.id || '');
  
  // Calculate dynamic default checkIn and checkOut (tomorrow & +6 nights)
  const defaultDates = React.useMemo(() => {
    const today = new Date();
    const inDate = new Date(today);
    inDate.setDate(today.getDate() + 1);
    const outDate = new Date(today);
    outDate.setDate(today.getDate() + 7);
    return {
      inStr: inDate.toISOString().split('T')[0],
      outStr: outDate.toISOString().split('T')[0],
    };
  }, []);

  const [checkIn, setCheckIn] = useState<string>(defaultDates.inStr);
  const [checkOut, setCheckOut] = useState<string>(defaultDates.outStr);

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (openBookingWithDates) {
      openBookingWithDates(selectedVillaId || undefined, checkIn, checkOut);
    }
  };

  return (
    <section id="home-section" className="relative min-h-[90vh] flex items-center justify-center overflow-hidden pt-24 pb-16 bg-neutral-950">
      {/* Background Image with Luxury Overlays */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none bg-neutral-950">
        <img 
          src="/DSC05109.jpg" 
          alt="Villa Lux Background" 
          className="w-full h-full object-cover object-center opacity-50"
          onError={(e) => {
            // Fallback to a dark background if the image hasn't been uploaded yet
            (e.target as HTMLImageElement).style.opacity = '0';
          }}
        />
        {/* Dark gradients to ensure text readability */}
        <div className="absolute inset-0 bg-neutral-950/60 mix-blend-multiply" />
        <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/40 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-b from-neutral-950/80 via-transparent to-transparent" />
      </div>

      {/* Hero Content Container */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-white mt-8 sm:mt-12">
        {/* Lux Group Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/15 border border-amber-400/40 text-amber-300 text-xs sm:text-sm font-semibold tracking-widest uppercase mb-6 backdrop-blur-md animate-pulse">
          <Crown className="w-4 h-4 text-amber-400" />
          <span>{getUiText('VILLA LUX • LUX GROUP', 'VILLA LUX • LUX GROUP', language)}</span>
        </div>

        {/* Brand Title - Official Gold Wreath & Lotus Emblem */}
        <VillaLuxLogo variant="hero" className="mb-6" />

        {/* Exact Slogan Requested by User */}
        <p className="text-lg sm:text-2xl md:text-3xl text-neutral-200 font-light max-w-3xl mx-auto mb-8 leading-relaxed">
          {language === 'tr'
            ? 'Seydikemer’in doğasında özel havuzlu lüks tatil'
            : 'Luxury holiday with private secluded pool in the nature of Seydikemer'}
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-14">
          <button
            onClick={() => {
              setActiveTab('booking');
              document.getElementById('booking-section')?.scrollIntoView({ behavior: 'smooth' });
            }}
            className="w-full sm:w-auto px-8 py-4 rounded-full bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 text-neutral-950 font-bold text-base shadow-xl hover:shadow-amber-500/40 hover:scale-105 transition-all flex items-center justify-center gap-2"
          >
            <span>{getUiText('Hemen Rezervasyon Yap', 'Book Direct Now', language)}</span>
            <ArrowRight className="w-5 h-5" />
          </button>

          <button
            onClick={() => {
              setActiveTab('contact');
              document.getElementById('contact-section')?.scrollIntoView({ behavior: 'smooth' });
            }}
            className="w-full sm:w-auto px-8 py-4 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/30 text-white font-semibold text-base transition-all flex items-center justify-center gap-2"
          >
            <span>{getUiText('Bize Ulaşın & İletişim', 'Contact Us', language)}</span>
          </button>
        </div>

        {/* Floating Search / Direct Reservation Calculator Bar */}
        <div className="max-w-4xl mx-auto bg-neutral-900/90 backdrop-blur-xl border border-amber-500/30 rounded-2xl p-4 sm:p-6 shadow-2xl">
          <form
            onSubmit={handleQuickSearch}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 items-end text-left"
          >
            {/* Villa Selector or Inquiry Mode */}
            <div>
              <label className="block text-xs uppercase tracking-wider text-amber-300 font-semibold mb-1 flex items-center gap-1.5">
                <Home className="w-3.5 h-3.5" />
                {getUiText('Villa Seçimi', 'Select Villa', language)}
              </label>
              {villas.length > 0 ? (
                <select
                  value={selectedVillaId}
                  onChange={(e) => setSelectedVillaId(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-700 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-amber-400"
                >
                  {villas.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name}
                    </option>
                  ))}
                </select>
              ) : (
                <div className="w-full bg-neutral-950 border border-neutral-700 rounded-xl px-3 py-2.5 text-xs sm:text-sm text-amber-300 font-medium">
                  {getUiText('Tüm Lüks Villa Seçenekleri', 'All Luxury Villa Options', language)}
                </div>
              )}
            </div>

            {/* Check-in Date */}
            <div>
              <label className="block text-xs uppercase tracking-wider text-amber-300 font-semibold mb-1 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                {getUiText('Giriş Tarihi', 'Check-in', language)}
              </label>
              <DatePicker
                selected={new Date(checkIn)}
                onChange={(date: Date | null) => { if (date) { const d = new Date(date.getTime() - date.getTimezoneOffset() * 60000); setCheckIn(d.toISOString().split("T")[0]); } }}
                selectsStart
                startDate={new Date(checkIn)}
                endDate={new Date(checkOut)}
                minDate={new Date()}
                locale={language === "tr" ? "tr" : "en"}
                dateFormat="dd MMMM yyyy"
                className="w-full bg-neutral-950 border border-neutral-700 rounded-xl px-3 py-2.5 text-sm font-semibold text-white focus:outline-none focus:border-amber-400 hover:border-amber-500/50 transition-colors cursor-pointer"
              />
            </div>

            {/* Check-out Date */}
            <div>
              <label className="block text-xs uppercase tracking-wider text-amber-300 font-semibold mb-1 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                {getUiText('Çıkış Tarihi', 'Check-out', language)}
              </label>
              <DatePicker
                selected={new Date(checkOut)}
                onChange={(date: Date | null) => { if (date) { const d = new Date(date.getTime() - date.getTimezoneOffset() * 60000); setCheckOut(d.toISOString().split("T")[0]); } }}
                selectsEnd
                startDate={new Date(checkIn)}
                endDate={new Date(checkOut)}
                minDate={new Date(checkIn)}
                locale={language === "tr" ? "tr" : "en"}
                dateFormat="dd MMMM yyyy"
                className="w-full bg-neutral-950 border border-neutral-700 rounded-xl px-3 py-2.5 text-sm font-semibold text-white focus:outline-none focus:border-amber-400 hover:border-amber-500/50 transition-colors cursor-pointer"
              />
            </div>

            {/* Calculate / Inquire Button */}
            <div>
              <button
                type="submit"
                className="w-full py-2.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-sm transition-all shadow-md flex items-center justify-center gap-2"
              >
                <span>{getUiText('Tarih Sorgula', 'Check Dates', language)}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>

          {/* Zero Commission Guarantee Strip */}
          <div className="mt-4 pt-3 border-t border-neutral-800 flex flex-wrap items-center justify-center gap-4 sm:gap-8 text-xs text-neutral-300">
            <span className="flex items-center gap-1.5 text-amber-400 font-semibold">
              <CheckCircle2 className="w-4 h-4" />
              {getUiText('Airbnb / Booking Komisyonu YOK', 'ZERO Airbnb/Booking Commissions', language)}
            </span>
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              {getUiText('%100 Korunaklı Özel Havuz', '100% Private Secluded Pool', language)}
            </span>
            <span className="flex items-center gap-1.5">
              <Award className="w-4 h-4 text-amber-400" />
              {getUiText('Lux Group Doğrudan Rezervasyon', 'Lux Group Direct Booking', language)}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
