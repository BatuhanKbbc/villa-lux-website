/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/navbar/Navbar';
import { Hero } from './components/hero/Hero';
import { VillasSection } from './components/villas/VillasSection';
import { GallerySection } from './components/gallery/GallerySection';
import { AttractionsSection } from './components/attractions/AttractionsSection';
import { TransferSection } from './components/transfer/TransferSection';
import { ReviewsSection } from './components/reviews/ReviewsSection';
import { BookingSection } from './components/booking/BookingSection';
import { ContactSection } from './components/contact/ContactSection';
import { Footer } from './components/footer/Footer';
import { WhatsAppFloat } from './components/common/WhatsAppFloat';
import { PromoPopup } from './components/common/PromoPopup';
import { SEOHead } from './components/seo/SEOHead';
import { VillaDetailPage } from './components/villas/VillaDetailPage';

// Blog ve 404 sayfaları ayrı paketler olarak sadece ihtiyaç olduğunda indirilir
// (ana sayfa JS paketi küçülür). Admin paneli zaten main.tsx içinde lazy yükleniyor.
const BlogIndexPage = lazy(() => import('./components/blog/BlogIndexPage').then((m) => ({ default: m.BlogIndexPage })));
const BlogPostPage = lazy(() => import('./components/blog/BlogPostPage').then((m) => ({ default: m.BlogPostPage })));
const NotFoundPage = lazy(() => import('./components/common/NotFoundPage').then((m) => ({ default: m.NotFoundPage })));

const RouteFallback: React.FC = () => <div className="min-h-screen bg-neutral-950" aria-busy="true" />;

const HomePage: React.FC = () => {
  const { darkMode } = useApp();
  const location = useLocation();

  // Başka bir sayfadan (ör. /blog) "/#villas-section" gibi bir hash ile buraya
  // dönüldüğünde, ilgili bölüme yumuşakça kaydırır.
  useEffect(() => {
    if (location.hash) {
      const id = location.hash.replace('#', '');
      const timer = setTimeout(() => {
        const el = document.getElementById(id);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 100);
      return () => clearTimeout(timer);
    } else {
      window.scrollTo(0, 0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.hash]);

  return (
    <div
      className={`min-h-screen font-sans antialiased selection:bg-amber-500 selection:text-neutral-950 transition-colors duration-500 ease-in-out ${
        darkMode ? 'dark bg-neutral-950 text-white' : 'bg-white text-neutral-900'
      }`}
    >
      <SEOHead />
      <Navbar />
      <main>
        <Hero />
        <VillasSection />
        <GallerySection />
        <AttractionsSection />
        <TransferSection />
        <ReviewsSection />
        <BookingSection />
        <ContactSection />
      </main>
      <Footer />
      <WhatsAppFloat />
      <PromoPopup />
    </div>
  );
};

const AppRoutes: React.FC = () => {
  return (
    <Suspense fallback={<RouteFallback />}>
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route
        path="/villa/:villaId"
        element={
          <VillaDetailPage>
            <HomePage />
          </VillaDetailPage>
        }
      />
      <Route path="/blog" element={<BlogIndexPage />} />
      <Route path="/blog/:slug" element={<BlogPostPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
    </Suspense>
  );
};

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AppProvider>
  );
}
