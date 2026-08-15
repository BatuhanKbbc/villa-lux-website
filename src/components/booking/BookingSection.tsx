import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { AirbnbCalendar } from './AirbnbCalendar';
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
    if (!dateStr) return language === 'tr' ? 'Seçiniz' : 'Select';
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

    // WhatsApp reservation request generator
  const handleWhatsAppBooking = () => {
    const villaName = selectedVilla?.name || 'Villa Lux Saklıkent';

    let textTr = '';
    let textEn = '';

    if (checkIn && checkOut) {
      textTr = 'Merhaba Villa Lux Group! ' + villaName + ' için takviminizden müsait tarihleri seçtim ve doğrudan rezervasyon talebinde bulunmak istiyorum:\n\n' +
        '\uD83D\uDCC5 Giriş Tarihi: ' + formatDateDisplay(checkIn) + '\n' +
        '\uD83D\uDCC5 Çıkış Tarihi: ' + formatDateDisplay(checkOut) + '\n' +
        '\uD83C\uDF19 Konaklama Süresi: ' + nights + ' Gece\n' +
        '\uD83D\uDC65 Misafir Sayısı: ' + adults + ' Yetişkin' + (childrenCount > 0 ? ', ' + childrenCount + ' Çocuk' : '') + '\n' +
        (guestName ? '\uD83D\uDC64 İsim: ' + guestName + '\n' : '') +
        (guestPhone ? '\uD83D\uDCDE Telefon: ' + guestPhone + '\n' : '') +
        (specialNotes ? '\uD83D\uDCDD Özel Not: ' + specialNotes + '\n' : '') +
        '\n\uD83D\uDCCC Komisyonsuz doğrudan rezervasyon fiyat teklifi ve ön ödeme detaylarını öğrenebilir miyim?';

      textEn = 'Hello Villa Lux Group! I have selected dates on your availability calendar for ' + villaName + ' and would like to request a direct booking:\n\n' +
        '\uD83D\uDCC5 Check-in: ' + formatDateDisplay(checkIn) + '\n' +
        '\uD83D\uDCC5 Check-out: ' + formatDateDisplay(checkOut) + '\n' +
        '\uD83C\uDF19 Stay Duration: ' + nights + ' Nights\n' +
        '\uD83D\uDC65 Guests: ' + adults + ' Adults' + (childrenCount > 0 ? ', ' + childrenCount + ' Children' : '') + '\n' +
        (guestName ? '\uD83D\uDC64 Name: ' + guestName + '\n' : '') +
        (guestPhone ? '\uD83D\uDCDE Phone: ' + guestPhone + '\n' : '') +
        (specialNotes ? '\uD83D\uDCDD Note: ' + specialNotes + '\n' : '') +
        '\n\uD83D\uDCCC Could you please provide the direct booking no-commission rate offer and deposit details?';
    } else {
      textTr = 'Merhaba Villa Lux Group! ' + villaName + ' için müsaitlik durumu, fiyat teklifi ve doğrudan rezervasyon olanakları hakkında bilgi almak istiyorum:\n\n' +
        '\uD83D\uDC65 Misafir Sayısı: ' + adults + ' Yetişkin' + (childrenCount > 0 ? ', ' + childrenCount + ' Çocuk' : '') + '\n' +
        (guestName ? '\uD83D\uDC64 İsim: ' + guestName + '\n' : '') +
        (guestPhone ? '\uD83D\uDCDE Telefon: ' + guestPhone + '\n' : '') +
        (specialNotes ? '\uD83D\uDCDD Özel Not: ' + specialNotes + '\n' : '') +
        '\n\uD83D\uDCCC En uygun müsait tarihler ve komisyonsuz fiyat teklifi hakkında bilgi alabilir miyim?';

      textEn = 'Hello Villa Lux Group! I would like to inquire about availability, rates, and direct booking options for ' + villaName + ':\n\n' +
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
              {language === 'tr'
                ? '0% KOMİSYON • DOĞRUDAN REZERVASYON'
                : '0% COMMISSION • DIRECT BOOKING'}
            </span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-serif font-bold tracking-tight mb-4">
            {language === 'tr' ? 'Rezervasyon & Müsaitlik Takvimi' : 'Booking & Availability Calendar'}
          </h2>

          <p className="text-base sm:text-lg text-neutral-600 dark:text-neutral-400 leading-relaxed">
            {language === 'tr'
              ? 'Takvimimizden güncel müsait günleri inceleyin, doğrudan Lux Group güvencesiyle sıfır komisyon avantajıyla rezervasyon talebinde bulunun.'
              : 'Check available dates on our calendar. Request your reservation directly under Lux Group guarantee with 0% platform commission.'}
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
              icalUrl={siteSettings.airbnbIcalUrl}
            />

            {/* Direct Booking Guarantees Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-2xl bg-white dark:bg-neutral-950/60 border border-neutral-200 dark:border-neutral-800 shadow-sm flex items-start gap-3">
                <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs sm:text-sm font-bold text-neutral-900 dark:text-white mb-0.5">
                    {language === 'tr' ? '%100 Güvenli' : '100% Secure'}
                  </h4>
                  <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-tight">
                    {language === 'tr' ? 'Doğrudan villa sahibi sözleşmesi' : 'Direct villa owner contract'}
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white dark:bg-neutral-950/60 border border-neutral-200 dark:border-neutral-800 shadow-sm flex items-start gap-3">
                <div className="p-2 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 shrink-0">
                  <Wallet className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs sm:text-sm font-bold text-neutral-900 dark:text-white mb-0.5">
                    {language === 'tr' ? '%18 Komisyon Yok' : 'Zero Commission'}
                  </h4>
                  <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-tight">
                    {language === 'tr' ? 'Acente aracı ücreti ödemeyin' : 'No third-party platform fees'}
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white dark:bg-neutral-950/60 border border-neutral-200 dark:border-neutral-800 shadow-sm flex items-start gap-3">
                <div className="p-2 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400 shrink-0">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs sm:text-sm font-bold text-neutral-900 dark:text-white mb-0.5">
                    {language === 'tr' ? '7/24 VIP Asistan' : '24/7 VIP Concierge'}
                  </h4>
                  <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-tight">
                    {language === 'tr' ? 'Anında rezervasyon teyidi' : 'Instant booking response'}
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
                  {language === 'tr' ? 'Doğrudan Fiyat & Rezervasyon' : 'Direct Booking & Rate Request'}
                </span>
                <h3 className="text-xl font-bold text-white mt-0.5">
                  {language === 'tr' ? 'Tarih ve Talep Özeti' : 'Booking Summary'}
                </h3>
              </div>
              <div className="px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-bold flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                <span>{language === 'tr' ? 'Müsaitlik Açık' : 'Available'}</span>
              </div>
            </div>

            {/* Selected Dates Display Box */}
            <div className="grid grid-cols-2 gap-3 p-4 rounded-2xl bg-neutral-900/90 border border-neutral-800">
              <div className="space-y-1">
                <div className="text-[11px] text-neutral-400 uppercase font-semibold flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-amber-400" />
                  <span>{language === 'tr' ? 'Giriş Tarihi' : 'Check-In'}</span>
                </div>
                <div className="text-sm sm:text-base font-bold text-amber-300">
                  {formatDateDisplay(checkIn)}
                </div>
              </div>

              <div className="space-y-1 border-l border-neutral-800 pl-3">
                <div className="text-[11px] text-neutral-400 uppercase font-semibold flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-amber-400" />
                  <span>{language === 'tr' ? 'Çıkış Tarihi' : 'Check-Out'}</span>
                </div>
                <div className="text-sm sm:text-base font-bold text-amber-300">
                  {formatDateDisplay(checkOut)}
                </div>
              </div>
            </div>

            {/* Total Nights Banner */}
            <div className="flex items-center justify-between px-4 py-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs sm:text-sm">
              <span className="text-neutral-300">
                {language === 'tr' ? 'Seçilen Konaklama Süresi:' : 'Selected Duration:'}
              </span>
              <span className="font-bold text-amber-400">
                {nights > 0
                  ? `${nights} ${language === 'tr' ? 'Gece' : 'Nights'}`
                  : language === 'tr'
                  ? 'Lütfen çıkış tarihi seçiniz'
                  : 'Please pick checkout'}
              </span>
            </div>

            {/* Guest Count Selector */}
            <div className="grid grid-cols-2 gap-4">
              {/* Adults */}
              <div className="p-3.5 rounded-xl bg-neutral-900 border border-neutral-800">
                <label className="block text-xs text-neutral-400 mb-1.5 flex items-center gap-1">
                  <Users className="w-3.5 h-3.5 text-amber-400" />
                  <span>{language === 'tr' ? 'Yetişkin' : 'Adults'}</span>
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
                  <span>{language === 'tr' ? 'Çocuk (0-12)' : 'Children'}</span>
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
                <input
                  type="text"
                  placeholder={language === 'tr' ? 'Adınız Soyadınız' : 'Your Full Name'}
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-4 py-2.5 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-amber-400 transition-colors"
                />
              </div>

              <div>
                <input
                  type="tel"
                  placeholder={language === 'tr' ? 'Telefon Numaranız (+90...)' : 'Phone Number'}
                  value={guestPhone}
                  onChange={(e) => setGuestPhone(e.target.value)}
                  className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-4 py-2.5 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-amber-400 transition-colors"
                />
              </div>

              <div>
                <textarea
                  rows={2}
                  placeholder={
                    language === 'tr'
                      ? 'Özel istekleriniz, balayı veya aile konaklama talepleriniz...'
                      : 'Special notes, honeymoon or family requests...'
                  }
                  value={specialNotes}
                  onChange={(e) => setSpecialNotes(e.target.value)}
                  className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-4 py-2.5 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-amber-400 transition-colors resize-none"
                />
              </div>

              {/* Primary Action Button: WhatsApp */}
              <button
                type="submit"
                className="w-full py-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-neutral-950 font-bold text-sm sm:text-base shadow-xl hover:shadow-emerald-500/20 hover:scale-[1.01] active:scale-[0.99] transition-all flex items-center justify-center gap-2.5"
              >
                {formSent ? (
                  <>
                    <CheckCircle2 className="w-5 h-5 fill-neutral-950" />
                    <span>{language === 'tr' ? 'Yönlendiriliyor...' : 'Redirecting...'}</span>
                  </>
                ) : (
                  <>
                    <MessageCircle className="w-5 h-5 fill-neutral-950" />
                    <span>
                      {language === 'tr' ? 'WhatsApp ile Fiyat & Rezervasyon Al' : 'Request Booking via WhatsApp'}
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
                  {language === 'tr' ? 'VIP Destek Hattını Ara: ' : 'Call VIP Concierge: '}
                  {siteSettings.phone || '+90 537 019 71 53'}
                </span>
              </a>
            </form>

            {/* Zero Commission Trust Footer Note */}
            <div className="p-3 rounded-xl bg-amber-500/5 border border-amber-500/15 text-[11px] text-neutral-400 leading-relaxed flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
              <span>
                {language === 'tr'
                  ? 'Talebiniz doğrudan villa yöneticisine iletilir. Acente komisyonsuz en avantajlı fiyat teklifi sunulur.'
                  : 'Your request goes directly to the villa management. Best direct price guaranteed with zero extra fees.'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
