import * as tus from 'tus-js-client';
import { supabase } from './supabaseClient';
import { PHOTOS_BUCKET } from './photos';

/**
 * Büyük dosyaları (özellikle videoları) Supabase Storage'a "resumable" (TUS) protokolüyle
 * yükler. Standart tek seferlik yüklemeye göre büyük dosyalarda çok daha güvenilirdir —
 * bağlantı kesilirse kaldığı yerden devam edebilir ve zaman aşımı sorunlarını önler.
 * Supabase, 6MB üzerindeki dosyalar için bu yöntemi resmi olarak önerir.
 */
export function uploadFileResumable(
  file: File,
  path: string,
  onProgress?: (percent: number) => void
): Promise<{ success: boolean; error?: string }> {
  return new Promise(async (resolve) => {
    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
    const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

    if (!supabaseUrl || !supabaseAnonKey) {
      resolve({ success: false, error: 'Supabase bağlantı bilgileri eksik.' });
      return;
    }

    const { data: sessionData } = await supabase.auth.getSession();
    const accessToken = sessionData.session?.access_token || supabaseAnonKey;

    const upload = new tus.Upload(file, {
      endpoint: `${supabaseUrl}/storage/v1/upload/resumable`,
      retryDelays: [0, 3000, 5000, 10000, 20000],
      headers: {
        authorization: `Bearer ${accessToken}`,
        apikey: supabaseAnonKey,
        'x-upsert': 'false',
      },
      uploadDataDuringCreation: true,
      removeFingerprintOnSuccess: true,
      metadata: {
        bucketName: PHOTOS_BUCKET,
        objectName: path,
        contentType: file.type || 'application/octet-stream',
        cacheControl: '31536000',
      },
      chunkSize: 6 * 1024 * 1024, // Supabase TUS uç noktası için zorunlu sabit parça boyutu
      onError: (error) => {
        resolve({ success: false, error: error.message || 'Yükleme başarısız oldu.' });
      },
      onProgress: (bytesUploaded, bytesTotal) => {
        if (onProgress) onProgress(Math.round((bytesUploaded / bytesTotal) * 100));
      },
      onSuccess: () => {
        resolve({ success: true });
      },
    });

    // Yarım kalmış bir yükleme varsa kaldığı yerden devam et
    const previousUploads = await upload.findPreviousUploads();
    if (previousUploads.length > 0) {
      upload.resumeFromPreviousUpload(previousUploads[0]);
    }

    upload.start();
  });
}
