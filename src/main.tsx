import { StrictMode, Suspense, lazy } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Admin paneli (Supabase yönetim formları, resim/fiyat yöneticileri vb.) ayrı bir
// paket olarak, sadece /admin adresine gidildiğinde indirilir — normal ziyaretçiler
// bu kodu hiç indirmez, ana sayfa bundle boyutu ciddi şekilde küçülür.
const AdminApp = lazy(() => import('./admin/AdminApp.tsx').then((m) => ({ default: m.AdminApp })));

const isAdminRoute = window.location.pathname.startsWith('/admin');

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {isAdminRoute ? (
      <Suspense
        fallback={
          <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0a0a0a', color: '#a3a3a3', fontSize: 14 }}>
            Yükleniyor...
          </div>
        }
      >
        <AdminApp />
      </Suspense>
    ) : (
      <App />
    )}
  </StrictMode>,
);
