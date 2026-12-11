import { supabase } from './supabaseClient';

export interface PromoPopupData {
  id: string;
  enabled: boolean;
  discount_percent: number | null;
  headline: string;
  message: string;
  cta_text: string;
  valid_from: string | null;
  valid_until: string | null;
  min_nights: number | null;
}

export async function fetchPromoPopup(): Promise<PromoPopupData | null> {
  const { data, error } = await supabase
    .from('promo_popup')
    .select('*')
    .eq('id', 'main')
    .maybeSingle();

  if (error || !data) return null;
  return data as PromoPopupData;
}

export async function savePromoPopup(
  input: Omit<PromoPopupData, 'id'>
): Promise<{ success: boolean; error?: string }> {
  const { error } = await supabase.from('promo_popup').upsert({
    id: 'main',
    ...input,
    updated_at: new Date().toISOString(),
  });

  if (error) return { success: false, error: error.message };
  return { success: true };
}
