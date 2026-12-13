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

// Google İşletme Profili (Villa LUX) puanı ve yorum sayısı
const GOOGLE_RATING = 5.0;
const GOOGLE_REVIEW_COUNT = 23; // 13.12.2026 itibarıyla
const GOOGLE_PROFILE_URL = 'https://maps.app.goo.gl/baLDo1CokAA9SxKH8';

export const ReviewsSection: React.FC = () => {
  const { language, darkMode, villas, selectedVilla } = useApp();
  const villaId = selectedVilla?.id || villas[0]?.id || 'villa-lux';

  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());

  const toggleExpanded = (id: string) =>
    setExpandedIds((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });

  const inputClass = `w-full h-12 border rounded-lg px-3 text-sm focus:outline-none focus:border-amber-500 ${
    darkMode ? 'bg-neutral-950 border-neutral-800' : 'bg-white border-neutral-200'
  }`;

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

          {/* Google İşletme Profili puanı. Değişince GOOGLE_RATING / GOOGLE_REVIEW_COUNT güncellenmeli. */}
          <a
            href={GOOGLE_PROFILE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex w-fit mx-auto items-center justify-center gap-3 mb-6"
          >
            <span className="text-5xl font-serif font-bold leading-none">
              {GOOGLE_RATING.toFixed(1)}
            </span>
            <div className="text-left">
              <div className="flex items-center gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="w-4 h-4 text-amber-400 fill-amber-400" />
                ))}
              </div>
              <span className="text-sm opacity-70 underline-offset-2 hover:underline">
                {getUiText(`Google'da ${GOOGLE_REVIEW_COUNT} yorum`, `${GOOGLE_REVIEW_COUNT} Google reviews`, language)}
              </span>
            </div>
          </a>

          {/* İkincil buton: sayfanın altın ana eylemi rezervasyondur */}
          <button
            onClick={() => setModalOpen(true)}
            className={`min-h-12 px-6 rounded-full border bg-transparent font-medium text-sm transition-colors duration-300 ease-out motion-reduce:transition-none inline-flex items-center gap-2 ${
              darkMode
                ? 'border-neutral-700 text-white hover:border-neutral-500'
                : 'border-neutral-300 text-neutral-900 hover:border-neutral-500'
            }`}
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
                className={`h-full rounded-2xl border p-6 sm:p-8 flex flex-col justify-between transition-[box-shadow,transform] duration-300 ease-out hover:-translate-y-0.5 hover:shadow-lg motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${
                  darkMode ? 'bg-neutral-900 border-neutral-800' : 'bg-white border-neutral-200'
                }`}
              >
                <div className="mb-4">
                  {/* Rating & Verified badge */}
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`w-4 h-4 ${
                            i < rev.rating
                              ? 'text-amber-400 fill-amber-400'
                              : darkMode ? 'text-neutral-700' : 'text-neutral-300'
                          }`}
                        />
                      ))}
                    </div>

                    <span className={`inline-flex items-center gap-1 text-xs font-medium ${darkMode ? 'text-emerald-400' : 'text-emerald-600'}`}>
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{getUiText('Onaylı Yorum', 'Approved Review', language)}</span>
                    </span>
                  </div>

                  {/* Comment */}
                  <p
                    className={`text-sm sm:text-base leading-relaxed opacity-90 ${
                      expandedIds.has(rev.id) ? '' : 'line-clamp-3'
                    }`}
                  >
                    “{(rev.comment[language] || rev.comment.en)}”
                  </p>
                  {/* shortcut: karakter sayısıyla tahmin, gerçek taşma ölçülmüyor; gerekirse ref ile scrollHeight kontrolüne geç */}
                  {(rev.comment[language] || rev.comment.en).length > 160 && (
                  <button
                    type="button"
                    onClick={() => toggleExpanded(rev.id)}
                    aria-expanded={expandedIds.has(rev.id)}
                    className="min-h-12 text-sm font-medium underline underline-offset-4 opacity-80 hover:opacity-100 mb-2"
                  >
                    {expandedIds.has(rev.id)
                      ? getUiText('Daha az göster', 'Show less', language)
                      : getUiText('Devamını oku', 'Read more', language)}
                  </button>
                  )}
                </div>

                {/* Guest Details Footer */}
                <div
                  className={`flex items-center justify-between border-t pt-4 text-xs ${
                    darkMode ? 'border-neutral-800' : 'border-neutral-200'
                  }`}
                >
                  <div>
                    <h4 className="font-serif font-semibold text-sm sm:text-base">
                      {rev.guestName}
                    </h4>
                    <p className="opacity-70">{[rev.city, rev.date].filter(Boolean).join(' · ')}</p>
                  </div>
                  <span className="opacity-70 text-right">
                    {(rev.stayType[language] || rev.stayType.en)}
                  </span>
                </div>
              </div>
              </ScrollReveal>
            ))}
          </div>
        )}
      </div>

      {/* NEW REVIEW MODAL */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-neutral-950/80 flex items-center justify-center p-4">
          <div
            role="dialog"
            aria-modal="true"
            className={`max-w-lg w-full max-h-[90vh] overflow-y-auto rounded-2xl border shadow-lg p-6 sm:p-8 relative ${
              darkMode ? 'bg-neutral-900 border-neutral-800 text-white' : 'bg-white border-neutral-200 text-neutral-900'
            }`}
          >
            <button
              onClick={closeModal}
              aria-label={getUiText('Kapat', 'Close', language)}
              className="absolute top-3 right-3 w-12 h-12 flex items-center justify-center rounded-full text-2xl leading-none hover:bg-neutral-500/20"
            >
              &times;
            </button>

            <div className="flex items-center gap-3 mb-6 pr-12">
              <div className={`w-10 h-10 shrink-0 rounded-full border flex items-center justify-center ${darkMode ? 'border-neutral-800' : 'border-neutral-200'}`}>
                <MessageSquareQuote className="w-5 h-5 opacity-70" />
              </div>
              <div>
                <h3 className="font-serif font-semibold text-lg">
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
                  className="min-h-12 px-6 rounded-full bg-amber-500 hover:bg-amber-400 text-neutral-900 font-semibold text-sm transition-colors duration-300 ease-out"
                >
                  {getUiText('Kapat', 'Close', language)}
                </button>
              </div>
            ) : (
              <form onSubmit={handleAddReview} className="space-y-4 text-sm">
                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider opacity-80 mb-1.5">
                    {getUiText('Adınız Soyadınız', 'Your Full Name', language)}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Örn: Mehmet Özkan"
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    className={inputClass}
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium uppercase tracking-wider opacity-80 mb-1.5">
                      {getUiText('Şehir / Ülke', 'City / Country', language)}
                    </label>
                    <input
                      type="text"
                      placeholder="İstanbul"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium uppercase tracking-wider opacity-80 mb-1.5">
                      {getUiText('Tatil Türü', 'Stay Type', language)}
                    </label>
                    <select
                      value={stayType}
                      onChange={(e) => setStayType(e.target.value)}
                      className={inputClass}
                    >
                      <option value="Balayı Tatili">{getUiText('Balayı Tatili', 'Honeymoon Vacation', language)}</option>
                      <option value="Aile Tatili">{getUiText('Aile Tatili', 'Family Holiday', language)}</option>
                      <option value="Arkadaş Grubu">{getUiText('Arkadaş Grubu', 'Group of Friends', language)}</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider opacity-80 mb-1.5">
                    {getUiText('Puanınız', 'Your Rating', language)}
                  </label>
                  <div className="flex items-center gap-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setRating(i + 1)}
                        aria-label={`${i + 1} / 5`}
                        className="w-12 h-12 flex items-center justify-center"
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
                  <label className="block text-xs font-medium uppercase tracking-wider opacity-80 mb-1.5">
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
                    className={inputClass.replace('h-12', 'py-3')}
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
                  className="w-full min-h-12 px-6 rounded-full bg-amber-500 hover:bg-amber-400 text-neutral-900 font-semibold text-sm transition-colors duration-300 ease-out flex items-center justify-center gap-2 disabled:opacity-60"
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
