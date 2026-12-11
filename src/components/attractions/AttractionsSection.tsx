import { getUiText } from "../../ui-translations";
import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { ATTRACTIONS_DATA } from '../../data/attractionsData';
import { fetchSiteImages, attractionImageKey } from '../../lib/siteImages';
import { ScrollReveal } from '../common/ScrollReveal';
import {

  Car,
  Compass,
  Navigation,
  ExternalLink,
  CheckCircle2,
} from 'lucide-react';

export const AttractionsSection: React.FC = () => {
  const { language, darkMode } = useApp();
  const [activeCategory, setActiveCategory] = useState<string>('all');

  const [customImages, setCustomImages] = useState<Record<string, string>>({});
  useEffect(() => {
    const keys = ATTRACTIONS_DATA.map((a) => attractionImageKey(a.id));
    fetchSiteImages(keys).then(setCustomImages);
  }, []);

  const categories = [
    { id: 'all', label: { tr: 'Tümü', en: 'All' } },
    { id: 'canyon', label: { tr: 'Kanyon & Şelale', en: 'Canyons & Waterfalls' } },
    { id: 'beach', label: { tr: 'Ünlü Plajlar', en: 'Famous Beaches' } },
    { id: 'ancient', label: { tr: 'Antik Kentler', en: 'Ancient Ruins' } },
    { id: 'town', label: { tr: 'Marina & Kasabalar', en: 'Towns & Marinas' } },
    { id: 'activity', label: { tr: 'Aktiviteler', en: 'Activities' } },
  ];

  const filtered =
    activeCategory === 'all'
      ? ATTRACTIONS_DATA
      : ATTRACTIONS_DATA.filter((a) => a.category === activeCategory);

  const getCategoryBadge = (cat: string) => {
    switch (cat) {
      case 'canyon':
        return {
          tr: 'Kanyon & Milli Park',
          en: 'Canyon & National Park',
          color: darkMode
            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
            : 'bg-emerald-100 text-emerald-900 border border-emerald-300 shadow-xs font-semibold',
        };
      case 'beach':
        return {
          tr: 'Mavi Bayraklı Plaj',
          en: 'Blue Flag Beach',
          color: darkMode
            ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
            : 'bg-cyan-100 text-cyan-900 border border-cyan-300 shadow-xs font-semibold',
        };
      case 'ancient':
        return {
          tr: 'Antik Tarih',
          en: 'Ancient History',
          color: darkMode
            ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
            : 'bg-amber-100 text-amber-900 border border-amber-300 shadow-xs font-semibold',
        };
      case 'activity':
        return {
          tr: 'Macera & Aktivite',
          en: 'Adventure & Activity',
          color: darkMode
            ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
            : 'bg-rose-100 text-rose-900 border border-rose-300 shadow-xs font-semibold',
        };
      default:
        return {
          tr: 'Kıyı Kasabası',
          en: 'Coastal Town',
          color: darkMode
            ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
            : 'bg-purple-100 text-purple-900 border border-purple-300 shadow-xs font-semibold',
        };
    }
  };

  return (
    <section
      id="attractions-section"
      className={`py-20 transition-colors ${
        darkMode ? 'bg-neutral-950 text-white' : 'bg-neutral-50 text-neutral-900'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <ScrollReveal>
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 font-semibold text-xs tracking-wider uppercase mb-3">
            <Compass className="w-3.5 h-3.5" />
            <span>{getUiText('Çevre & Gezi Rotaları', 'Nearby Attractions & Routes', language)}</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-serif font-bold mb-4">
            {getUiText('Gezilecek Yerler', 'Nearby Attractions', language)}
          </h2>
          <p className="text-sm sm:text-base opacity-80">
            {getUiText('Villa Lux, Fethiye ve Seydikemer’in en ikonik turistik duraklarına dakikalar mesafesindedir. Saklıkent Kanyonu, Ölüdeniz lagünü, Patara kumsalı ve Kaş rotalarını kolayca keşfedin.', 'Villa Lux is just minutes away from Fethiye and Seydikemer’s most iconic attractions. Easily explore Saklikent Canyon, Oludeniz Blue Lagoon, Patara Dunes, and Kas.', language)}
          </p>
        </div>
        </ScrollReveal>

        {/* Category Tabs */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-10">
          {categories.map((cat) => {
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all ${
                  isActive
                    ? 'bg-amber-500 text-neutral-950 shadow-md'
                    : darkMode
                    ? 'bg-neutral-900 text-neutral-300 hover:bg-neutral-800'
                    : 'bg-white text-neutral-700 hover:bg-neutral-100 border border-neutral-200'
                }`}
              >
                {(cat.label[language] || cat.label.en)}
              </button>
            );
          })}
        </div>

        {/* Attractions Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filtered.map((item) => {
            const badge = getCategoryBadge(item.category);
            const mapUrl = `https://www.google.com/maps/dir/?api=1&destination=${item.mapCoordinates.lat},${item.mapCoordinates.lng}`;

            return (
              <ScrollReveal key={item.id} delay={0}>
              <div
                className={`rounded-3xl overflow-hidden border shadow-lg flex flex-col justify-between transition-all group ${
                  darkMode
                    ? 'bg-neutral-900/60 border-neutral-800 hover:border-amber-500/50'
                    : 'bg-white border-neutral-200 hover:border-amber-500/50 shadow-sm'
                }`}
              >
                <div>
                  {/* Image */}
                  <div className="relative aspect-video overflow-hidden">
                    <img
                      src={customImages[attractionImageKey(item.id)] || item.image}
                      alt={item.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-3 left-3">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-bold backdrop-blur-md ${badge.color}`}
                      >
                        {(badge[language] || badge.en)}
                      </span>
                    </div>
                    {/* Distance badge */}
                    <div className="absolute bottom-3 right-3 bg-neutral-950/80 backdrop-blur-md text-amber-400 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 border border-amber-500/30">
                      <Car className="w-3.5 h-3.5" />
                      <span>
                        {item.driveTimeMin} {getUiText('Dk', 'Min', language)} ({item.distanceKm} km)
                      </span>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-6">
                    <h3 className="text-xl font-serif font-bold mb-2 group-hover:text-amber-500 transition-colors">
                      {item.name}
                    </h3>
                    <p className="text-xs sm:text-sm leading-relaxed opacity-80 mb-4">
                      {(item.description[language] || item.description.en)}
                    </p>

                    {/* Highlights */}
                    <ul className="space-y-1.5 text-xs opacity-90 mb-6">
                      {(item.highlights[language] || item.highlights.en).map((hl, i) => (
                        <li key={i} className="flex items-center gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                          <span>{hl}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Footer / Map Direction Link */}
                <div className="px-6 pb-6 pt-0">
                  <a
                    href={mapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-2.5 rounded-xl border border-amber-500/40 text-amber-600 dark:text-amber-400 font-bold text-xs flex items-center justify-center gap-2 hover:bg-amber-500 hover:text-neutral-950 transition-all"
                  >
                    <Navigation className="w-3.5 h-3.5" />
                    <span>{getUiText('Yol Tarifi & Harita', 'Get Directions & Map', language)}</span>
                    <ExternalLink className="w-3 h-3 opacity-70" />
                  </a>
                </div>
              </div>
              </ScrollReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
};
