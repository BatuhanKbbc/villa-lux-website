import React from 'react';

interface VillaLuxLogoProps {
  variant?: 'navbar' | 'hero' | 'footer' | 'icon-only';
  className?: string;
}

/**
 * Villa Lux Official Gold Emblem & Laurel Wreath Logo
 * Designed according to the official gold embossed emblem reference:
 * - Symmetrical Golden Olive/Laurel Branches curving upward
 * - "VILLA LUX" Classic Serif Typography with Metallic Gold Gradient
 * - Horizontal Gold Divider Lines with Central Golden Lotus / Lily Emblem
 */
export const VillaLuxLogo: React.FC<VillaLuxLogoProps> = ({
  variant = 'navbar',
  className = '',
}) => {
  // Common metallic gold SVG gradient definitions
  const GoldGradients = () => (
    <defs>
      <linearGradient id="gold-metallic" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#BF953F" />
        <stop offset="25%" stopColor="#FCF6BA" />
        <stop offset="50%" stopColor="#B38728" />
        <stop offset="75%" stopColor="#FBF5B7" />
        <stop offset="100%" stopColor="#AA771C" />
      </linearGradient>
      <linearGradient id="gold-dark" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#996515" />
        <stop offset="50%" stopColor="#D4AF37" />
        <stop offset="100%" stopColor="#996515" />
      </linearGradient>
      <filter id="gold-emboss" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="1" stdDeviation="1" floodColor="#000" floodOpacity="0.5" />
      </filter>
    </defs>
  );

  // Left Olive/Laurel Wreath Branch SVG Path
  const LeftLaurelBranch = ({ className = 'w-10 sm:w-14 h-auto' }: { className?: string }) => (
    <svg
      viewBox="0 0 100 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <GoldGradients />
      {/* Main Curved Stem */}
      <path
        d="M95 110 C 60 105, 25 80, 20 20"
        stroke="url(#gold-metallic)"
        strokeWidth="2.5"
        strokeLinecap="round"
        fill="none"
      />
      {/* Olive Leaves */}
      <path
        d="M20 20 C 15 10, 25 5, 30 15 C 28 22, 20 25, 20 20 Z"
        fill="url(#gold-metallic)"
      />
      <path
        d="M24 38 C 12 32, 10 20, 20 22 C 28 25, 28 35, 24 38 Z"
        fill="url(#gold-metallic)"
      />
      <path
        d="M32 30 C 38 20, 50 22, 45 32 C 38 38, 30 36, 32 30 Z"
        fill="url(#gold-metallic)"
      />
      <path
        d="M28 58 C 14 54, 10 40, 22 43 C 32 46, 32 58, 28 58 Z"
        fill="url(#gold-metallic)"
      />
      <path
        d="M38 48 C 45 36, 60 40, 52 52 C 45 60, 36 56, 38 48 Z"
        fill="url(#gold-metallic)"
      />
      <path
        d="M40 78 C 24 75, 20 60, 34 62 C 45 65, 45 78, 40 78 Z"
        fill="url(#gold-metallic)"
      />
      <path
        d="M50 66 C 58 52, 75 58, 66 70 C 58 78, 48 74, 50 66 Z"
        fill="url(#gold-metallic)"
      />
      <path
        d="M58 96 C 42 94, 38 78, 52 80 C 64 82, 64 95, 58 96 Z"
        fill="url(#gold-metallic)"
      />
      <path
        d="M66 84 C 76 70, 92 78, 82 90 C 74 98, 62 92, 66 84 Z"
        fill="url(#gold-metallic)"
      />
    </svg>
  );

  // Right Olive/Laurel Wreath Branch SVG Path (Symmetrical)
  const RightLaurelBranch = ({ className = 'w-10 sm:w-14 h-auto' }: { className?: string }) => (
    <svg
      viewBox="0 0 100 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <GoldGradients />
      {/* Main Curved Stem */}
      <path
        d="M5 110 C 40 105, 75 80, 80 20"
        stroke="url(#gold-metallic)"
        strokeWidth="2.5"
        strokeLinecap="round"
        fill="none"
      />
      {/* Olive Leaves */}
      <path
        d="M80 20 C 85 10, 75 5, 70 15 C 72 22, 80 25, 80 20 Z"
        fill="url(#gold-metallic)"
      />
      <path
        d="M76 38 C 88 32, 90 20, 80 22 C 72 25, 72 35, 76 38 Z"
        fill="url(#gold-metallic)"
      />
      <path
        d="M68 30 C 62 20, 50 22, 55 32 C 62 38, 70 36, 68 30 Z"
        fill="url(#gold-metallic)"
      />
      <path
        d="M72 58 C 86 54, 90 40, 78 43 C 68 46, 68 58, 72 58 Z"
        fill="url(#gold-metallic)"
      />
      <path
        d="M62 48 C 55 36, 40 40, 48 52 C 55 60, 64 56, 62 48 Z"
        fill="url(#gold-metallic)"
      />
      <path
        d="M60 78 C 76 75, 80 60, 66 62 C 55 65, 55 78, 60 78 Z"
        fill="url(#gold-metallic)"
      />
      <path
        d="M50 66 C 42 52, 25 58, 34 70 C 42 78, 52 74, 50 66 Z"
        fill="url(#gold-metallic)"
      />
      <path
        d="M42 96 C 58 94, 62 78, 48 80 C 36 82, 36 95, 42 96 Z"
        fill="url(#gold-metallic)"
      />
      <path
        d="M34 84 C 24 70, 8 78, 18 90 C 26 98, 38 92, 34 84 Z"
        fill="url(#gold-metallic)"
      />
    </svg>
  );

  // Central Golden Lotus / Lily Flower Ornament SVG
  const GoldenLotusEmblem = ({ className = 'w-7 h-7' }: { className?: string }) => (
    <svg
      viewBox="0 0 60 60"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <GoldGradients />
      {/* Center Top Leaf */}
      <path
        d="M30 4 C 33 16, 37 22, 30 32 C 23 22, 27 16, 30 4 Z"
        fill="url(#gold-metallic)"
      />
      {/* Top Left Leaf */}
      <path
        d="M17 12 C 24 20, 27 25, 30 32 C 20 28, 14 22, 17 12 Z"
        fill="url(#gold-metallic)"
      />
      {/* Top Right Leaf */}
      <path
        d="M43 12 C 36 20, 33 25, 30 32 C 40 28, 46 22, 43 12 Z"
        fill="url(#gold-metallic)"
      />
      {/* Side Left Leaf */}
      <path
        d="M8 26 C 18 28, 24 30, 30 33 C 21 34, 12 33, 8 26 Z"
        fill="url(#gold-metallic)"
      />
      {/* Side Right Leaf */}
      <path
        d="M52 26 C 42 28, 36 30, 30 33 C 39 34, 48 33, 52 26 Z"
        fill="url(#gold-metallic)"
      />
      {/* Bottom Left Leaf */}
      <path
        d="M16 45 C 22 38, 26 35, 30 34 C 23 38, 17 44, 16 45 Z"
        fill="url(#gold-metallic)"
      />
      {/* Bottom Right Leaf */}
      <path
        d="M44 45 C 38 38, 34 35, 30 34 C 37 38, 43 44, 44 45 Z"
        fill="url(#gold-metallic)"
      />
      {/* Bottom Center Leaf */}
      <path
        d="M30 54 C 32 44, 33 40, 30 34 C 27 40, 28 44, 30 54 Z"
        fill="url(#gold-metallic)"
      />
    </svg>
  );

  // ICON ONLY VARIANT
  if (variant === 'icon-only') {
    return (
      <div className={`relative inline-flex items-center justify-center ${className}`}>
        <div className="flex items-center gap-1">
          <LeftLaurelBranch className="w-6 h-7" />
          <GoldenLotusEmblem className="w-6 h-6" />
          <RightLaurelBranch className="w-6 h-7" />
        </div>
      </div>
    );
  }

  // NAVBAR COMPACT VARIANT
  if (variant === 'navbar') {
    return (
      <div className={`flex items-center gap-2.5 group select-none shrink-0 ${className}`}>
        {/* Emblem Crest */}
        <div className="relative flex items-center justify-center w-10 h-10 rounded-full bg-gradient-to-tr from-amber-600/40 via-amber-400/20 to-amber-200/10 border border-amber-400/50 shadow-md group-hover:border-amber-300 transition-all shrink-0">
          <div className="flex items-center justify-center scale-90">
            <LeftLaurelBranch className="w-3.5 h-5 -mr-1" />
            <GoldenLotusEmblem className="w-3.5 h-3.5" />
            <RightLaurelBranch className="w-3.5 h-5 -ml-1" />
          </div>
        </div>

        {/* Text Title & Lotus Divider */}
        <div className="flex flex-col items-start justify-center">
          <span className="text-lg sm:text-xl font-serif font-bold tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-amber-400 to-amber-500 uppercase leading-none whitespace-nowrap">
            VILLA LUX
          </span>
          <div className="flex items-center w-full mt-1 gap-1">
            <div className="h-[1px] flex-1 bg-gradient-to-r from-amber-400/80 to-amber-400/20" />
            <GoldenLotusEmblem className="w-2 h-2" />
            <div className="h-[1px] flex-1 bg-gradient-to-l from-amber-400/80 to-amber-400/20" />
          </div>
        </div>
      </div>
    );
  }

  // HERO LARGE EMBLEM VARIANT (Replicates the reference image 1:1)
  if (variant === 'hero') {
    return (
      <div className={`flex flex-col items-center justify-center select-none ${className}`}>
        {/* Main Laurel Wreath + VILLA LUX Text + Right Wreath */}
        <div className="flex items-center justify-center gap-2 sm:gap-6 md:gap-8">
          <LeftLaurelBranch className="w-9 sm:w-14 md:w-18 lg:w-24 h-auto drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]" />
          <div className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-serif font-bold tracking-[0.15em] text-transparent bg-clip-text bg-gradient-to-r from-[#D4AF37] via-[#FCF6BA] to-[#AA771C] drop-shadow-[0_4px_8px_rgba(0,0,0,0.8)] uppercase">
            VILLA LUX
          </div>
          <RightLaurelBranch className="w-9 sm:w-14 md:w-18 lg:w-24 h-auto drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]" />
        </div>

        {/* Bottom Gold Divider & Lotus Motif */}
        <div className="flex items-center justify-center w-full max-w-xs sm:max-w-md md:max-w-lg lg:max-w-xl gap-3 sm:gap-4 mt-2 sm:mt-4">
          <div className="h-[1px] sm:h-[2px] flex-1 bg-gradient-to-r from-transparent via-[#D4AF37] to-[#FCF6BA] drop-shadow-md" />
          <GoldenLotusEmblem className="w-7 sm:w-9 md:w-11 h-7 sm:h-9 md:h-11 drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]" />
          <div className="h-[1px] sm:h-[2px] flex-1 bg-gradient-to-l from-transparent via-[#D4AF37] to-[#FCF6BA] drop-shadow-md" />
        </div>
      </div>
    );
  }

  // FOOTER VARIANT
  if (variant === 'footer') {
    return (
      <div className={`flex flex-col items-start select-none ${className}`}>
        <div className="flex items-center gap-2">
          <LeftLaurelBranch className="w-6 h-8" />
          <span className="text-2xl font-serif font-bold tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-amber-400 to-amber-500 uppercase">
            VILLA LUX
          </span>
          <RightLaurelBranch className="w-6 h-8" />
        </div>
        <div className="flex items-center w-full max-w-[200px] gap-2 mt-1">
          <div className="h-[1px] flex-1 bg-gradient-to-r from-amber-400 to-transparent" />
          <GoldenLotusEmblem className="w-4 h-4" />
          <div className="h-[1px] flex-1 bg-gradient-to-l from-amber-400 to-transparent" />
        </div>
      </div>
    );
  }

  return null;
};
