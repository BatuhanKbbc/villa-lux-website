import React, { useEffect, useState } from 'react';
import { fetchSiteImageUrl, setSiteImage, HERO_IMAGE_KEY } from '../lib/siteImages';
import { compressImage } from '../lib/imageCompress';

export const HeroImageManager: React.FC = () => {
  const [currentUrl, setCurrentUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const load = async () => {
    const url = await fetchSiteImageUrl(HERO_IMAGE_KEY);
    setCurrentUrl(url);
  };

  useEffect(() => {
    load();
  }, []);

  const handleUpload = async (file: File | null) => {
    if (!file) return;
    setUploading(true);
    setStatusMessage('Sıkıştırılıyor ve yükleniyor...');
    const compressed = await compressImage(file, 2400, 0.85);
    const result = await setSiteImage(HERO_IMAGE_KEY, compressed);
    setUploading(false);
    if (result.success) {
      setStatusMessage('Kapak görseli güncellendi.');
      load();
    } else {
      setStatusMessage(`Hata: ${result.error}`);
    }
  };

  return (
    <div className="max-w-xl">
      <h2 className="font-semibold mb-4">Ana Sayfa Kapak Görseli</h2>
      <p className="text-xs text-neutral-500 mb-4">
        Bu görsel, sitenin en üstündeki büyük banner alanında arkaplan olarak kullanılır.
      </p>

      {currentUrl ? (
        <img
          src={currentUrl}
          alt="Mevcut kapak görseli"
          className="w-full aspect-video object-cover rounded-xl border border-neutral-800 mb-4"
        />
      ) : (
        <div className="w-full aspect-video rounded-xl border border-dashed border-neutral-700 flex items-center justify-center text-xs text-neutral-600 mb-4">
          Henüz kapak görseli yüklenmedi
        </div>
      )}

      <input
        type="file"
        accept="image/*"
        disabled={uploading}
        onChange={(e) => handleUpload(e.target.files?.[0] || null)}
        className="block w-full text-sm text-neutral-300 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-amber-500 file:text-neutral-950 file:font-semibold file:cursor-pointer hover:file:bg-amber-400"
      />
      {uploading && <p className="text-xs text-amber-400 mt-3">{statusMessage || 'Yükleniyor...'}</p>}
      {statusMessage && !uploading && <p className="text-xs text-neutral-400 mt-3">{statusMessage}</p>}
    </div>
  );
};
