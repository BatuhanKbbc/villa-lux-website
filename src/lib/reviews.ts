import { supabase } from './supabaseClient';
import { Review } from '../types/villa';

export interface ReviewRow {
  id: string;
  villa_id: string;
  guest_name: string;
  city: string | null;
  stay_type: string | null;
  rating: number;
  comment: string;
  verified: boolean;
  created_at: string;
}

function rowToReview(row: ReviewRow): Review {
  return {
    id: row.id,
    guestName: row.guest_name,
    city: row.city || '',
    date: new Date(row.created_at).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }),
    dateISO: row.created_at.slice(0, 10),
    rating: row.rating,
    villaId: row.villa_id,
    stayType: { tr: row.stay_type || '', en: row.stay_type || '' },
    comment: { tr: row.comment, en: row.comment },
    verified: row.verified,
  };
}

/** Sadece onaylanmış (verified) yorumları getirir — herkese açık. */
export async function fetchApprovedReviews(villaId: string): Promise<Review[]> {
  const { data, error } = await supabase
    .from('reviews')
    .select('*')
    .eq('villa_id', villaId)
    .eq('verified', true)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Yorumlar yüklenemedi:', error.message);
    return [];
  }
  return (data as ReviewRow[]).map(rowToReview);
}

export interface NewReviewInput {
  villaId: string;
  guestName: string;
  city: string;
  stayType: string;
  rating: number;
  comment: string;
}

/** Yeni bir yorum gönderir. Onay bekleyen (verified=false) durumda kaydedilir, admin onaylayınca yayınlanır. */
export async function submitReview(input: NewReviewInput): Promise<{ success: boolean; error?: string }> {
  const { error } = await supabase.from('reviews').insert({
    villa_id: input.villaId,
    guest_name: input.guestName,
    city: input.city || null,
    stay_type: input.stayType || null,
    rating: input.rating,
    comment: input.comment,
    verified: false,
  });

  if (error) {
    console.error('Yorum gönderilemedi:', error.message);
    return { success: false, error: error.message };
  }
  return { success: true };
}
