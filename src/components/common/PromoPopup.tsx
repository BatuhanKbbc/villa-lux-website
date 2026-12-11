import React, { useEffect, useState } from 'react';
import { X, Sparkles, Tag } from 'lucide-react';
import { fetchPromoPopup, PromoPopupData } from '../../lib/promoPopup';
import { fetchPricingData } from '../../lib/pricing';
import { useApp } from '../../context/AppContext';

const DISMISS_KEY = 'villalux_promo_dismissed_v1';

const isWithinValidity = (promo: PromoPopupData): boolean => {
  const today = new Date().toISOString().slice(0, 10);
  if (promo.valid_from && today < promo.valid_from) return false;
  if (promo.valid_until && today > promo.valid_until) return false;
  return true;
};

export const PromoPopup: React.FC = () => {
  const { villas, formatPrice, language } = useApp();
  const [promo, setPromo] = useState<PromoPopupData | null>(null);
  const [minNightPrice, setMinNightPrice] = useState<number | null>(null);
  const [visible, setVisible] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    fetchPromoPopup().then(async (data) => {
      if (!data || !data.enabled) return;
      if (!isWithinValidity(data)) return; // kampanya tarih aralığı dışında — hiç gösterme
      if (sessionStorage.getItem(DISMISS_KEY) === '1') return;
      setPromo(data);

      // Gerçek, güncel sezon fiyatlarından en düşük gecelik fiyatı çek — kampanya
      // metnine sabit bir rakam yazmak yerine bu otomatik hesaplanır
      // Birden fazla villa varsa hepsinin içinden en düşük fiyat ("...'den başlayan")
      if (villas.length > 0) {
        try {
          const all = await Promise.all(villas.map((v) => fetchPricingData(v.id)));
          const prices = all.flatMap((pr) => pr.seasonPrices.map((p) => p.price_per_night_try));
          if (prices.length > 0) setMinNightPrice(Math.min(...prices));
        } catch (e) {
          // fiyat alınamazsa sadece yüzde gösterilir, sorun değil
        }
      }

      // Sayfa yüklendikten kısa bir süre sonra göster — anında çıkmasın
      const timer = setTimeout(() => {
        setMounted(true);
        requestAnimationFrame(() => setVisible(true));
      }, 1500);
      return () => clearTimeout(timer);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [villas.length]);

  const handleClose = () => {
    setVisible(false);
    sessionStorage.setItem(DISMISS_KEY, '1');
    setTimeout(() => setMounted(false), 300);
  };

  const handleCta = () => {
    handleClose();
    const el = document.getElementById('booking-section');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  if (!mounted || !promo) return null;

  const discountedPrice =
    promo.discount_percent && minNightPrice
      ? Math.round(minNightPrice * (1 - promo.discount_percent / 100))
      : null;

  const validityText = (() => {
    if (!promo.valid_from && !promo.valid_until) return null;
    const fmt = (d: string) =>
      new Date(d).toLocaleDateString(language === 'tr' ? 'tr-TR' : 'en-GB', { day: 'numeric', month: 'long' });
    if (promo.valid_from && promo.valid_until) {
      return language === 'tr'
        ? `${fmt(promo.valid_from)} - ${fmt(promo.valid_until)} tarihleri arasında geçerlidir`
        : `Valid ${fmt(promo.valid_from)} - ${fmt(promo.valid_until)}`;
    }
    if (promo.valid_until) {
      return language === 'tr' ? `${fmt(promo.valid_until)} tarihine kadar geçerlidir` : `Valid until ${fmt(promo.valid_until)}`;
    }
    return language === 'tr' ? `${fmt(promo.valid_from!)} tarihinden itibaren geçerlidir` : `Valid from ${fmt(promo.valid_from!)}`;
  })();

  return (
    <div
      className={`fixed inset-0 z-[100] flex items-center justify-center px-4 transition-opacity duration-300 ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      <div
        className="absolute inset-0 bg-neutral-950/80 backdrop-blur-sm"
        onClick={handleClose}
      />

      <div
        className={`relative w-full max-w-md rounded-3xl overflow-hidden border border-amber-500/30 shadow-2xl bg-neutral-900 transition-all duration-300 ${
          visible ? 'opacity-100 scale-100 translate-y-0' : 'opacity-0 scale-95 translate-y-4'
        }`}
      >
        {/* Üst dekoratif bant */}
        <div className="relative bg-gradient-to-br from-amber-500 via-amber-400 to-amber-600 px-6 pt-8 pb-14 text-center overflow-hidden">
          <div className="absolute -top-6 -left-6 w-24 h-24 rounded-full bg-white/10" />
          <div className="absolute -bottom-8 -right-4 w-28 h-28 rounded-full bg-white/10" />
          <Sparkles className="w-6 h-6 text-neutral-950/70 mx-auto mb-2 animate-pulse" />
          {promo.discount_percent ? (
            <div className="flex items-center justify-center gap-1.5">
              <span className="text-5xl sm:text-6xl font-serif font-black text-neutral-950 leading-none">
                %{promo.discount_percent}
              </span>
              <span className="text-lg font-bold text-neutral-950/80 self-end mb-1">İNDİRİM</span>
            </div>
          ) : (
            <Tag className="w-10 h-10 text-neutral-950 mx-auto" />
          )}
        </div>

        <button
          onClick={handleClose}
          className="absolute top-3 right-3 p-2 rounded-full bg-neutral-950/30 hover:bg-neutral-950/50 text-white transition-colors"
          aria-label={language === 'tr' ? 'Kapat' : 'Close'}
        >
          <X className="w-4 h-4" />
        </button>

        {/* İçerik, dekoratif bandın üstüne biner */}
        <div className="relative -mt-8 mx-4 mb-6 rounded-2xl bg-neutral-900 border border-neutral-800 px-6 py-6 text-center shadow-lg">
          {promo.headline && (
            <h3 className="font-serif text-xl sm:text-2xl font-bold text-white mb-2">
              {promo.headline}
            </h3>
          )}

          {/* Gerçek fiyattan otomatik hesaplanan, seçili para birimine göre gösterilen fiyat */}
          {discountedPrice && minNightPrice && (
            <div className="flex items-center justify-center gap-2.5 mb-2">
              <span className="text-sm text-neutral-500 line-through">{formatPrice(minNightPrice)}</span>
              <span className="text-lg font-bold text-emerald-400">{formatPrice(discountedPrice)}</span>
              <span className="text-xs text-neutral-500">/ {language === 'tr' ? 'gece' : 'night'}</span>
            </div>
          )}

          {promo.message && (
            <p className="text-sm text-neutral-300 leading-relaxed mb-3 whitespace-pre-line">
              {promo.message}
            </p>
          )}

          {(validityText || promo.min_nights) && (
            <p className="text-[11px] text-neutral-500 mb-5">
              {validityText}
              {validityText && promo.min_nights ? ' · ' : ''}
              {promo.min_nights
                ? (language === 'tr' ? `Min. ${promo.min_nights} gece` : `Min. ${promo.min_nights} nights`)
                : ''}
            </p>
          )}

          <button
            onClick={handleCta}
            className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-sm transition-all shadow-md hover:shadow-amber-500/30"
          >
            {promo.cta_text || 'Hemen Rezervasyon Yap'}
          </button>
        </div>
      </div>
    </div>
  );
};
