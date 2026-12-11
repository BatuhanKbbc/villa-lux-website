import React, { useEffect, useState, useCallback } from 'react';
import { supabase } from '../lib/supabaseClient';
import { ReviewRow } from '../lib/reviews';

export const ReviewsManager: React.FC = () => {
  const [pending, setPending] = useState<ReviewRow[]>([]);
  const [approved, setApproved] = useState<ReviewRow[]>([]);
  const [loading, setLoading] = useState(true);

  const loadReviews = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase.from('reviews').select('*').order('created_at', { ascending: false });
    if (data) {
      setPending((data as ReviewRow[]).filter((r) => !r.verified));
      setApproved((data as ReviewRow[]).filter((r) => r.verified));
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadReviews();
  }, [loadReviews]);

  const handleApprove = async (id: string) => {
    await supabase.from('reviews').update({ verified: true }).eq('id', id);
    loadReviews();
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Bu yorumu silmek istediğine emin misin?')) return;
    await supabase.from('reviews').delete().eq('id', id);
    loadReviews();
  };

  const ReviewCard: React.FC<{ review: ReviewRow; showApprove: boolean }> = ({ review, showApprove }) => (
    <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-4">
      <div className="flex items-center justify-between mb-2">
        <div>
          <p className="font-semibold text-sm">{review.guest_name}</p>
          <p className="text-xs text-neutral-500">{review.city} · {review.stay_type} · {review.rating}★</p>
        </div>
        <div className="flex gap-2">
          {showApprove && (
            <button
              onClick={() => handleApprove(review.id)}
              className="text-xs px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 font-semibold"
            >
              Onayla
            </button>
          )}
          <button
            onClick={() => handleDelete(review.id)}
            className="text-xs px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 font-semibold"
          >
            Sil
          </button>
        </div>
      </div>
      <p className="text-sm text-neutral-300 italic">"{review.comment}"</p>
      <p className="text-xs text-neutral-600 mt-2">{new Date(review.created_at).toLocaleString('tr-TR')}</p>
    </div>
  );

  if (loading) return <p className="text-sm text-neutral-400">Yükleniyor...</p>;

  return (
    <div className="space-y-10">
      <section>
        <h2 className="font-semibold mb-3 text-amber-400">
          Onay Bekleyenler <span className="text-neutral-500 font-normal">({pending.length})</span>
        </h2>
        {pending.length === 0 ? (
          <p className="text-xs text-neutral-600">Onay bekleyen yorum yok.</p>
        ) : (
          <div className="space-y-3">
            {pending.map((r) => <ReviewCard key={r.id} review={r} showApprove />)}
          </div>
        )}
      </section>

      <section>
        <h2 className="font-semibold mb-3 text-emerald-400">
          Yayında Olanlar <span className="text-neutral-500 font-normal">({approved.length})</span>
        </h2>
        {approved.length === 0 ? (
          <p className="text-xs text-neutral-600">Henüz yayınlanmış yorum yok.</p>
        ) : (
          <div className="space-y-3">
            {approved.map((r) => <ReviewCard key={r.id} review={r} showApprove={false} />)}
          </div>
        )}
      </section>
    </div>
  );
};
