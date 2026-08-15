/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/navbar/Navbar';
import { Hero } from './components/hero/Hero';
import { VillasSection } from './components/villas/VillasSection';
import { AttractionsSection } from './components/attractions/AttractionsSection';
import { BookingSection } from './components/booking/BookingSection';
import { ContactSection } from './components/contact/ContactSection';
import { Footer } from './components/footer/Footer';
import { WhatsAppFloat } from './components/common/WhatsAppFloat';
import { SEOHead } from './components/seo/SEOHead';

const AppContent: React.FC = () => {
  const { darkMode } = useApp();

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
        <AttractionsSection />
        <BookingSection />
        <ContactSection />
      </main>
      <Footer />
      <WhatsAppFloat />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
