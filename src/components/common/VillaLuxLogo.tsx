import React, { useId } from 'react';

/**
 * Villa Lux logosu — Lux Group "Kemer & Ufuk" kimliği (Aralık 2026).
 * Akdeniz kemerli kapısı + ufukta batan altın güneş. Tasarım kuralları: DESIGN.md.
 * Renkler: kemer ve yazı `currentColor` (koyu zeminde krem, açık zeminde zeytin), güneş her zaman altın.
 */

const SUN = '#C5A059';
const CREAM = '#F6F1E7';
const OLIVE = '#3E4A2F';

type Tone = 'light' | 'dark';

interface VillaLuxLogoProps {
  variant?: 'navbar' | 'hero' | 'footer' | 'icon-only';
  /** light = koyu zemin üstü (krem), dark = açık zemin üstü (zeytin) */
  tone?: Tone;
  className?: string;
}

/** Tam işaret: kalın + ince kemer, güneş, ufuk ve iki dalga çizgisi. 48 px ve üstü için. */
const ArchMark: React.FC<{ className?: string; sun?: string }> = ({ className = '', sun = SUN }) => {
  const clipId = `vl-arch-${useId().replace(/:/g, '')}`;
  return (
    <svg viewBox="0 0 100 102" className={className} fill="none" aria-hidden="true">
      <path d="M16.4,98.0 V35.5 A33.5,33.5 0 0 1 83.6,35.5 V98.0" fill="none" stroke="currentColor" strokeWidth="4.3" />
      <path d="M25.9,98.0 V35.5 A24.0,24.0 0 0 1 74.0,35.5 V98.0" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <clipPath id={clipId}><rect x="25.9" y="2.0" width="48.1" height="57.6" /></clipPath>
      <circle cx="50" cy="59.6" r="11.0" fill={sun} clipPath={`url(#${clipId})`} />
      <rect x="25.9" y="58.5" width="48.1" height="2.1" fill="currentColor" />
      <rect x="33.7" y="66.8" width="32.5" height="1.7" rx="0.8" fill="currentColor" />
      <rect x="39.7" y="74.5" width="20.4" height="1.7" rx="0.8" fill="currentColor" />
      <rect x="9.9" y="98.0" width="80.1" height="2.5" fill="currentColor" />
    </svg>
  );
};

/** Sade işaret: küçük boyutlar (menü, ikon) için kalın kemer + büyük güneş. */
const ArchMarkSmall: React.FC<{ className?: string; sun?: string }> = ({ className = '', sun = SUN }) => {
  const clipId = `vl-arch-s-${useId().replace(/:/g, '')}`;
  return (
    <svg viewBox="10 0 80 100" className={className} fill="none" aria-hidden="true">
      <path d="M20.5,96.0 V38.0 A29.4,29.4 0 0 1 79.4,38.0 V96.0" fill="none" stroke="currentColor" strokeWidth="9.2" />
      <clipPath id={clipId}><rect x="15.9" y="4.0" width="68.0" height="58.8" /></clipPath>
      <circle cx="50" cy="62.8" r="15.4" fill={sun} clipPath={`url(#${clipId})`} />
      <rect x="30.6" y="64.2" width="38.7" height="5.0" rx="2.4" fill="currentColor" />
      <rect x="38.8" y="75.3" width="22.3" height="5.0" rx="2.4" fill="currentColor" />
    </svg>
  );
};

const wordmark = "font-['Cormorant_Garamond',_'Playfair_Display',_serif] font-semibold leading-none whitespace-nowrap";
// Not: yazı büyük harfle yazılıyor, CSS uppercase kullanılmıyor — lang="tr" altında "Villa" → "VİLLA" olurdu.

export const VillaLuxLogo: React.FC<VillaLuxLogoProps> = ({
  variant = 'navbar',
  tone = 'light',
  className = '',
}) => {
  const color = tone === 'light' ? CREAM : OLIVE;
  const subColor = tone === 'light' ? SUN : '#7A5E25';

  if (variant === 'icon-only') {
    return (
      <span className={`inline-flex ${className}`} style={{ color }} role="img" aria-label="Villa Lux">
        <ArchMarkSmall className="w-7 h-8" />
      </span>
    );
  }

  if (variant === 'navbar') {
    return (
      <div className={`flex items-center gap-2.5 select-none shrink-0 ${className}`} style={{ color }} role="img" aria-label="Villa Lux">
        <ArchMarkSmall className="w-7 h-9 sm:w-8 sm:h-10 shrink-0 transition-transform duration-300 group-hover:-translate-y-0.5" />
        <div className="flex flex-col items-start justify-center gap-1">
          <span className={`${wordmark} text-xl sm:text-2xl tracking-[0.22em]`}>VILLA LUX</span>
          <span className="text-[9px] sm:text-[10px] font-semibold tracking-[0.35em] leading-none" style={{ color: subColor }}>
            SEYDİKEMER
          </span>
        </div>
      </div>
    );
  }

  if (variant === 'hero') {
    return (
      <div className={`flex flex-col items-center justify-center select-none ${className}`} style={{ color: CREAM }} role="img" aria-label="Villa Lux">
        <ArchMark className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 drop-shadow-[0_2px_8px_rgba(0,0,0,0.6)]" />
        <div className={`${wordmark} mt-4 text-4xl sm:text-5xl md:text-6xl lg:text-7xl tracking-[0.2em] drop-shadow-[0_4px_12px_rgba(0,0,0,0.7)]`}>
          VILLA LUX
        </div>
        <div className="flex items-center gap-3 mt-3 sm:mt-4">
          <span className="h-px w-10 sm:w-16" style={{ background: SUN }} />
          <span className="text-[10px] sm:text-xs font-semibold tracking-[0.4em]" style={{ color: SUN }}>
            SEYDİKEMER · FETHİYE
          </span>
          <span className="h-px w-10 sm:w-16" style={{ background: SUN }} />
        </div>
      </div>
    );
  }

  if (variant === 'footer') {
    return (
      <div className={`flex items-center gap-3 select-none ${className}`} style={{ color: CREAM }} role="img" aria-label="Villa Lux, bir Lux Group markası">
        <ArchMark className="w-12 h-12 shrink-0" />
        <div className="flex flex-col items-start gap-1.5">
          <span className={`${wordmark} text-2xl tracking-[0.22em]`}>VILLA LUX</span>
          <span className="text-[9px] font-semibold tracking-[0.18em] leading-none whitespace-nowrap" style={{ color: SUN }}>
            BİR LUX GROUP MARKASI
          </span>
        </div>
      </div>
    );
  }

  return null;
};
