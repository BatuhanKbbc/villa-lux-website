import { getUiText } from "../../ui-translations";
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useApp } from '../../context/AppContext';
import { ScrollReveal } from '../common/ScrollReveal';
import { PhotoItem, RoomCategory } from '../../types/villa';
import {
  X,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  Image as ImageIcon,
  Expand,
  Video,
  Play,
} from 'lucide-react';

export const GallerySection: React.FC = () => {
  const { language, villas, darkMode } = useApp();
  const [selectedCategory, setSelectedCategory] = useState<RoomCategory>('all');
  // Mobilde sayfa çok uzamasın diye başlangıçta sınırlı sayıda fotoğraf gösterilir
  const INITIAL_PHOTO_LIMIT = 8;
  const [showAllPhotos, setShowAllPhotos] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  // Combine photos from all villas
  const allPhotosRaw: PhotoItem[] = villas.flatMap((v) => v.photos);

  // Kategori sırası (sekmelerle aynı sıra) — "Tümü" görünümünde fotoğraflar bu sıraya göre gruplanır
  const categoryOrder: RoomCategory[] = ['video', 'pool', 'outdoor', 'living', 'kitchen', 'bedroom', 'bathroom'];
  const allPhotos = [...allPhotosRaw].sort(
    (a, b) => categoryOrder.indexOf(a.category) - categoryOrder.indexOf(b.category)
  );

  const filteredPhotos =
    selectedCategory === 'all'
      ? allPhotos
      : allPhotosRaw.filter((p) => p.category === selectedCategory);

  const openLightbox = (index: number) => {
    setLightboxIndex(index);
  };

  const closeLightbox = () => {
    setLightboxIndex(null);
  };

  const nextPhoto = () => {
    if (lightboxIndex !== null) {
      setLightboxIndex((prev) => ((prev! + 1) % filteredPhotos.length));
    }
  };

  const prevPhoto = () => {
    if (lightboxIndex !== null) {
      setLightboxIndex((prev) =>
        prev! === 0 ? filteredPhotos.length - 1 : prev! - 1
      );
    }
  };

  // Keyboard controls for lightbox & body lock
  useEffect(() => {
    if (lightboxIndex === null) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowRight') nextPhoto();
      if (e.key === 'ArrowLeft') prevPhoto();
    };
    window.addEventListener('keydown', handleKeyDown);
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = originalOverflow;
    };
  }, [lightboxIndex, filteredPhotos.length]);

  const categories: { id: RoomCategory; label: { tr: string; en: string } }[] = [
    { id: 'all', label: { tr: 'Tümü', en: 'All' } },
    { id: 'video', label: { tr: 'Video & Drone Turları', en: 'Video & Drone Tours' } },
    { id: 'pool', label: { tr: 'Havuz', en: 'Pool' } },
    { id: 'outdoor', label: { tr: 'Bahçe & Barbekü', en: 'Garden & BBQ' } },
    { id: 'living', label: { tr: 'Salon', en: 'Living Room' } },
    { id: 'kitchen', label: { tr: 'Mutfak', en: 'Kitchen' } },
    { id: 'bedroom', label: { tr: 'Yatak Odaları', en: 'Bedrooms' } },
    { id: 'bathroom', label: { tr: 'Banyolar', en: 'Bathrooms' } },
  ];

  const isVideoItem = (item: PhotoItem) => {
    return item.mediaType === 'video' || item.category === 'video' || item.url.includes('youtube.com') || item.url.includes('vimeo.com') || item.url.endsWith('.mp4');
  };

  return (
    <section
      id="gallery-section"
      className={`py-20 transition-colors ${
        darkMode ? 'bg-neutral-900 text-white' : 'bg-neutral-100 text-neutral-900'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <ScrollReveal>
        <div className="text-center max-w-3xl mx-auto mb-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 font-semibold text-xs tracking-wider uppercase mb-2">
            <ImageIcon className="w-3.5 h-3.5" />
            <span>{getUiText('Fotoğraf & Video Galerisi', 'Photo & Video Gallery', language)}</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-serif font-bold mb-2">
            {getUiText('Villalarımızdan Kareler & Video Turları', 'Moments & Video Tours from Our Villas', language)}
          </h2>
          <p className="text-xs sm:text-sm opacity-80">
            {getUiText('Yüksek çözünürlüklü fotoğraflar ve tanıtım videolarıyla villalarımızı keşfedin.', 'Explore our pools, rooms, and surroundings with high-resolution photography and video tours.', language)}
          </p>
        </div>
        </ScrollReveal>

        {/* Category Filters */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-6">
          {categories.map((cat) => {
            const isActive = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => {
                  setSelectedCategory(cat.id);
                  setShowAllPhotos(false);
                  setLightboxIndex(null);
                }}
                className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-amber-500 text-neutral-950 shadow-md scale-105'
                    : darkMode
                    ? 'bg-neutral-800 text-neutral-300 hover:bg-neutral-700'
                    : 'bg-white text-neutral-700 hover:bg-neutral-200 border border-neutral-300'
                }`}
              >
                {(cat.label[language] || cat.label.en)}
              </button>
            );
          })}
        </div>

        {/* Photo/Video Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {(showAllPhotos ? filteredPhotos : filteredPhotos.slice(0, INITIAL_PHOTO_LIMIT)).map((photo, index) => {
            const isVideo = isVideoItem(photo);
            return (
              <ScrollReveal key={photo.id} delay={(index % 4) * 0.08}>
              <div
                onClick={() => openLightbox(index)}
                className="group relative aspect-[4/3] rounded-2xl overflow-hidden cursor-pointer shadow-md bg-neutral-800 border border-neutral-500/20"
              >
                {isVideo ? (
                  <div className="w-full h-full relative bg-neutral-900 flex items-center justify-center">
                    {photo.url.includes('youtube.com') || photo.url.includes('vimeo.com') ? (
                      <iframe
                        src={`${photo.url}?autoplay=0&mute=1&controls=0`}
                        title={(photo.title[language] || photo.title.en)}
                        className="w-full h-full object-cover pointer-events-none opacity-85 group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <video
                        src={photo.url}
                        muted
                        playsInline
                        className="w-full h-full object-cover opacity-85 group-hover:scale-105 transition-transform duration-500"
                      />
                    )}
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-14 h-14 rounded-full bg-amber-500/90 text-neutral-950 flex items-center justify-center shadow-2xl group-hover:scale-110 transition-transform">
                        <Play className="w-6 h-6 fill-neutral-950 ml-0.5" />
                      </div>
                    </div>
                  </div>
                ) : (
                  <img
                    src={photo.url}
                    alt={(photo.title[language] || photo.title.en) || 'Villa Lux'}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                  />
                )}

                {/* Overlay with zoom/play icon */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4">
                  <div className="flex items-center justify-end">
                    <div className="p-2 rounded-full bg-amber-500 text-neutral-950">
                      {isVideo ? <Video className="w-4 h-4" /> : <Expand className="w-4 h-4" />}
                    </div>
                  </div>
                </div>
              </div>
              </ScrollReveal>
            );
          })}
        </div>

        {!showAllPhotos && filteredPhotos.length > INITIAL_PHOTO_LIMIT && (
          <div className="flex justify-center mt-6">
            <button
              onClick={() => setShowAllPhotos(true)}
              className="px-5 py-2.5 rounded-full bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs sm:text-sm transition-all shadow-md"
            >
              {getUiText(
                `Tüm Fotoğrafları Göster (${filteredPhotos.length})`,
                `Show All Photos (${filteredPhotos.length})`,
                language
              )}
            </button>
          </div>
        )}
      </div>

      {/* FULLSCREEN LIGHTBOX MODAL */}
      <AnimatePresence>
        {lightboxIndex !== null && filteredPhotos[lightboxIndex] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28, ease: "easeOut" }}
            className="fixed inset-0 z-50 bg-black/95 backdrop-blur-xl flex items-center justify-center p-4 select-none"
            onClick={closeLightbox}
          >
            {/* Top Control Bar */}
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.25 }}
              onClick={(e) => e.stopPropagation()}
              className="absolute top-4 left-4 right-4 flex items-center justify-between z-50 max-w-7xl mx-auto"
            >
              <div className="text-white font-serif text-sm sm:text-lg flex items-center gap-3">
                <span className="px-3 py-1 rounded-full bg-amber-500 text-neutral-950 font-bold text-xs shadow-md">
                  {lightboxIndex + 1} / {filteredPhotos.length}
                </span>
              </div>

              <button
                onClick={closeLightbox}
                className="p-3 rounded-full bg-white/10 hover:bg-amber-500 hover:text-neutral-950 text-white transition-all cursor-pointer shadow-lg active:scale-95"
                title={getUiText('Kapat (ESC)', 'Close (ESC)', language)}
              >
                <X className="w-6 h-6" />
              </button>
            </motion.div>

            {/* Left Arrow Button */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                prevPhoto();
              }}
              className="absolute left-4 sm:left-8 p-3.5 rounded-full bg-white/10 hover:bg-amber-500 hover:text-neutral-950 text-white transition-all z-50 cursor-pointer shadow-2xl active:scale-90"
              title={getUiText('Önceki (←)', 'Previous (←)', language)}
            >
              <ChevronLeft className="w-6 h-6" />
            </button>

            {/* Current Photo or Video */}
            <div
              className="max-w-[95vw] xl:max-w-[1600px] max-h-[88vh] w-full flex flex-col items-center justify-center"
              onClick={(e) => e.stopPropagation()}
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={filteredPhotos[lightboxIndex].url}
                  initial={{ opacity: 0, scale: 0.94, y: 8 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.97, y: -8 }}
                  transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                  className="w-full flex flex-col items-center justify-center"
                >
                  {isVideoItem(filteredPhotos[lightboxIndex]) ? (
                    <div className="w-full max-w-4xl aspect-video rounded-xl overflow-hidden shadow-2xl bg-black border border-white/10">
                      {filteredPhotos[lightboxIndex].url.includes('youtube.com') || filteredPhotos[lightboxIndex].url.includes('vimeo.com') ? (
                        <iframe
                          src={`${filteredPhotos[lightboxIndex].url}?autoplay=1`}
                          title={(filteredPhotos[lightboxIndex].title[language] || filteredPhotos[lightboxIndex].title.en)}
                          className="w-full h-full border-0"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                        />
                      ) : (
                        <video
                          src={filteredPhotos[lightboxIndex].url}
                          controls
                          autoPlay
                          className="w-full h-full object-contain"
                        />
                      )}
                    </div>
                  ) : (
                    <img
                      src={filteredPhotos[lightboxIndex].url}
                      alt={(filteredPhotos[lightboxIndex].title[language] || filteredPhotos[lightboxIndex].title.en) || 'Villa Lux'}
                      className="max-w-full max-h-[82vh] w-auto h-auto object-contain rounded-2xl shadow-2xl border border-white/10"
                    />
                  )}

                  {filteredPhotos[lightboxIndex].description && (
                    <p className="mt-4 text-center text-xs sm:text-sm text-neutral-300 max-w-2xl px-4 py-1.5 rounded-full bg-neutral-900/80 backdrop-blur border border-white/10">
                      {(filteredPhotos[lightboxIndex].description?.[language] || filteredPhotos[lightboxIndex].description?.en)}
                    </p>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Right Arrow Button */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                nextPhoto();
              }}
              className="absolute right-4 sm:right-8 p-3.5 rounded-full bg-white/10 hover:bg-amber-500 hover:text-neutral-950 text-white transition-all z-50 cursor-pointer shadow-2xl active:scale-90"
              title={getUiText('Sonraki (→)', 'Next (→)', language)}
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
