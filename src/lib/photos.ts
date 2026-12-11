import { supabase } from './supabaseClient';
import { PhotoItem, RoomCategory } from '../types/villa';

export const PHOTOS_BUCKET = 'villa-photos';

export interface PhotoRow {
  id: string;
  villa_id: string;
  category: RoomCategory;
  storage_path: string;
  title_tr: string;
  title_en: string;
  description_tr: string | null;
  description_en: string | null;
  sort_order: number;
  media_type: 'photo' | 'video';
  created_at: string;
}

/** Storage bucket içindeki dosya yolunu herkese açık, doğrudan kullanılabilir bir URL'e çevirir. */
export function getPhotoPublicUrl(storagePath: string): string {
  const { data } = supabase.storage.from(PHOTOS_BUCKET).getPublicUrl(storagePath);
  return data.publicUrl;
}

/** Veritabanı satırını, sitenin geri kalanının kullandığı PhotoItem tipine çevirir. */
export function rowToPhotoItem(row: PhotoRow): PhotoItem {
  return {
    id: row.id,
    url: getPhotoPublicUrl(row.storage_path),
    mediaType: row.media_type,
    category: row.category,
    title: { tr: row.title_tr, en: row.title_en || row.title_tr },
    description:
      row.description_tr || row.description_en
        ? { tr: row.description_tr || '', en: row.description_en || row.description_tr || '' }
        : undefined,
  };
}

/** Belirli bir villaya ait tüm fotoğrafları, sıralamaya göre getirir. */
export async function fetchPhotosForVilla(villaId: string): Promise<PhotoItem[]> {
  const { data, error } = await supabase
    .from('photos')
    .select('*')
    .eq('villa_id', villaId)
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true });

  if (error) {
    console.error('Fotoğraflar yüklenemedi:', error.message);
    return [];
  }
  return (data as PhotoRow[]).map(rowToPhotoItem);
}
