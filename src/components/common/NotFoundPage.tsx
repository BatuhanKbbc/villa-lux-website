import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { Navbar } from '../navbar/Navbar';
import { Footer } from '../footer/Footer';
import { Home } from 'lucide-react';

export const NotFoundPage: React.FC = () => {
  const { language, darkMode } = useApp();

  useEffect(() => {
    document.title = language === 'tr' ? 'Sayfa Bulunamadı | Villa Lux' : 'Page Not Found | Villa Lux';

    // Google'ın bu sayfayı indekslememesi için — SPA'da gerçek HTTP 404 döndüremediğimizden
    let robots = document.querySelector('meta[name="robots"]');
    if (!robots) {
      robots = document.createElement('meta');
      robots.setAttribute('name', 'robots');
      document.head.appendChild(robots);
    }
    robots.setAttribute('content', 'noindex, nofollow');

    return () => {
      // Başka bir sayfaya geçince indexlenebilirliği geri aç
      robots?.setAttribute('content', 'index, follow');
    };
  }, [language]);

  return (
    <div className={`min-h-screen font-sans antialiased flex flex-col ${darkMode ? 'dark bg-neutral-950 text-white' : 'bg-white text-neutral-900'}`}>
      <Navbar />
      <main className="flex-1 flex flex-col items-center justify-center text-center px-4 py-32">
        <span className="text-7xl sm:text-8xl font-serif font-black text-amber-500 mb-4">404</span>
        <h1 className="text-xl sm:text-2xl font-serif font-bold mb-3">
          {language === 'tr' ? 'Aradığınız Sayfa Bulunamadı' : 'Page Not Found'}
        </h1>
        <p className="text-sm opacity-70 max-w-md mb-8">
          {language === 'tr'
            ? 'Bu adres artık mevcut değil veya hiç var olmadı. Ana sayfaya dönerek aramaya devam edebilirsiniz.'
            : 'This address no longer exists or never did. You can return to the homepage to keep exploring.'}
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-sm transition-all"
        >
          <Home className="w-4 h-4" />
          {language === 'tr' ? 'Ana Sayfaya Dön' : 'Back to Homepage'}
        </Link>
      </main>
      <Footer />
    </div>
  );
};
