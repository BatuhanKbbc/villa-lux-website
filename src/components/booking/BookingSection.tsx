import React, { useState, useMemo, useEffect } from 'react';
import { getUiText } from "../../ui-translations";
import { useApp } from '../../context/AppContext';
import { AirbnbCalendar } from './AirbnbCalendar';
import { fetchPricingData, calculateTotalPrice, PricingData } from '../../lib/pricing';
import { isRangeBlocked } from '../../utils/icalParser';
import {
  Calendar,
  Users,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  MessageCircle,
  Phone,
  ArrowRight,
  Info,
  Award,
  Wallet,
  Clock,
  Send,
} from 'lucide-react';

export const BookingSection: React.FC = () => {
  const {
    language,
    darkMode,
    siteSettings,
    selectedVilla,
    bookingCheckIn,
    setBookingCheckIn,
    bookingCheckOut,
    setBookingCheckOut,
    formatPrice,
  } = useApp();

  const checkIn = bookingCheckIn;
  const checkOut = bookingCheckOut;
  const setCheckIn = setBookingCheckIn;
  const setCheckOut = setBookingCheckOut;

  const [adults, setAdults] = useState<number>(2);
  const [childrenCount, setChildrenCount] = useState<number>(0);
  const [guestName, setGuestName] = useState<string>('');
  const [guestPhone, setGuestPhone] = useState<string>('');
  const [specialNotes, setSpecialNotes] = useState<string>('');
  const [formSent, setFormSent] = useState<boolean>(false);

  // Helper to calculate nights between check-in and check-out
  const nights = useMemo(() => {
    if (!checkIn || !checkOut || checkOut <= checkIn) return 0;
    const [y1, m1, d1] = checkIn.split('-').map(Number);
    const [y2, m2, d2] = checkOut.split('-').map(Number);
    const dt1 = new Date(Date.UTC(y1, m1 - 1, d1));
    const dt2 = new Date(Date.UTC(y2, m2 - 1, d2));
    return Math.round((dt2.getTime() - dt1.getTime()) / (1000 * 60 * 60 * 24));
  }, [checkIn, checkOut]);

  // Seçili villa için fiyatlandırma verisini (sezon fiyatları, özel gün fiyatları, temizlik ücreti) çek
  const [pricingData, setPricingData] = useState<PricingData | null>(null);
  useEffect(() => {
    if (!selectedVilla?.id) return;
    fetchPricingData(selectedVilla.id).then(setPricingData);
  }, [selectedVilla?.id]);

  const priceCalc = useMemo(() => {
    if (!pricingData || !checkIn || !checkOut) return null;
    return calculateTotalPrice(checkIn, checkOut, pricingData);
  }, [pricingData, checkIn, checkOut]);

  

  // Format date display for Turkish / English
  const monthNamesTr = [
    'Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran',
    'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık',
  ];
  const monthNamesEn = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];

  const formatDateDisplay = (dateStr: string) => {
    if (!dateStr) return getUiText('Seçiniz', 'Select', language);
    const parts = dateStr.split('-').map(Number);
    if (parts.length !== 3) return dateStr;
    const [y, m, d] = parts;
    const mName = language === 'tr' ? monthNamesTr[m - 1] : monthNamesEn[m - 1];
    return `${d} ${mName} ${y}`;
  };

  const handleSelectDates = (newCheckIn: string, newCheckOut: string) => {
    setCheckIn(newCheckIn);
    setCheckOut(newCheckOut);
  };

  // AirbnbCalendar'dan senkronize edilen, gerçek zamanlı bloklu tarihler (Airbnb + Booking.com)
  const [blockedDates, setBlockedDates] = useState<string[]>([]);
  const isSelectedRangeBlocked =
    !!checkIn && !!checkOut ? isRangeBlocked(checkIn, checkOut, blockedDates, true) : false;
  const canSubmitBooking = !!checkIn && !!checkOut && !isSelectedRangeBlocked;

    // WhatsApp reservation request generator
  const handleWhatsAppBooking = () => {
    const villaName = selectedVilla?.name || 'Villa Lux Saklıkent';

    let textTr = '';
    let textEn = '';

    if (checkIn && checkOut) {
      textTr = 'Merhaba Villa Lux! ' + villaName + ' için takviminizden müsait tarihleri seçtim ve doğrudan rezervasyon talebinde bulunmak istiyorum:\n\n' +
        '\uD83D\uDCC5 Giriş Tarihi: ' + formatDateDisplay(checkIn) + '\n' +
        '\uD83D\uDCC5 Çıkış Tarihi: ' + formatDateDisplay(checkOut) + '\n' +
        '\uD83C\uDF19 Konaklama Süresi: ' + nights + ' Gece\n' +
        (priceCalc && !priceCalc.hasUnpricedNights ? '\uD83D\uDCB0 Tahmini Toplam Fiyat: ' + formatPrice(priceCalc.total) + '\n' : '') +
        '\uD83D\uDC65 Misafir Sayısı: ' + adults + ' Yetişkin' + (childrenCount > 0 ? ', ' + childrenCount + ' Çocuk' : '') + '\n' +
        (guestName ? '\uD83D\uDC64 İsim: ' + guestName + '\n' : '') +
        (guestPhone ? '\uD83D\uDCDE Telefon: ' + guestPhone + '\n' : '') +
        (specialNotes ? '\uD83D\uDCDD Özel Not: ' + specialNotes + '\n' : '') +
        '\n\uD83D\uDCCC Komisyonsuz doğrudan rezervasyon fiyat teklifi ve ön ödeme detaylarını öğrenebilir miyim?';

      textEn = 'Hello Villa Lux! I have selected dates on your availability calendar for ' + villaName + ' and would like to request a direct booking:\n\n' +
        '\uD83D\uDCC5 Check-in: ' + formatDateDisplay(checkIn) + '\n' +
        '\uD83D\uDCC5 Check-out: ' + formatDateDisplay(checkOut) + '\n' +
        '\uD83C\uDF19 Stay Duration: ' + nights + ' Nights\n' +
        (priceCalc && !priceCalc.hasUnpricedNights ? '\uD83D\uDCB0 Estimated Total: ' + formatPrice(priceCalc.total) + '\n' : '') +
        '\uD83D\uDC65 Guests: ' + adults + ' Adults' + (childrenCount > 0 ? ', ' + childrenCount + ' Children' : '') + '\n' +
        (guestName ? '\uD83D\uDC64 Name: ' + guestName + '\n' : '') +
        (guestPhone ? '\uD83D\uDCDE Phone: ' + guestPhone + '\n' : '') +
        (specialNotes ? '\uD83D\uDCDD Note: ' + specialNotes + '\n' : '') +
        '\n\uD83D\uDCCC Could you please provide the direct booking no-commission rate offer and deposit details?';
    } else {
      textTr = 'Merhaba Villa Lux! ' + villaName + ' için müsaitlik durumu, fiyat teklifi ve doğrudan rezervasyon olanakları hakkında bilgi almak istiyorum:\n\n' +
        '\uD83D\uDC65 Misafir Sayısı: ' + adults + ' Yetişkin' + (childrenCount > 0 ? ', ' + childrenCount + ' Çocuk' : '') + '\n' +
        (guestName ? '\uD83D\uDC64 İsim: ' + guestName + '\n' : '') +
        (guestPhone ? '\uD83D\uDCDE Telefon: ' + guestPhone + '\n' : '') +
        (specialNotes ? '\uD83D\uDCDD Özel Not: ' + specialNotes + '\n' : '') +
        '\n\uD83D\uDCCC En uygun müsait tarihler ve komisyonsuz fiyat teklifi hakkında bilgi alabilir miyim?';

      textEn = 'Hello Villa Lux! I would like to inquire about availability, rates, and direct booking options for ' + villaName + ':\n\n' +
        '\uD83D\uDC65 Guests: ' + adults + ' Adults' + (childrenCount > 0 ? ', ' + childrenCount + ' Children' : '') + '\n' +
        (guestName ? '\uD83D\uDC64 Name: ' + guestName + '\n' : '') +
        (guestPhone ? '\uD83D\uDCDE Phone: ' + guestPhone + '\n' : '') +
        (specialNotes ? '\uD83D\uDCDD Note: ' + specialNotes + '\n' : '') +
        '\n\uD83D\uDCCC Could you please provide information on available dates and best direct offers?';
    }

    const message = encodeURIComponent(language === 'tr' ? textTr : textEn);
    const phone = siteSettings.whatsappNumber || '905370197153';
    window.open(`https://wa.me/${phone}?text=${message}`, '_blank');
  };

  const handleQuickFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmitBooking) return;
    setFormSent(true);
    handleWhatsAppBooking();
    setTimeout(() => setFormSent(false), 4000);
  };

  return (
    <section
      id="booking-section"
      className={`py-20 transition-colors ${
        darkMode ? 'bg-neutral-900 text-white' : 'bg-neutral-100 text-neutral-900'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 font-semibold text-xs tracking-wider uppercase mb-4 border border-amber-500/20 shadow-sm">
            <Award className="w-4 h-4 text-amber-500" />
            <span>
              {getUiText('0% KOMİSYON • DOĞRUDAN REZERVASYON', '0% COMMISSION • DIRECT BOOKING', language)}
            </span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-serif font-bold tracking-tight mb-4">
            {getUiText('Rezervasyon & Müsaitlik Takvimi', 'Booking & Availability Calendar', language)}
          </h2>

          <p className="text-base sm:text-lg text-neutral-600 dark:text-neutral-400 leading-relaxed">
            {getUiText('Takvimimizden güncel müsait günleri inceleyin, doğrudan Villa Lux güvencesiyle sıfır komisyon avantajıyla rezervasyon talebinde bulunun.', 'Check available dates on our calendar. Request your reservation directly under Villa Lux guarantee with 0% platform commission.', language)}
          </p>
        </div>

        {/* Calendar and Booking Form Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left / Top: Interactive Airbnb-Synced Calendar (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            <AirbnbCalendar
              checkIn={checkIn}
              checkOut={checkOut}
              onSelectDates={handleSelectDates}
              villaId={selectedVilla?.id}
              onBlockedDatesChange={setBlockedDates}
              specialPriceDates={pricingData?.overrides.map((o) => o.override_date) || []}
            />

            {/* Direct Booking Guarantees Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-2xl bg-white dark:bg-neutral-950/60 border border-neutral-200 dark:border-neutral-800 shadow-sm flex items-start gap-3">
                <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs sm:text-sm font-bold text-neutral-900 dark:text-white mb-0.5">
                    {getUiText('%100 Güvenli', '100% Secure', language)}
                  </h4>
                  <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-tight">
                    {getUiText('Doğrudan villa sahibi sözleşmesi', 'Direct villa owner contract', language)}
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white dark:bg-neutral-950/60 border border-neutral-200 dark:border-neutral-800 shadow-sm flex items-start gap-3">
                <div className="p-2 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 shrink-0">
                  <Wallet className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs sm:text-sm font-bold text-neutral-900 dark:text-white mb-0.5">
                    {getUiText('%18 Komisyon Yok', 'Zero Commission', language)}
                  </h4>
                  <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-tight">
                    {getUiText('Acente aracı ücreti ödemeyin', 'No third-party platform fees', language)}
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white dark:bg-neutral-950/60 border border-neutral-200 dark:border-neutral-800 shadow-sm flex items-start gap-3">
                <div className="p-2 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400 shrink-0">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs sm:text-sm font-bold text-neutral-900 dark:text-white mb-0.5">
                    {getUiText('7/24 VIP Asistan', '24/7 VIP Concierge', language)}
                  </h4>
                  <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-tight">
                    {getUiText('Anında rezervasyon teyidi', 'Instant booking response', language)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right / Bottom: Reservation Inquiry Card (5 cols) */}
          <div className="lg:col-span-5 bg-neutral-950/90 border border-amber-500/30 rounded-3xl p-6 sm:p-8 shadow-2xl backdrop-blur-xl space-y-6 text-white sticky top-24">
            <div className="flex items-center justify-between border-b border-neutral-800 pb-4">
              <div>
                <span className="text-xs uppercase tracking-wider text-amber-400 font-bold block">
                  {getUiText('Doğrudan Fiyat & Rezervasyon', 'Direct Booking & Rate Request', language)}
                </span>
                <h3 className="text-xl font-bold text-white mt-0.5">
                  {getUiText('Tarih ve Talep Özeti', 'Booking Summary', language)}
                </h3>
              </div>
              <div
                className={`px-3 py-1 rounded-full border text-xs font-bold flex items-center gap-1.5 ${
                  isSelectedRangeBlocked
                    ? 'bg-red-500/15 border-red-500/30 text-red-400'
                    : 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400'
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    isSelectedRangeBlocked ? 'bg-red-400' : 'bg-emerald-400 animate-ping'
                  }`}
                ></span>
                <span>
                  {isSelectedRangeBlocked
                    ? getUiText('Bu Tarihler Dolu', 'Dates Unavailable', language)
                    : getUiText('Müsaitlik Açık', 'Available', language)}
                </span>
              </div>
            </div>

            {/* Selected Dates Display Box */}
            <div className="grid grid-cols-2 gap-3 p-4 rounded-2xl bg-neutral-900/90 border border-neutral-800">
              <div className="space-y-1">
                <div className="text-[11px] text-neutral-400 uppercase font-semibold flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-amber-400" />
                  <span>{getUiText('Giriş Tarihi', 'Check-In', language)}</span>
                </div>
                <div className="text-sm sm:text-base font-bold text-amber-300">
                  {formatDateDisplay(checkIn)}
                </div>
              </div>

              <div className="space-y-1 border-l border-neutral-800 pl-3">
                <div className="text-[11px] text-neutral-400 uppercase font-semibold flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-amber-400" />
                  <span>{getUiText('Çıkış Tarihi', 'Check-Out', language)}</span>
                </div>
                <div className="text-sm sm:text-base font-bold text-amber-300">
                  {formatDateDisplay(checkOut)}
                </div>
              </div>
            </div>

            {/* Total Nights Banner */}
            <div className="flex items-center justify-between px-4 py-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs sm:text-sm">
              <span className="text-neutral-300">
                {getUiText('Seçilen Konaklama Süresi:', 'Selected Duration:', language)}
              </span>
              <span className="font-bold text-amber-400">
                {nights > 0
                  ? `${nights} ${getUiText('Gece', 'Nights', language)}`
                  : getUiText('Lütfen çıkış tarihi seçiniz', 'Please pick checkout', language)}
              </span>
            </div>

            {/* Total Price Card */}
            {checkIn && checkOut && priceCalc && (
              <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/5 overflow-hidden">
                {priceCalc.hasUnpricedNights ? (
                  <div className="px-4 py-3 text-xs sm:text-sm text-amber-300 flex items-start gap-2">
                    <Info className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>
                      {getUiText(
                        'Seçili tarihlerin bir kısmı için fiyat tanımlı değil. Net fiyat teklifi WhatsApp üzerinden iletilecektir.',
                        'Pricing is not set for part of the selected dates. An exact quote will be sent via WhatsApp.',
                        language
                      )}
                    </span>
                  </div>
                ) : (
                  <div className="px-4 py-3.5 space-y-1.5 text-xs sm:text-sm">
                    <div className="flex items-center justify-between text-neutral-300">
                      <span>
                        {priceCalc.nights} {getUiText('gece', 'nights', language)}
                      </span>
                      <span>{formatPrice(priceCalc.subtotal)}</span>
                    </div>
                    {priceCalc.cleaningFeeTRY > 0 && (
                      <div className="flex items-center justify-between text-neutral-300">
                        <span>{getUiText('Temizlik Ücreti', 'Cleaning Fee', language)}</span>
                        <span>{formatPrice(priceCalc.cleaningFeeTRY)}</span>
                      </div>
                    )}
                    <div className="flex items-center justify-between pt-2 mt-1 border-t border-emerald-500/20">
                      <span className="font-bold text-white text-sm sm:text-base">
                        {getUiText('Toplam Fiyat', 'Total Price', language)}
                      </span>
                      <span className="font-black text-emerald-400 text-base sm:text-lg">
                        {formatPrice(priceCalc.total)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-neutral-500 pt-1">
                      <span>{getUiText('İade Edilebilir Hasar Depozitosu (girişte alınır)', 'Refundable Damage Deposit (collected at check-in)', language)}</span>
                      <span>{formatPrice(3000)}</span>
                    </div>
                    {priceCalc.minStayViolation && (
                      <p className="text-[11px] text-amber-400 pt-1">
                        {getUiText(
                          `Bu sezon için minimum konaklama süresi ${priceCalc.minStayViolation.required} gecedir.`,
                          `Minimum stay for this season is ${priceCalc.minStayViolation.required} nights.`,
                          language
                        )}
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Guest Count Selector */}
            <div className="grid grid-cols-2 gap-4">
              {/* Adults */}
              <div className="p-3.5 rounded-xl bg-neutral-900 border border-neutral-800">
                <label className="block text-xs text-neutral-400 mb-1.5 flex items-center gap-1">
                  <Users className="w-3.5 h-3.5 text-amber-400" />
                  <span>{getUiText('Yetişkin', 'Adults', language)}</span>
                </label>
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setAdults((prev) => Math.max(1, prev - 1))}
                    className="w-8 h-8 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-white font-bold flex items-center justify-center text-sm"
                  >
                    -
                  </button>
                  <span className="font-bold text-base text-white">{adults}</span>
                  <button
                    type="button"
                    onClick={() => setAdults((prev) => Math.min(12, prev + 1))}
                    className="w-8 h-8 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-white font-bold flex items-center justify-center text-sm"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Children */}
              <div className="p-3.5 rounded-xl bg-neutral-900 border border-neutral-800">
                <label className="block text-xs text-neutral-400 mb-1.5 flex items-center gap-1">
                  <Users className="w-3.5 h-3.5 text-amber-400" />
                  <span>{getUiText('Çocuk (0-12)', 'Children', language)}</span>
                </label>
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setChildrenCount((prev) => Math.max(0, prev - 1))}
                    className="w-8 h-8 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-white font-bold flex items-center justify-center text-sm"
                  >
                    -
                  </button>
                  <span className="font-bold text-base text-white">{childrenCount}</span>
                  <button
                    type="button"
                    onClick={() => setChildrenCount((prev) => Math.min(8, prev + 1))}
                    className="w-8 h-8 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-white font-bold flex items-center justify-center text-sm"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            {/* Quick Contact Form */}
            <form onSubmit={handleQuickFormSubmit} className="space-y-3 pt-2">
              <div>
                <label htmlFor="guest-name" className="block text-[11px] font-semibold text-neutral-400 mb-1">
                  {getUiText('Adınız Soyadınız', 'Your Full Name', language)}
                </label>
                <input
                  id="guest-name"
                  type="text"
                  placeholder={getUiText('Adınız Soyadınız', 'Your Full Name', language)}
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-4 py-2.5 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-amber-400 transition-colors"
                />
              </div>

              <div>
                <label htmlFor="guest-phone" className="block text-[11px] font-semibold text-neutral-400 mb-1">
                  {getUiText('Telefon Numaranız', 'Phone Number', language)}
                </label>
                <input
                  id="guest-phone"
                  type="tel"
                  placeholder={getUiText('Telefon Numaranız (+90...)', 'Phone Number', language)}
                  value={guestPhone}
                  onChange={(e) => setGuestPhone(e.target.value)}
                  className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-4 py-2.5 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-amber-400 transition-colors"
                />
              </div>

              <div>
                <label htmlFor="guest-notes" className="block text-[11px] font-semibold text-neutral-400 mb-1">
                  {getUiText('Özel İstekleriniz', 'Special Requests', language)}
                </label>
                <textarea
                  id="guest-notes"
                  rows={2}
                  placeholder={
                    getUiText('Özel istekleriniz, balayı veya aile konaklama talepleriniz...', 'Special notes, honeymoon or family requests...', language)
                  }
                  value={specialNotes}
                  onChange={(e) => setSpecialNotes(e.target.value)}
                  className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-4 py-2.5 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-amber-400 transition-colors resize-none"
                />
              </div>

              {isSelectedRangeBlocked && (
                <div className="flex items-start gap-2 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/25 text-xs text-red-300">
                  <Info className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>
                    {getUiText(
                      'Seçtiğiniz tarih aralığı dolu görünüyor. Lütfen yukarıdaki takvimden müsait (yeşil) tarihleri seçin.',
                      'Your selected date range appears to be booked. Please choose available (green) dates from the calendar above.',
                      language
                    )}
                  </span>
                </div>
              )}

              {/* Primary Action Button: WhatsApp */}
              <button
                type="submit"
                disabled={!canSubmitBooking}
                className={`w-full py-4 rounded-2xl font-bold text-sm sm:text-base shadow-xl transition-all flex items-center justify-center gap-2.5 ${
                  canSubmitBooking
                    ? 'bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-neutral-950 hover:shadow-emerald-500/20 hover:scale-[1.01] active:scale-[0.99]'
                    : 'bg-neutral-800 text-neutral-500 cursor-not-allowed'
                }`}
              >
                {formSent ? (
                  <>
                    <CheckCircle2 className="w-5 h-5 fill-neutral-950" />
                    <span>{getUiText('Yönlendiriliyor...', 'Redirecting...', language)}</span>
                  </>
                ) : (
                  <>
                    <MessageCircle className="w-5 h-5 fill-neutral-950" />
                    <span>
                      {getUiText('WhatsApp ile Fiyat & Rezervasyon Al', 'Request Booking via WhatsApp', language)}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              {/* Secondary Action: Direct Phone Call */}
              <a
                href={`tel:${siteSettings.phone || '+905370197153'}`}
                className="w-full py-3 rounded-2xl bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-neutral-300 hover:text-white font-semibold text-xs sm:text-sm transition-all flex items-center justify-center gap-2"
              >
                <Phone className="w-4 h-4 text-amber-400" />
                <span>
                  {getUiText('VIP Destek Hattını Ara: ', 'Call VIP Concierge: ', language)}
                  {siteSettings.phone || '+90 537 019 71 53'}
                </span>
              </a>
            </form>

            {/* Zero Commission Trust Footer Note */}
            <div className="p-3 rounded-xl bg-amber-500/5 border border-amber-500/15 text-[11px] text-neutral-400 leading-relaxed flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
              <span>
                {getUiText('Talebiniz doğrudan villa yöneticisine iletilir. Acente komisyonsuz en avantajlı fiyat teklifi sunulur.', 'Your request goes directly to the villa management. Best direct price guaranteed with zero extra fees.', language)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
