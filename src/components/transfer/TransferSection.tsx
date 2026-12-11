import { getUiText } from "../../ui-translations";
import React from 'react';
import { useApp } from '../../context/AppContext';
import { ScrollReveal } from '../common/ScrollReveal';
import { Car, ShieldCheck, Clock, MessageCircle, KeyRound, MapPinned, Star, ExternalLink } from 'lucide-react';

const CAR_RENTAL_NAME = 'Şamil Rent A Car';
const CAR_RENTAL_URL = 'https://samilrentacar.com';

export const TransferSection: React.FC = () => {
  const { language, darkMode, siteSettings } = useApp();

  const handleVipTransfer = () => {
    const textTr = 'Merhaba Villa Lux! Dalaman Havalimanı - villa arası VIP araç transferi hakkında bilgi almak istiyorum.';
    const textEn = 'Hello Villa Lux! I would like to inquire about VIP airport transfer between Dalaman Airport and the villa.';
    const message = encodeURIComponent(language === 'tr' ? textTr : textEn);
    const phone = siteSettings.whatsappNumber || '905370197153';
    window.open(`https://wa.me/${phone}?text=${message}`, '_blank');
  };

  const handleCarRental = () => {
    const textTr = 'Merhaba Şamil Rent A Car! Villa Lux misafiriyim, konaklama tarihlerim için araç kiralamak istiyorum. Müsait araç ve fiyat bilgisi alabilir miyim?';
    const textEn = 'Hello Şamil Rent A Car! I am a Villa Lux guest and would like to rent a car for my stay dates. Could you share available vehicles and rates?';
    const message = encodeURIComponent(language === 'tr' ? textTr : textEn);
    const phone = siteSettings.carRentalWhatsappNumber || '905408480748';
    window.open(`https://wa.me/${phone}?text=${message}`, '_blank');
  };

  return (
    <section
      id="transfer-section"
      className={`py-20 transition-colors ${
        darkMode ? 'bg-neutral-950 text-white' : 'bg-neutral-50 text-neutral-900'
      }`}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <ScrollReveal>
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 font-semibold text-xs tracking-wider uppercase mb-3">
            <Car className="w-3.5 h-3.5" />
            <span>{getUiText('Ulaşım Hizmetleri', 'Transportation Services', language)}</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-serif font-bold mb-4">
            {getUiText('VIP Transfer & Araç Kiralama', 'VIP Transfer & Car Rental', language)}
          </h2>
          <p className="text-sm sm:text-base opacity-80">
            {getUiText(
              'Havalimanından villaya konforlu ulaşım ya da tatiliniz boyunca özgürce dolaşmanız için araç kiralama — ikisi de birer WhatsApp mesajı uzağınızda.',
              'Comfortable airport-to-villa transfer, or a rental car to explore freely during your stay — both just a WhatsApp message away.',
              language
            )}
          </p>
        </div>
        </ScrollReveal>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* VIP Transfer Card */}
          <ScrollReveal direction="left">
          <div
            className={`rounded-3xl border p-8 shadow-lg flex flex-col ${
              darkMode ? 'bg-neutral-900/60 border-neutral-800' : 'bg-white border-neutral-200 shadow-sm'
            }`}
          >
            <div className="w-14 h-14 rounded-2xl bg-amber-500/15 flex items-center justify-center text-amber-500 mb-5">
              <Car className="w-7 h-7" />
            </div>
            <h3 className="text-xl sm:text-2xl font-serif font-bold mb-2">
              {getUiText('VIP Araç Transfer', 'VIP Airport Transfer', language)}
            </h3>
            <p className="text-sm opacity-80 mb-6 flex-1">
              {getUiText(
                'Dalaman Havalimanı ile villanız arasında özel şoförlü, konforlu VIP araçla doğrudan transfer. Uçuş saatinize göre karşılama, bagaj yardımı ve sorunsuz bir varış.',
                'Direct private chauffeured VIP transfer between Dalaman Airport and your villa. Flight-time pickup, luggage assistance, and a seamless arrival.',
                language
              )}
            </p>
            <ul className="space-y-2 mb-6 text-xs sm:text-sm opacity-90">
              <li className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
                {getUiText('Özel şoförlü, konforlu araç', 'Private chauffeured vehicle', language)}
              </li>
              <li className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-emerald-500 shrink-0" />
                {getUiText('Uçuş saatine göre karşılama', 'Flight-time pickup', language)}
              </li>
              <li className="flex items-center gap-2">
                <MapPinned className="w-4 h-4 text-emerald-500 shrink-0" />
                {getUiText('Kapıdan kapıya doğrudan transfer', 'Direct door-to-door transfer', language)}
              </li>
            </ul>
            <button
              onClick={handleVipTransfer}
              className="mt-auto w-full py-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-sm transition-all flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-4 h-4" />
              {getUiText('VIP Transfer için WhatsApp', 'WhatsApp for VIP Transfer', language)}
            </button>
          </div>
          </ScrollReveal>

          {/* Car Rental Card */}
          <ScrollReveal direction="right">
          <div
            className={`rounded-3xl border p-8 shadow-lg flex flex-col ${
              darkMode ? 'bg-neutral-900/60 border-neutral-800' : 'bg-white border-neutral-200 shadow-sm'
            }`}
          >
            <div className="w-14 h-14 rounded-2xl bg-emerald-500/15 flex items-center justify-center text-emerald-500 mb-5">
              <KeyRound className="w-7 h-7" />
            </div>
            <h3 className="text-xl sm:text-2xl font-serif font-bold mb-2">
              {getUiText('Araç Kiralama', 'Car Rental', language)}
            </h3>
            <a
              href={CAR_RENTAL_URL}
              target="_blank"
              rel="noopener"
              className="inline-flex flex-wrap items-center gap-x-2 gap-y-1 mb-4 text-xs sm:text-sm font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
            >
              <span>{CAR_RENTAL_NAME}</span>
              <span className="inline-flex items-center gap-1 font-medium opacity-90">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                {getUiText('5,0 · 50+ Google yorumu', '5.0 · 50+ Google reviews', language)}
              </span>
            </a>
            <p className="text-sm opacity-80 mb-6 flex-1">
              {getUiText(
                'Tatiliniz boyunca Saklıkent, Ölüdeniz, Patara ve Kaş gibi bölgeleri özgürce keşfetmeniz için Fethiye merkezli çözüm ortağımız Şamil Rent A Car ile doğrudan iletişime geçin.',
                'Get in touch directly with our Fethiye-based partner Şamil Rent A Car to freely explore Saklıkent, Ölüdeniz, Patara, and Kaş during your stay.',
                language
              )}
            </p>
            <ul className="space-y-2 mb-6 text-xs sm:text-sm opacity-90">
              <li className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
                {getUiText('Full kasko, bakımlı araçlar', 'Full insurance, well-maintained vehicles', language)}
              </li>
              <li className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-emerald-500 shrink-0" />
                {getUiText('7/24 teslimat ve iade (villa & havalimanı)', '24/7 delivery & return (villa & airport)', language)}
              </li>
              <li className="flex items-center gap-2">
                <MapPinned className="w-4 h-4 text-emerald-500 shrink-0" />
                {getUiText('Bölgeyi özgürce keşfetme imkanı', 'Freedom to explore the region', language)}
              </li>
            </ul>
            <button
              onClick={handleCarRental}
              className="mt-auto w-full py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-neutral-950 font-bold text-sm transition-all flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-4 h-4" />
              {getUiText('Araç Kiralama için WhatsApp', 'WhatsApp for Car Rental', language)}
            </button>
            <a
              href={CAR_RENTAL_URL}
              target="_blank"
              rel="noopener"
              className={`mt-3 w-full py-3 rounded-xl border text-sm font-semibold transition-all flex items-center justify-center gap-2 ${
                darkMode ? 'border-neutral-700 hover:bg-neutral-800' : 'border-neutral-300 hover:bg-neutral-100'
              }`}
            >
              <ExternalLink className="w-4 h-4" />
              {getUiText('Şamil Rent A Car sitesini ziyaret et', 'Visit Şamil Rent A Car website', language)}
            </a>
          </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
};
