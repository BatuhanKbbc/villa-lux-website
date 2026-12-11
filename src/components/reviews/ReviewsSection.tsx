import { getUiText } from "../../ui-translations";
import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { fetchApprovedReviews, submitReview } from '../../lib/reviews';
import { ScrollReveal } from '../common/ScrollReveal';
import { TripAdvisorWidget } from './TripAdvisorWidget';
import { Review } from '../../types/villa';
import {
  Star,
  MessageSquareQuote,
  CheckCircle2,
  Plus,
  Send,
} from 'lucide-react';

export const ReviewsSection: React.FC = () => {
  const { language, darkMode, villas, selectedVilla } = useApp();
  const villaId = selectedVilla?.id || villas[0]?.id || 'villa-lux';

  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');

  // New review form
  const [guestName, setGuestName] = useState('');
  const [city, setCity] = useState('');
  const [stayType, setStayType] = useState('Balayı Tatili');
  const [rating, setRating] = useState(5);
  const [commentText, setCommentText] = useState('');

  const loadReviews = async () => {
    setLoading(true);
    const data = await fetchApprovedReviews(villaId);
    setReviews(data);
    setLoading(false);
  };

  useEffect(() => {
    loadReviews();
  }, [villaId]);

  const handleAddReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName || !commentText || submitting) return;

    setSubmitting(true);
    const result = await submitReview({
      villaId,
      guestName,
      city,
      stayType,
      rating,
      comment: commentText,
    });
    setSubmitting(false);

    if (result.success) {
      setSubmitStatus('success');
      setGuestName('');
      setCity('');
      setCommentText('');
      setRating(5);
    } else {
      setSubmitStatus('error');
    }
  };

  const closeModal = () => {
    setModalOpen(false);
    setSubmitStatus('idle');
  };

  return (
    <section
      id="reviews-section"
      className={`py-20 transition-colors ${
        darkMode ? 'bg-neutral-950 text-white' : 'bg-neutral-50 text-neutral-900'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <ScrollReveal>
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 font-semibold text-xs tracking-wider uppercase mb-3">
            <MessageSquareQuote className="w-3.5 h-3.5" />
            <span>{getUiText('Misafir Yorumları', 'Guest Reviews', language)}</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-serif font-bold mb-4">
            {getUiText('Misafirlerimizin Deneyimleri', 'Guest Reviews & Experiences', language)}
          </h2>
          <p className="text-sm sm:text-base opacity-80 mb-2">
            {getUiText('Balayı çiftlerimiz, ailelerimiz ve yabancı misafirlerimizin Villa Lux Seydikemer konaklamalarından paylaştıkları gerçek deneyimler.', 'Real stories from honeymooners, families, and global travelers who stayed at Villa Lux Seydikemer.', language)}
          </p>
          <p className="text-xs opacity-60 mb-6">
            {getUiText('Tüm yorumlar yayınlanmadan önce ekibimiz tarafından tek tek incelenip onaylanır.', 'All reviews are individually reviewed and approved by our team before publishing.', language)}
          </p>

          <button
            onClick={() => setModalOpen(true)}
            className="px-5 py-2.5 rounded-full bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs sm:text-sm transition-all shadow-md inline-flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>{getUiText('Deneyiminizi Paylaşın', 'Share Your Experience', language)}</span>
          </button>

          <div className="mt-5 flex justify-center">
            <TripAdvisorWidget />
          </div>
        </div>
        </ScrollReveal>

        {/* Reviews Grid */}
        {loading ? (
          <p className="text-center text-sm opacity-60">
            {getUiText('Yorumlar yükleniyor...', 'Loading reviews...', language)}
          </p>
        ) : reviews.length === 0 ? (
          <p className="text-center text-sm opacity-60">
            {getUiText(
              'Henüz onaylanmış yorum yok. İlk yorumu siz bırakın!',
              'No approved reviews yet. Be the first to share your experience!',
              language
            )}
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {reviews.map((rev, idx) => (
              <ScrollReveal key={rev.id} delay={(idx % 2) * 0.1}>
              <div
                className={`rounded-3xl border p-6 sm:p-8 shadow-lg flex flex-col justify-between transition-all ${
                  darkMode
                    ? 'bg-neutral-900/60 border-neutral-800 hover:border-amber-500/40'
                    : 'bg-white border-neutral-200 hover:border-amber-500/40 shadow-sm'
                }`}
              >
                <div>
                  {/* Rating & Verified badge */}
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`w-4 h-4 ${
                            i < rev.rating
                              ? 'text-amber-400 fill-amber-400'
                              : 'text-neutral-300'
                          }`}
                        />
                      ))}
                    </div>

                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs font-semibold">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{getUiText('Onaylı Yorum', 'Approved Review', language)}</span>
                    </span>
                  </div>

                  {/* Comment */}
                  <p className="text-sm sm:text-base leading-relaxed opacity-90 italic mb-6">
                    “{(rev.comment[language] || rev.comment.en)}”
                  </p>
                </div>

                {/* Guest Details Footer */}
                <div className="flex items-center justify-between border-t pt-4 border-neutral-500/20 text-xs">
                  <div>
                    <h4 className="font-serif font-bold text-sm sm:text-base">
                      {rev.guestName}
                    </h4>
                    <p className="opacity-70">{rev.city}</p>
                  </div>
                  <div className="text-right">
                    <span className="font-semibold text-amber-600 dark:text-amber-400 block">
                      {(rev.stayType[language] || rev.stayType.en)}
                    </span>
                  </div>
                </div>
              </div>
              </ScrollReveal>
            ))}
          </div>
        )}
      </div>

      {/* NEW REVIEW MODAL */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div
            className={`max-w-lg w-full rounded-3xl border shadow-2xl p-6 sm:p-8 relative ${
              darkMode ? 'bg-neutral-900 border-neutral-800 text-white' : 'bg-white border-neutral-200 text-neutral-900'
            }`}
          >
            <button
              onClick={closeModal}
              className="absolute top-5 right-5 p-2 rounded-full hover:bg-neutral-500/20"
            >
              &times;
            </button>

            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-full bg-amber-500/20 flex items-center justify-center text-amber-500">
                <MessageSquareQuote className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-serif font-bold text-lg">
                  {getUiText('Yorum Yazın & Değerlendirin', 'Write a Review & Rate', language)}
                </h3>
                <p className="text-xs opacity-70">
                  {getUiText('Villa Lux Seydikemer konaklama deneyiminizi aktarın', 'Share your Villa Lux Seydikemer stay experience', language)}
                </p>
              </div>
            </div>

            {submitStatus === 'success' ? (
              <div className="text-center py-6">
                <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto mb-3" />
                <p className="font-semibold mb-1">
                  {getUiText('Teşekkürler!', 'Thank you!', language)}
                </p>
                <p className="text-sm opacity-70 mb-6">
                  {getUiText(
                    'Yorumunuz alındı. İncelendikten sonra sitede yayınlanacaktır.',
                    'Your review has been received. It will appear on the site after being reviewed.',
                    language
                  )}
                </p>
                <button
                  onClick={closeModal}
                  className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-semibold text-sm"
                >
                  {getUiText('Kapat', 'Close', language)}
                </button>
              </div>
            ) : (
              <form onSubmit={handleAddReview} className="space-y-4 text-sm">
                <div>
                  <label className="block text-xs font-bold uppercase mb-1">
                    {getUiText('Adınız Soyadınız', 'Your Full Name', language)}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Örn: Mehmet Özkan"
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    className="w-full border rounded-xl px-3 py-2 text-sm bg-neutral-800/40 focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold uppercase mb-1">
                      {getUiText('Şehir / Ülke', 'City / Country', language)}
                    </label>
                    <input
                      type="text"
                      placeholder="İstanbul"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full border rounded-xl px-3 py-2 text-sm bg-neutral-800/40 focus:outline-none focus:border-amber-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase mb-1">
                      {getUiText('Tatil Türü', 'Stay Type', language)}
                    </label>
                    <select
                      value={stayType}
                      onChange={(e) => setStayType(e.target.value)}
                      className="w-full border rounded-xl px-3 py-2 text-sm bg-neutral-800/40 focus:outline-none focus:border-amber-500"
                    >
                      <option value="Balayı Tatili">{getUiText('Balayı Tatili', 'Honeymoon Vacation', language)}</option>
                      <option value="Aile Tatili">{getUiText('Aile Tatili', 'Family Holiday', language)}</option>
                      <option value="Arkadaş Grubu">{getUiText('Arkadaş Grubu', 'Group of Friends', language)}</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase mb-1">
                    {getUiText('Puanınız', 'Your Rating', language)}
                  </label>
                  <div className="flex items-center gap-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setRating(i + 1)}
                        className="p-0.5"
                      >
                        <Star
                          className={`w-6 h-6 transition-colors ${
                            i < rating ? 'text-amber-400 fill-amber-400' : 'text-neutral-400'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase mb-1">
                    {getUiText('Yorumunuz', 'Your Review', language)}
                  </label>
                  <textarea
                    rows={4}
                    required
                    placeholder={
                      getUiText('Havuzun mahremiyeti, Seydikemer doğası veya konfor hakkındaki düşünceleriniz...', 'Your thoughts on the privacy, Seydikemer nature, and comfort...', language)
                    }
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    className="w-full border rounded-xl px-3 py-2 text-sm bg-neutral-800/40 focus:outline-none focus:border-amber-500"
                  ></textarea>
                </div>

                {submitStatus === 'error' && (
                  <p className="text-xs text-red-400">
                    {getUiText(
                      'Bir hata oluştu, lütfen tekrar deneyin.',
                      'Something went wrong, please try again.',
                      language
                    )}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-sm transition-all flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  <Send className="w-4 h-4" />
                  <span>
                    {submitting
                      ? getUiText('Gönderiliyor...', 'Submitting...', language)
                      : getUiText('Yorumu Gönder', 'Submit Review', language)}
                  </span>
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
