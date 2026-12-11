import React, { useEffect, useState } from 'react';
import { fetchSiteImages, setSiteImage, FEATURED_CARD_KEY, roomImageKey } from '../lib/siteImages';
import { compressImage } from '../lib/imageCompress';

const ROOM_LABELS = [
  '1. Ebeveyn Yatak Odası',
  '2. Yatak Odası',
  '3. Yatak Odası',
  '4. Yatak Odası',
  '5. Salon & Açık Mutfak',
];

interface SlotProps {
  slotKey: string;
  label: string;
  hint?: string;
  currentUrl?: string;
  onUploaded: () => void;
}

const ImageSlot: React.FC<SlotProps> = ({ slotKey, label, hint, currentUrl, onUploaded }) => {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleUpload = async (file: File | null) => {
    if (!file) return;
    setUploading(true);
    setError(null);
    const compressed = await compressImage(file, 1600, 0.85);
    const result = await setSiteImage(slotKey, compressed);
    setUploading(false);
    if (result.success) {
      onUploaded();
    } else {
      setError(result.error || 'Yükleme başarısız');
    }
  };

  return (
    <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-4">
      <p className="text-sm font-semibold mb-1">{label}</p>
      {hint && <p className="text-xs text-neutral-500 mb-3">{hint}</p>}

      {currentUrl ? (
        <img src={currentUrl} alt={label} className="w-full aspect-[4/3] object-cover rounded-lg border border-neutral-800 mb-3" />
      ) : (
        <div className="w-full aspect-[4/3] rounded-lg border border-dashed border-neutral-700 flex items-center justify-center text-xs text-neutral-600 mb-3">
          Görsel yok — varsayılan kullanılıyor
        </div>
      )}

      <input
        type="file"
        accept="image/*"
        disabled={uploading}
        onChange={(e) => handleUpload(e.target.files?.[0] || null)}
        className="block w-full text-xs text-neutral-300 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-amber-500 file:text-neutral-950 file:font-semibold file:cursor-pointer file:text-xs hover:file:bg-amber-400"
      />
      {uploading && <p className="text-xs text-amber-400 mt-2">Yükleniyor...</p>}
      {error && <p className="text-xs text-red-400 mt-2">Hata: {error}</p>}
    </div>
  );
};

export const VillaImagesManager: React.FC = () => {
  const [images, setImages] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);

  const load = async () => {
    const keys = [FEATURED_CARD_KEY, ...Array.from({ length: 5 }, (_, i) => roomImageKey(i + 1))];
    const data = await fetchSiteImages(keys);
    setImages(data);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  if (loading) return <p className="text-sm text-neutral-400">Yükleniyor...</p>;

  return (
    <div>
      <h2 className="font-semibold mb-1">Villa Kartı ve Oda Görselleri</h2>
      <p className="text-xs text-neutral-500 mb-6">
        "Villalarımız" bölümündeki öne çıkan kart fotoğrafını ve 5 odanın görselini buradan değiştirebilirsin.
        Yüklemezsen sitedeki varsayılan (örnek) görsel kullanılmaya devam eder.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <ImageSlot
          slotKey={FEATURED_CARD_KEY}
          label="Öne Çıkan Villa Kartı"
          hint="Villalarımız bölümünün sağ üstündeki büyük görsel"
          currentUrl={images[FEATURED_CARD_KEY]}
          onUploaded={load}
        />
        {ROOM_LABELS.map((label, i) => (
          <ImageSlot
            key={i}
            slotKey={roomImageKey(i + 1)}
            label={`Oda ${i + 1}: ${label}`}
            currentUrl={images[roomImageKey(i + 1)]}
            onUploaded={load}
          />
        ))}
      </div>
    </div>
  );
};
