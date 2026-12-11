import React, { useEffect, useState, useCallback } from 'react';
import { supabase } from '../lib/supabaseClient';
import { PHOTOS_BUCKET, PhotoRow, getPhotoPublicUrl } from '../lib/photos';
import { compressImage } from '../lib/imageCompress';
import { uploadFileResumable } from '../lib/resumableUpload';
import { RoomCategory } from '../types/villa';

const CATEGORY_OPTIONS: { id: RoomCategory; label: string }[] = [
  { id: 'pool', label: 'Havuz' },
  { id: 'living', label: 'Salon' },
  { id: 'kitchen', label: 'Mutfak' },
  { id: 'bedroom', label: 'Yatak Odası' },
  { id: 'bathroom', label: 'Banyo' },
  { id: 'outdoor', label: 'Bahçe & Dış Mekan' },
  { id: 'video', label: 'Video' },
];

interface VillaOption {
  id: string;
  name: string;
}

// Dosya adını URL-güvenli hale getirir (Türkçe karakter/boşluk sorunlarını en baştan önler)
function slugifyFilename(filename: string): string {
  const dotIndex = filename.lastIndexOf('.');
  const ext = dotIndex >= 0 ? filename.slice(dotIndex + 1).toLowerCase() : 'jpg';
  const base = dotIndex >= 0 ? filename.slice(0, dotIndex) : filename;
  const map: Record<string, string> = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', Ç: 'C', Ğ: 'G', İ: 'I', Ö: 'O', Ş: 'S', Ü: 'U' };
  const cleaned = base
    .split('')
    .map((ch) => map[ch] ?? ch)
    .join('')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  const suffix = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  return `${cleaned || 'foto'}-${suffix}.${ext}`;
}

export const PhotoManager: React.FC = () => {
  const [villas, setVillas] = useState<VillaOption[]>([]);
  const [selectedVillaId, setSelectedVillaId] = useState<string>('');
  const [photos, setPhotos] = useState<PhotoRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadCategory, setUploadCategory] = useState<RoomCategory>('pool');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const loadVillas = useCallback(async () => {
    const { data } = await supabase.from('villas').select('id, name').order('name');
    if (data) {
      setVillas(data);
      if (data.length > 0 && !selectedVillaId) setSelectedVillaId(data[0].id);
    }
  }, [selectedVillaId]);

  const loadPhotos = useCallback(async (villaId: string) => {
    if (!villaId) return;
    setLoading(true);
    const { data, error } = await supabase
      .from('photos')
      .select('*')
      .eq('villa_id', villaId)
      .order('category', { ascending: true })
      .order('sort_order', { ascending: true });
    if (!error && data) setPhotos(data as PhotoRow[]);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadVillas();
  }, [loadVillas]);

  useEffect(() => {
    if (selectedVillaId) loadPhotos(selectedVillaId);
  }, [selectedVillaId, loadPhotos]);

  const handleUpload = async (files: FileList | null) => {
    if (!files || files.length === 0 || !selectedVillaId) return;
    setUploading(true);
    setStatusMessage(null);

    const existingInCategory = photos.filter((p) => p.category === uploadCategory);
    let nextSortOrder = existingInCategory.length > 0
      ? Math.max(...existingInCategory.map((p) => p.sort_order)) + 1
      : 0;

    let successCount = 0;
    let failCount = 0;

    for (const rawFile of Array.from(files)) {
      const isVideo = rawFile.type.startsWith('video/');
      const file = isVideo ? rawFile : await compressImage(rawFile);
      const path = `${selectedVillaId}/${uploadCategory}/${slugifyFilename(file.name)}`;

      let uploadError: string | undefined;
      if (isVideo) {
        setStatusMessage(`Video yükleniyor: ${rawFile.name}... (%0)`);
        const result = await uploadFileResumable(file, path, (percent) => {
          setStatusMessage(`Video yükleniyor: ${rawFile.name}... (%${percent})`);
        });
        if (!result.success) uploadError = result.error;
      } else {
        setStatusMessage(`Sıkıştırılıyor ve yükleniyor: ${rawFile.name}...`);
        const { error } = await supabase.storage
          .from(PHOTOS_BUCKET)
          .upload(path, file, { cacheControl: '31536000', upsert: false });
        if (error) uploadError = error.message;
      }

      if (uploadError) {
        failCount++;
        setStatusMessage(`Hata (${rawFile.name}): ${uploadError}`);
        continue;
      }

      const { error: insertError } = await supabase.from('photos').insert({
        villa_id: selectedVillaId,
        category: uploadCategory,
        storage_path: path,
        title_tr: '',
        title_en: '',
        sort_order: nextSortOrder,
        media_type: isVideo ? 'video' : 'photo',
      });

      if (insertError) {
        failCount++;
      } else {
        successCount++;
        nextSortOrder++;
      }
    }

    setUploading(false);
    setStatusMessage(
      failCount === 0
        ? `${successCount} fotoğraf başarıyla yüklendi.`
        : `${successCount} fotoğraf yüklendi, ${failCount} tanesi başarısız oldu.`
    );
    loadPhotos(selectedVillaId);
  };

  const handleDelete = async (photo: PhotoRow) => {
    if (!confirm('Bu fotoğrafı silmek istediğine emin misin?')) return;
    // Önce veritabanı kaydı: başarısız olursa dosyaya dokunma
    const { error: dbError } = await supabase.from('photos').delete().eq('id', photo.id);
    if (dbError) {
      setStatusMessage(`Fotoğraf silinemedi: ${dbError.message}`);
      return;
    }
    const { error: storageError } = await supabase.storage.from(PHOTOS_BUCKET).remove([photo.storage_path]);
    if (storageError) {
      setStatusMessage(`Kayıt silindi ama depolamadaki dosya silinemedi: ${storageError.message}`);
    }
    loadPhotos(selectedVillaId);
  };

  const handleMove = async (photo: PhotoRow, direction: 'up' | 'down') => {
    const sameCategory = photos
      .filter((p) => p.category === photo.category)
      .sort((a, b) => a.sort_order - b.sort_order);
    const idx = sameCategory.findIndex((p) => p.id === photo.id);
    const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (swapIdx < 0 || swapIdx >= sameCategory.length) return;

    const other = sameCategory[swapIdx];
    await Promise.all([
      supabase.from('photos').update({ sort_order: other.sort_order }).eq('id', photo.id),
      supabase.from('photos').update({ sort_order: photo.sort_order }).eq('id', other.id),
    ]);
    loadPhotos(selectedVillaId);
  };

  const photosByCategory = CATEGORY_OPTIONS.map((cat) => ({
    ...cat,
    items: photos.filter((p) => p.category === cat.id).sort((a, b) => a.sort_order - b.sort_order),
  }));

  return (
    <div>
      {villas.length > 1 && (
        <select
          value={selectedVillaId}
          onChange={(e) => setSelectedVillaId(e.target.value)}
          className="mb-6 text-xs bg-neutral-900 border border-neutral-700 rounded px-2 py-1"
        >
          {villas.map((v) => (
            <option key={v.id} value={v.id}>{v.name}</option>
          ))}
        </select>
      )}

        {/* Upload */}
        <section className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 mb-8">
          <h2 className="font-semibold mb-4">Yeni Fotoğraf Yükle</h2>
          <div className="flex flex-wrap items-center gap-3 mb-4">
            <label className="text-xs text-neutral-400">Kategori:</label>
            <select
              value={uploadCategory}
              onChange={(e) => setUploadCategory(e.target.value as RoomCategory)}
              className="text-sm bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2"
            >
              {CATEGORY_OPTIONS.map((cat) => (
                <option key={cat.id} value={cat.id}>{cat.label}</option>
              ))}
            </select>
          </div>
          <input
            type="file"
            accept="image/*,video/*"
            multiple
            disabled={uploading}
            onChange={(e) => handleUpload(e.target.files)}
            className="block w-full text-sm text-neutral-300 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-amber-500 file:text-neutral-950 file:font-semibold file:cursor-pointer hover:file:bg-amber-400"
          />
          {uploading && <p className="text-xs text-amber-400 mt-3">Yükleniyor, bekleyin...</p>}
          {statusMessage && !uploading && <p className="text-xs text-neutral-400 mt-3">{statusMessage}</p>}
          <p className="text-xs text-neutral-500 mt-3">
            Birden fazla fotoğraf seçebilirsin. Dosya adları otomatik olarak temizlenir (Türkçe karakter/boşluk sorunu yaşanmaz).
          </p>
        </section>

        {/* Existing photos */}
        {loading ? (
          <p className="text-neutral-400 text-sm">Yükleniyor...</p>
        ) : (
          photosByCategory.map((cat) => (
            <section key={cat.id} className="mb-8">
              <h3 className="text-sm font-semibold text-amber-400 mb-3">
                {cat.label} <span className="text-neutral-500 font-normal">({cat.items.length})</span>
              </h3>
              {cat.items.length === 0 ? (
                <p className="text-xs text-neutral-600">Bu kategoride henüz fotoğraf yok.</p>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                  {cat.items.map((photo, idx) => (
                    <div key={photo.id} className="group relative rounded-xl overflow-hidden border border-neutral-800 bg-neutral-900">
                      {photo.media_type === 'video' ? (
                        <video
                          src={getPhotoPublicUrl(photo.storage_path)}
                          muted
                          className="w-full aspect-[4/3] object-cover bg-black"
                        />
                      ) : (
                        <img
                          src={getPhotoPublicUrl(photo.storage_path)}
                          alt={photo.title_tr}
                          className="w-full aspect-[4/3] object-cover"
                          loading="lazy"
                        />
                      )}
                      {photo.media_type === 'video' && (
                        <div className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded bg-neutral-950/80 text-amber-400 text-[9px] font-bold uppercase pointer-events-none">
                          Video
                        </div>
                      )}
                      <div className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2 p-2">
                        <div className="flex gap-1">
                          <button
                            onClick={() => handleMove(photo, 'up')}
                            disabled={idx === 0}
                            className="text-xs px-2 py-1 rounded bg-neutral-800 hover:bg-neutral-700 disabled:opacity-30"
                          >
                            ↑
                          </button>
                          <button
                            onClick={() => handleMove(photo, 'down')}
                            disabled={idx === cat.items.length - 1}
                            className="text-xs px-2 py-1 rounded bg-neutral-800 hover:bg-neutral-700 disabled:opacity-30"
                          >
                            ↓
                          </button>
                        </div>
                        <button
                          onClick={() => handleDelete(photo)}
                          className="text-xs px-2 py-1 rounded bg-red-600 hover:bg-red-500"
                        >
                          Sil
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          ))
        )}
    </div>
  );
};
