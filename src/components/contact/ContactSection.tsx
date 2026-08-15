import { getUiText } from "../../ui-translations";
import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { FAQ_DATA } from '../../data/faqData';
import {
  Phone,
  MessageCircle,
  Mail,
  MapPin,
  Instagram,
  Facebook,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  Navigation,
  Headset,
  ExternalLink,
} from 'lucide-react';

export const ContactSection: React.FC = () => {
  const { language, darkMode, siteSettings } = useApp();
  const [openFaqId, setOpenFaqId] = useState<string>('faq-1');

  const contactCards = [
    {
      id: 'phone',
      icon: <Phone className="w-6 h-6 text-amber-500" />,
      title: { tr: 'Telefon & VIP Danışma', en: 'Phone & VIP Concierge' },
      value: siteSettings.phoneDisplay || siteSettings.phone || '+90 537 019 71 53',
      subtitle: { tr: 'Haftanın 7 Günü / 24 Saat Aktif', en: '7 Days a Week / 24 Hours' },
      actionUrl: `tel:${siteSettings.phone?.replace(/\s+/g, '') || '+905370197153'}`,
      buttonText: { tr: 'Şimdi Ara', en: 'Call Now' },
    },
    {
      id: 'whatsapp',
      icon: <MessageCircle className="w-6 h-6 text-emerald-500" />,
      title: { tr: 'WhatsApp Canlı İletişim', en: 'WhatsApp Direct Support' },
      value: siteSettings.phone || '+90 537 019 71 53',
      subtitle: { tr: 'Doğrudan Komisyonsuz Randevu', en: 'Zero Commission Direct Chat' },
      actionUrl: `https://wa.me/${siteSettings.whatsappNumber || '905370197153'}?text=Merhaba%20Villa%20Lux%20rezervasyon%20ve%20müsaitlik%20hakkında%20bilgi%20almak%20istiyorum.`,
      buttonText: { tr: 'WhatsApp Mesajı Yaz', en: 'Open WhatsApp Chat' },
    },
    {
      id: 'email',
      icon: <Mail className="w-6 h-6 text-amber-500" />,
      title: { tr: 'E-posta Adresi', en: 'Email Address' },
      value: siteSettings.email || 'info@luxgrouptr.com',
      subtitle: { tr: 'Kurumsal ve Özel Talep İletişimi', en: 'Corporate & Custom Requests' },
      actionUrl: `mailto:${siteSettings.email || 'info@luxgrouptr.com'}`,
      buttonText: { tr: 'E-posta Gönder', en: 'Send Email' },
    },
    {
      id: 'address',
      icon: <MapPin className="w-6 h-6 text-amber-500" />,
      title: { tr: 'Ofis ve Konum', en: 'Office & Location' },
      value: siteSettings.address || 'Seydikemer Merkez, Fethiye - Muğla',
      subtitle: { tr: 'Saklıkent Kanyonu Yolu Üzeri', en: 'On the road to Saklikent Canyon' },
      actionUrl: 'https://maps.app.goo.gl/baLDo1CokAA9SxKH8',
      buttonText: { tr: 'Haritada Aç & Yol Tarifi', en: 'Open on Google Maps' },
    },
  ];

  return (
    <section
      id="contact-section"
      className={`py-20 transition-colors ${
        darkMode ? 'bg-neutral-900 text-white' : 'bg-neutral-100 text-neutral-900'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 font-semibold text-xs tracking-wider uppercase mb-3">
            <Headset className="w-3.5 h-3.5" />
            <span>{getUiText('7/24 VIP Danışma', '24/7 VIP Concierge', language)}</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-serif font-bold mb-4">
            {language === 'tr' ? 'Bizimle İletişime Geçin' : 'Contact Us'}
          </h2>
          <p className="text-sm sm:text-base opacity-80">
            {language === 'tr'
              ? 'Aracı komisyonu olmadan rezervasyon yaptırmak, villalarımız hakkında bilgi almak veya yol tarifi istemek için 7/24 hizmetinizdeyiz.'
              : 'We are available 24/7 for zero-commission direct bookings, villa inquiries, or driving directions.'}
          </p>
        </div>

        {/* 4 Contact Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          {contactCards.map((c) => (
            <div
              key={c.id}
              className={`rounded-3xl border p-6 flex flex-col justify-between shadow-lg transition-all ${
                darkMode
                  ? 'bg-neutral-950 border-neutral-800 hover:border-amber-500/50'
                  : 'bg-white border-neutral-200 hover:border-amber-500/50 shadow-sm'
              }`}
            >
              <div>
                <div className="p-3 rounded-2xl bg-amber-500/10 inline-flex mb-4">
                  {c.icon}
                </div>
                <h3 className="font-serif font-bold text-base mb-1">{(c.title[language] || c.title.en)}</h3>
                <p className="text-amber-600 dark:text-amber-400 font-semibold text-sm sm:text-base mb-1">
                  {c.value}
                </p>
                <p className="text-xs opacity-70 mb-6">{(c.subtitle[language] || c.subtitle.en)}</p>
              </div>

              <a
                href={c.actionUrl}
                target={c.id === 'address' || c.id === 'whatsapp' ? '_blank' : '_self'}
                rel="noopener noreferrer"
                className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs text-center transition-all flex items-center justify-center gap-1.5 shadow-md"
              >
                <span>{(c.buttonText[language] || c.buttonText.en)}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          ))}
        </div>

        {/* Interactive Google Map Banner */}
        <div
          className={`rounded-3xl border overflow-hidden mb-16 shadow-xl ${
            darkMode ? 'bg-neutral-950 border-neutral-800' : 'bg-white border-neutral-200'
          }`}
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
            <div className="lg:col-span-5 p-6 sm:p-10">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-500 block mb-2">
                {getUiText('Konum & Ulaşım Kolaylığı', 'Location & Easy Access', language)}
              </span>
              <h3 className="text-2xl sm:text-3xl font-serif font-bold mb-4">
                {language === 'tr'
                  ? 'Seydikemer, Muğla • Fethiye’nin Yan Başında'
                  : 'Seydikemer, Mugla • Right Next to Fethiye'}
              </h3>
              <p className="text-xs sm:text-sm leading-relaxed opacity-80 mb-6">
                {language === 'tr'
                  ? 'Dalaman Havalimanı’ndan kolay araç kiralama veya özel transferimizle 55 dakikada ulaşabilirsiniz. Seydikemer ilçe merkezi villalara sadece 800 metre mesafededir.'
                  : 'Easily reachable in 55 minutes from Dalaman Airport via rental car or our VIP transfer. Seydikemer town center is just 800m away.'}
              </p>

              <div className="flex flex-wrap gap-3">
                <a
                  href="https://maps.app.goo.gl/baLDo1CokAA9SxKH8"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-5 py-3 rounded-xl bg-amber-500 text-neutral-950 font-bold text-xs flex items-center gap-2 shadow-md hover:scale-105 transition-all"
                >
                  <Navigation className="w-4 h-4" />
                  <span>{getUiText('Navigasyonu Başlat', 'Start Navigation', language)}</span>
                </a>

                <a
                  href="https://www.instagram.com/villa___lux?igsh=dnk3bDVtNGczZzRk"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-3 rounded-xl border border-amber-500/30 text-xs font-semibold flex items-center gap-2 hover:bg-amber-500/10"
                >
                  <Instagram className="w-4 h-4 text-pink-500" />
                  <span>@villalux</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-7 h-72 sm:h-96 relative bg-neutral-800">
              {/* Embed static scenic map image with overlay button */}
              <img
                src="https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&w=1200&q=80"
                alt="Seydikemer Fethiye Konum Haritası"
                className="w-full h-full object-cover opacity-80"
              />
              <div className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center p-4">
                <div className="bg-neutral-950/90 backdrop-blur-md border border-amber-500/40 px-6 py-4 rounded-2xl text-center shadow-2xl max-w-sm">
                  <MapPin className="w-8 h-8 text-amber-400 mx-auto mb-2 animate-bounce" />
                  <h4 className="text-white font-serif font-bold text-base mb-1">
                    Villa Lux • Seydikemer Lüks Villaları
                  </h4>
                  <p className="text-neutral-300 text-xs mb-3">
                    36.6500° N, 29.3667° E — Muğla, Türkiye
                  </p>
                  <a
                    href="https://maps.app.goo.gl/baLDo1CokAA9SxKH8"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-sm shadow-xl hover:scale-105 transition-all duration-300"
                  >
                    <Navigation className="w-4 h-4" />
                    {language === 'tr' ? 'Google Haritalar\'da Aç' : 'Open in Google Maps'}
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Sıkça Sorulan Sorular (FAQ Accordion) */}
        <div className="max-w-4xl mx-auto">
          <h3 className="text-2xl sm:text-3xl font-serif font-bold text-center mb-8 flex items-center justify-center gap-2">
            <HelpCircle className="w-6 h-6 text-amber-500" />
            <span>{getUiText('Sıkça Sorulan Sorular', 'Frequently Asked Questions', language)}</span>
          </h3>

          <div className="space-y-4">
            {FAQ_DATA.map((item) => {
              const isOpen = openFaqId === item.id;
              return (
                <div
                  key={item.id}
                  className={`rounded-2xl border overflow-hidden transition-all ${
                    darkMode
                      ? 'bg-neutral-950 border-neutral-800'
                      : 'bg-white border-neutral-200 shadow-sm'
                  }`}
                >
                  <button
                    onClick={() => setOpenFaqId(isOpen ? '' : item.id)}
                    className="w-full p-5 text-left font-serif font-bold text-sm sm:text-base flex items-center justify-between gap-4"
                  >
                    <span>{(item.question[language] || item.question.en)}</span>
                    {isOpen ? (
                      <ChevronUp className="w-5 h-5 text-amber-500 shrink-0" />
                    ) : (
                      <ChevronDown className="w-5 h-5 opacity-60 shrink-0" />
                    )}
                  </button>

                  {isOpen && (
                    <div className="px-5 pb-5 pt-0 text-xs sm:text-sm leading-relaxed opacity-85 border-t border-neutral-500/10">
                      <p className="pt-3">{(item.answer[language] || item.answer.en)}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
