import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

const isValidUrl = (value: string | undefined): boolean => {
  if (!value) return false;
  try {
    // eslint-disable-next-line no-new
    new URL(value);
    return true;
  } catch {
    return false;
  }
};

if (!isValidUrl(supabaseUrl) || !supabaseAnonKey) {
  console.warn(
    'Supabase ortam değişkenleri eksik veya hatalı (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY). ' +
    'Proje kök dizininde bir ".env" dosyası olduğundan ve "npm run dev"i .env eklendikten SONRA ' +
    'başlattığından emin ol. Fotoğraf yönetimi ve admin paneli bu değişkenler doğru olana kadar çalışmayacak, ' +
    'ancak site çökmeyecek.'
  );
}

// Geçersiz/boş bir URL, createClient'ı anında hataya düşürüp TÜM SİTEYİ beyaz ekrana götürür.
// Bu yüzden burada her zaman geçerli biçimli bir URL kullanıyoruz — env eksikse istekler
// başarısız olur (ve zaten try/catch ile yakalanır) ama uygulama render edilmeye devam eder.
export const supabase = createClient(
  isValidUrl(supabaseUrl) ? supabaseUrl : 'https://placeholder.supabase.co',
  supabaseAnonKey || 'placeholder-anon-key'
);
