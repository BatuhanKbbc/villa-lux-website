import { supabase } from './supabaseClient';
import { PHOTOS_BUCKET } from './photos';

export const HERO_IMAGE_KEY = 'hero_background';
export const FEATURED_CARD_KEY = 'villa_featured_card';
export const roomImageKey = (roomIndex: number) => `room_image_${roomIndex}`;
export const attractionImageKey = (attractionId: string) => `attraction_image_${attractionId}`;

/** Verilen anahtara (örn. 'hero_background') karşılık gelen görselin public URL'ini getirir. Kayıt yoksa null döner. */
export async function fetchSiteImageUrl(key: string): Promise<string | null> {
  const { data, error } = await supabase
    .from('site_images')
    .select('storage_path')
    .eq('key', key)
    .maybeSingle();

  if (error || !data) return null;
  const { data: urlData } = supabase.storage.from(PHOTOS_BUCKET).getPublicUrl(data.storage_path);
  return urlData.publicUrl;
}

/** Birden fazla anahtar için site görsellerini tek sorguda getirir. key -> public URL haritası döner. */
export async function fetchSiteImages(keys: string[]): Promise<Record<string, string>> {
  if (keys.length === 0) return {};
  const { data, error } = await supabase
    .from('site_images')
    .select('key, storage_path')
    .in('key', keys);

  if (error || !data) return {};

  const result: Record<string, string> = {};
  for (const row of data) {
    const { data: urlData } = supabase.storage.from(PHOTOS_BUCKET).getPublicUrl(row.storage_path);
    result[row.key] = urlData.publicUrl;
  }
  return result;
}

/** Admin panelinden bir site görselini (örn. kapak fotoğrafı) yükleyip kaydeder. */
export async function setSiteImage(key: string, file: File): Promise<{ success: boolean; error?: string }> {
  const ext = file.name.split('.').pop() || 'jpg';
  const path = `site/${key}-${Date.now()}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from(PHOTOS_BUCKET)
    .upload(path, file, { cacheControl: '31536000', upsert: false });

  if (uploadError) {
    return { success: false, error: uploadError.message };
  }

  const { error: upsertError } = await supabase
    .from('site_images')
    .upsert({ key, storage_path: path, updated_at: new Date().toISOString() });

  if (upsertError) {
    return { success: false, error: upsertError.message };
  }
  return { success: true };
}
