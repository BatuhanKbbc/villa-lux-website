import { supabase } from './supabaseClient';

export interface SeasonPriceRow {
  id: string;
  villa_id: string;
  season_name: string;
  start_date: string; // YYYY-MM-DD
  end_date: string; // YYYY-MM-DD
  price_per_night_try: number;
  min_stay_days: number;
}

export interface PriceOverrideRow {
  id: string;
  villa_id: string;
  override_date: string; // YYYY-MM-DD
  price_try: number;
}

export interface PricingSettingsRow {
  villa_id: string;
  cleaning_fee_try: number;
}

export interface PricingData {
  seasonPrices: SeasonPriceRow[];
  overrides: PriceOverrideRow[];
  cleaningFeeTRY: number;
}

export async function fetchPricingData(villaId: string): Promise<PricingData> {
  const [seasonRes, overrideRes, settingsRes] = await Promise.all([
    supabase.from('season_prices').select('*').eq('villa_id', villaId).order('start_date'),
    supabase.from('price_overrides').select('*').eq('villa_id', villaId).order('override_date'),
    supabase.from('pricing_settings').select('*').eq('villa_id', villaId).maybeSingle(),
  ]);

  return {
    seasonPrices: (seasonRes.data as SeasonPriceRow[]) || [],
    overrides: (overrideRes.data as PriceOverrideRow[]) || [],
    cleaningFeeTRY: settingsRes.data?.cleaning_fee_try ?? 0,
  };
}

/** Belirli bir gecenin (tarih) fiyatını bulur: önce özel gün fiyatı, sonra sezon fiyatı, yoksa null. */
export function getNightPrice(dateStr: string, pricing: PricingData): number | null {
  const override = pricing.overrides.find((o) => o.override_date === dateStr);
  if (override) return override.price_try;

  const season = pricing.seasonPrices.find((s) => dateStr >= s.start_date && dateStr <= s.end_date);
  if (season) return season.price_per_night_try;

  return null;
}

export interface PriceCalculation {
  nights: number;
  nightlyBreakdown: { date: string; price: number | null }[];
  subtotal: number;
  cleaningFeeTRY: number;
  total: number;
  hasUnpricedNights: boolean;
  minStayViolation: { required: number } | null;
}

/** checkIn (dahil) ile checkOut (hariç) arasındaki tüm geceler için toplam fiyatı hesaplar. */
export function calculateTotalPrice(
  checkIn: string,
  checkOut: string,
  pricing: PricingData
): PriceCalculation | null {
  if (!checkIn || !checkOut || checkOut <= checkIn) return null;

  const nightlyBreakdown: { date: string; price: number | null }[] = [];
  let cur = checkIn;
  let subtotal = 0;
  let hasUnpricedNights = false;
  let minStayViolation: { required: number } | null = null;

  while (cur < checkOut) {
    const price = getNightPrice(cur, pricing);
    nightlyBreakdown.push({ date: cur, price });
    if (price === null) {
      hasUnpricedNights = true;
    } else {
      subtotal += price;
    }

    const season = pricing.seasonPrices.find((s) => cur >= s.start_date && cur <= s.end_date);
    if (season) {
      const [y, m, d] = checkIn.split('-').map(Number);
      const [y2, m2, d2] = checkOut.split('-').map(Number);
      const nightsCount = Math.round(
        (Date.UTC(y2, m2 - 1, d2) - Date.UTC(y, m - 1, d)) / 86400000
      );
      if (nightsCount < season.min_stay_days) {
        minStayViolation = { required: season.min_stay_days };
      }
    }

    const [y, m, d] = cur.split('-').map(Number);
    cur = new Date(Date.UTC(y, m - 1, d + 1)).toISOString().slice(0, 10);
  }

  const total = subtotal + (hasUnpricedNights ? 0 : pricing.cleaningFeeTRY);

  return {
    nights: nightlyBreakdown.length,
    nightlyBreakdown,
    subtotal,
    cleaningFeeTRY: pricing.cleaningFeeTRY,
    total,
    hasUnpricedNights,
    minStayViolation,
  };
}

// ---- Admin CRUD ----

export async function addSeasonPrice(input: Omit<SeasonPriceRow, 'id'>): Promise<{ success: boolean; error?: string }> {
  const { error } = await supabase.from('season_prices').insert(input);
  if (error) return { success: false, error: error.message };
  return { success: true };
}

export async function deleteSeasonPrice(id: string): Promise<{ success: boolean; error?: string }> {
  const { data, error } = await supabase.from('season_prices').delete().eq('id', id).select();
  if (error) return { success: false, error: error.message };
  if (!data || data.length === 0) {
    return { success: false, error: 'Silme işlemi engellendi (yetki/RLS sorunu olabilir). Admin girişinin hâlâ aktif olduğundan emin ol.' };
  }
  return { success: true };
}

export async function upsertPriceOverride(
  input: Omit<PriceOverrideRow, 'id'>
): Promise<{ success: boolean; error?: string }> {
  const { error } = await supabase
    .from('price_overrides')
    .upsert(input, { onConflict: 'villa_id,override_date' });
  if (error) return { success: false, error: error.message };
  return { success: true };
}

export async function deletePriceOverride(id: string): Promise<{ success: boolean; error?: string }> {
  const { data, error } = await supabase.from('price_overrides').delete().eq('id', id).select();
  if (error) return { success: false, error: error.message };
  if (!data || data.length === 0) {
    return { success: false, error: 'Silme işlemi engellendi (yetki/RLS sorunu olabilir). Admin girişinin hâlâ aktif olduğundan emin ol.' };
  }
  return { success: true };
}

export async function saveCleaningFee(villaId: string, feeTRY: number): Promise<{ success: boolean; error?: string }> {
  const { error } = await supabase
    .from('pricing_settings')
    .upsert({ villa_id: villaId, cleaning_fee_try: feeTRY, updated_at: new Date().toISOString() });
  if (error) return { success: false, error: error.message };
  return { success: true };
}
