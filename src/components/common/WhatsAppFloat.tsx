import { getUiText } from "../../ui-translations";
import React from 'react';
import { useApp } from '../../context/AppContext';
import { MessageCircle } from 'lucide-react';

export const WhatsAppFloat: React.FC = () => {
  const { language, siteSettings } = useApp();

  const handleWhatsApp = () => {
    const textTr = 'Merhaba Villa Lux! Seydikemer villalarınız, müsaitlik durumu ve doğrudan rezervasyon indirimleri hakkında bilgi almak istiyorum.';
    const textEn = 'Hello Villa Lux! I would like to inquire about your Seydikemer villas, availability, and direct booking discounts.';
    const message = encodeURIComponent(language === 'tr' ? textTr : textEn);
    const phone = siteSettings.whatsappNumber || '905370197153';
    window.open(`https://wa.me/${phone}?text=${message}`, '_blank');
  };

  return (
    <div className="fixed bottom-5 right-5 z-40">
      <button
        onClick={handleWhatsApp}
        className="group flex items-center gap-2 px-4 py-3 rounded-full bg-emerald-500 hover:bg-emerald-400 text-neutral-950 font-bold text-xs sm:text-sm shadow-2xl hover:scale-105 transition-all border border-emerald-300"
        title="7/24 Canlı WhatsApp İletişim & Rezervasyon"
      >
        <MessageCircle className="w-5 h-5 fill-neutral-950" />
        <span className="hidden sm:inline-block">
          {getUiText('WhatsApp Rezervasyon', 'WhatsApp Booking', language)}
        </span>
      </button>
    </div>
  );
};
