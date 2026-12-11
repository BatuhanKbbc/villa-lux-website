import React from 'react';
import { getUiText } from "../../ui-translations";
import { useApp } from '../../context/AppContext';
import { VillaLuxLogo } from '../common/VillaLuxLogo';
import {
  ShieldCheck,
  Lock,
  PhoneCall,
  Instagram,
  Facebook,
  Globe,
  MapPin,
  ArrowUp,
} from 'lucide-react';

export const Footer: React.FC = () => {
  const { language, setActiveTab, villas, siteSettings } = useApp();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navLinks = [
    { id: 'home', label: { tr: 'Ana Sayfa', en: 'Home' } },
    { id: 'villas', label: { tr: 'Villalarımız', en: 'Our Villas' } },
    { id: 'attractions', label: { tr: 'Gezilecek Yerler', en: 'Attractions' } },
    { id: 'booking', label: { tr: 'Rezervasyon & Fiyat', en: 'Booking & Rates' } },
    { id: 'contact', label: { tr: 'İletişim', en: 'Contact' } },
  ];

  return (
    <footer className="bg-neutral-950 text-neutral-300 border-t border-amber-500/20 pt-16 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
          {/* Brand & Description */}
          <div>
            <VillaLuxLogo variant="footer" className="mb-4" />
            <p className="text-xs sm:text-sm leading-relaxed opacity-80 mb-6">
              {getUiText('Seydikemer ve Fethiye’nin doğasında, mahremiyetine önem veren çiftler, balayı misafirleri ve aileler için %100 korunaklı özel havuzlu lüks tatil villaları.', '100% private secluded pool luxury holiday villas in Seydikemer and Fethiye for honeymooners, couples, and families.', language)}
            </p>
            <div className="flex items-center gap-3">
              <span className="text-[11px] px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-400 font-bold border border-amber-500/40">
                VILLA LUX SEYDİKEMER
              </span>
              <span className="text-[11px] px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-400 font-bold flex items-center gap-1">
                <Lock className="w-3 h-3" />
                <span>SSL SECURE</span>
              </span>
            </div>
          </div>

          {/* Quick Navigation */}
          <div>
            <h4 className="text-sm uppercase tracking-wider font-bold text-amber-400 mb-4">
              {getUiText('Hızlı Menü', 'Quick Links', language)}
            </h4>
            <ul className="space-y-2 text-xs sm:text-sm">
              {navLinks.map((item) => (
                <li key={item.id}>
                  <button
                    onClick={() => {
                      setActiveTab(item.id);
                      document.getElementById(`${item.id}-section`)?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="hover:text-amber-400 transition-colors"
                  >
                    {(item.label[language] || item.label.en)}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Villas List */}
          <div>
            <h4 className="text-sm uppercase tracking-wider font-bold text-amber-400 mb-4">
              {getUiText('Villalarımız', 'Our Villas', language)}
            </h4>
            {villas.length > 0 ? (
              <ul className="space-y-2.5 text-xs sm:text-sm">
                {villas.map((v) => (
                  <li key={v.id} className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
                    <span>{v.name}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-neutral-400 leading-relaxed">
                {getUiText('Yeni portföy villalarımız yakında listelenecektir. Özel villa talepleri için lütfen iletişime geçin.', 'New portfolio villas will be listed soon. Please contact us for custom villa requests.', language)}
              </p>
            )}
          </div>

          {/* Direct Contact */}
          <div>
            <h4 className="text-sm uppercase tracking-wider font-bold text-amber-400 mb-4">
              {getUiText('Doğrudan İletişim', 'Direct Contact', language)}
            </h4>
            <div className="space-y-3 text-xs sm:text-sm">
              <a
                href={`tel:${siteSettings.phone?.replace(/\s+/g, '') || '+905370197153'}`}
                className="flex items-center gap-2 text-amber-400 hover:text-amber-300 font-semibold"
              >
                <PhoneCall className="w-4 h-4" />
                <span>{siteSettings.phoneDisplay || siteSettings.phone || '+90 537 019 71 53'}</span>
              </a>
              <div className="flex items-start gap-2 opacity-80">
                <MapPin className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <span>{siteSettings.address || 'Seydikemer Merkez, Seydikemer / Muğla'}</span>
              </div>
              <div className="pt-2 flex items-center gap-3">
                <a
                  href={siteSettings.instagramUrl || 'https://www.instagram.com/villaluxseydikemer/'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 rounded-full bg-white/10 hover:bg-amber-500 hover:text-neutral-950 transition-all"
                  aria-label="Instagram"
                >
                  <Instagram className="w-4 h-4" />
                </a>
                {siteSettings.facebookUrl && siteSettings.facebookUrl !== 'https://facebook.com' && (
                  <a
                    href={siteSettings.facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 rounded-full bg-white/10 hover:bg-amber-500 hover:text-neutral-950 transition-all"
                    aria-label="Facebook"
                  >
                    <Facebook className="w-4 h-4" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-neutral-800 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs opacity-70">
          <div>
            &copy; {new Date().getFullYear()} <strong>Villa Lux</strong>. All rights reserved. Zero Commission Direct Booking System.
          </div>
          <div className="flex items-center gap-4">
            <span>SSL Secured</span>
            <span>&bull;</span>
            <a
              href="https://pixastudio.com.tr/"
              target="_blank"
              rel="noopener"
              className="hover:text-amber-300"
            >
              Web tasarım: Pixa Studio
            </a>
            <span>&bull;</span>
            <button
              onClick={scrollToTop}
              className="flex items-center gap-1 text-amber-400 hover:text-amber-300 font-semibold"
            >
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
