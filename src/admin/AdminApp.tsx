import React, { useEffect, useState } from 'react';
import { Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabaseClient';
import { LoginForm } from './LoginForm';
import { PhotoManager } from './PhotoManager';
import { HeroImageManager } from './HeroImageManager';
import { ReviewsManager } from './ReviewsManager';
import { PromoPopupManager } from './PromoPopupManager';
import { VillaImagesManager } from './VillaImagesManager';
import { PricingManager } from './PricingManager';
import { AttractionImagesManager } from './AttractionImagesManager';

type Tab = 'photos' | 'hero' | 'reviews' | 'promo' | 'villaImages' | 'pricing' | 'attractionImages';

const TABS: { id: Tab; label: string }[] = [
  { id: 'photos', label: 'Fotoğraflar' },
  { id: 'hero', label: 'Kapak Görseli' },
  { id: 'villaImages', label: 'Villa & Oda Görselleri' },
  { id: 'attractionImages', label: 'Gezilecek Yer Görselleri' },
  { id: 'pricing', label: 'Fiyatlandırma' },
  { id: 'reviews', label: 'Yorumlar' },
  { id: 'promo', label: 'İndirim Popup\'ı' },
];

const AdminDashboard: React.FC = () => {
  const [tab, setTab] = useState<Tab>('photos');

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-white">
      <header className="border-b border-neutral-800 px-6 py-4 flex items-center justify-between">
        <h1 className="font-serif text-lg font-bold">Villa Lux — Admin Paneli</h1>
        <button
          onClick={handleLogout}
          className="text-xs px-3 py-1.5 rounded-lg border border-neutral-700 hover:bg-neutral-800 transition-colors"
        >
          Çıkış Yap
        </button>
      </header>

      <nav className="border-b border-neutral-800 px-6 flex gap-1">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-4 py-3 text-sm font-semibold border-b-2 transition-colors ${
              tab === t.id
                ? 'border-amber-500 text-amber-400'
                : 'border-transparent text-neutral-400 hover:text-white'
            }`}
          >
            {t.label}
          </button>
        ))}
      </nav>

      <main className="max-w-5xl mx-auto px-6 py-8">
        {tab === 'photos' && <PhotoManager />}
        {tab === 'hero' && <HeroImageManager />}
        {tab === 'villaImages' && <VillaImagesManager />}
        {tab === 'attractionImages' && <AttractionImagesManager />}
        {tab === 'pricing' && <PricingManager />}
        {tab === 'reviews' && <ReviewsManager />}
        {tab === 'promo' && <PromoPopupManager />}
      </main>
    </div>
  );
};

export const AdminApp: React.FC = () => {
  const [session, setSession] = useState<Session | null>(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setChecking(false);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  if (checking) {
    return (
      <div className="min-h-screen bg-neutral-950 flex items-center justify-center text-neutral-500 text-sm">
        Yükleniyor...
      </div>
    );
  }

  return session ? <AdminDashboard /> : <LoginForm />;
};
