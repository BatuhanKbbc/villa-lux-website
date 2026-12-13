import React from 'react';

/**
 * TripAdvisor'a yönlendiren güvenli, statik bir buton.
 * NOT: TripAdvisor'ın resmi embed script'i (jscache.com üzerinden) kasıtlı olarak
 * KULLANILMIYOR — o script'in eski tip document.write() çağrısı, sayfa zaten
 * yüklendikten sonra çalıştığında tüm sayfayı silip yeniden yazabiliyor
 * (bilinen bir tarayıcı davranışı). Bu yüzden dış script yüklemeden, doğrudan
 * bağlantı veren bu güvenli alternatif tercih edildi.
 */
export const TripAdvisorWidget: React.FC = () => {
  return (
    <a
      href="https://www.tripadvisor.com.tr/Hotel_Review-g298031-d34673241-Reviews-Villa_Lux-Fethiye_Mugla_Province_Turkish_Aegean_Coast.html"
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-neutral-500/30 hover:border-amber-500/50 hover:bg-amber-500/10 transition-all text-xs sm:text-sm font-semibold"
    >
      {/* Koyu temada logo kendi renkleriyle beyaz bir zeminde durur; filtre logoyu bozuyordu */}
      <span className="inline-flex items-center dark:bg-white dark:rounded-full dark:px-2 dark:py-1">
        <img
          src="https://static.tacdn.com/img2/brand_refresh/Tripadvisor_lockup_horizontal_secondary_registered.svg"
          alt="TripAdvisor"
          className="h-4 sm:h-5"
        />
      </span>
      <span>Yorum Yaz</span>
    </a>
  );
};
