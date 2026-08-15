import { getUiText } from "../../ui-translations";
import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { REVIEWS_DATA } from '../../data/reviewsData';
import { Review } from '../../types/villa';
import {
  Star,
  MessageSquareQuote,
  CheckCircle2,
  Plus,
  Send,
} from 'lucide-react';

export const ReviewsSection: React.FC = () => {
  const { language, darkMode } = useApp();
  const [reviews, setReviews] = useState<Review[]>(REVIEWS_DATA);
  const [modalOpen, setModalOpen] = useState(false);

  // New review form
  const [guestName, setGuestName] = useState('');
  const [city, setCity] = useState('');
  const [stayType, setStayType] = useState('Balayı Tatili');
  const [rating] = useState(5);
  const [commentText, setCommentText] = useState('');

  const handleAddReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName || !commentText) return;

    const newReview: Review = {
      id: `rev-${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      guestName,
      city: city || 'Türkiye',
      rating,
      villaId: 'villa-lux-exclusive',
      stayType: {
        tr: stayType,
        en: stayType,
      },
      comment: {
        tr: commentText,
        en: commentText,
      },
      verified: true,
    };

    setReviews([newReview, ...reviews]);
    setGuestName('');
    setCity('');
    setCommentText('');
    setModalOpen(false);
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
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 font-semibold text-xs tracking-wider uppercase mb-3">
            <MessageSquareQuote className="w-3.5 h-3.5" />
            <span>{getUiText('Misafir Yorumları', 'Guest Reviews', language)}</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-serif font-bold mb-4">
            {language === 'tr' ? 'Misafirlerimizin Deneyimleri' : 'Guest Reviews & Experiences'}
          </h2>
          <p className="text-sm sm:text-base opacity-80 mb-6">
            {language === 'tr'
              ? 'Balayı çiftlerimiz, ailelerimiz ve yabancı misafirlerimizin Villa Lux Seydikemer konaklamalarından paylaştıkları gerçek deneyimler.'
              : 'Real stories from honeymooners, families, and global travelers who stayed at Villa Lux Seydikemer.'}
          </p>

          <button
            onClick={() => setModalOpen(true)}
            className="px-5 py-2.5 rounded-full bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs sm:text-sm transition-all shadow-md inline-flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>{getUiText('Deneyiminizi Paylaşın', 'Share Your Experience', language)}</span>
          </button>
        </div>

        {/* Reviews Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {reviews.map((rev) => (
            <div
              key={rev.id}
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

                  {rev.verified && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs font-semibold">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{getUiText('Doğrulanmış Misafir', 'Verified Guest', language)}</span>
                    </span>
                  )}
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
                  <span className="opacity-60">{rev.date}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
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
              onClick={() => setModalOpen(false)}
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
                  {getUiText('Yorumunuz', 'Your Review', language)}
                </label>
                <textarea
                  rows={4}
                  required
                  placeholder={
                    language === 'tr'
                      ? 'Havuzun mahremiyeti, Seydikemer doğası veya konfor hakkındaki düşünceleriniz...'
                      : 'Your thoughts on the privacy, Seydikemer nature, and comfort...'
                  }
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  className="w-full border rounded-xl px-3 py-2 text-sm bg-neutral-800/40 focus:outline-none focus:border-amber-500"
                ></textarea>
              </div>

              <button
                type="submit"
                className="w-full py-3 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-sm transition-all flex items-center justify-center gap-2"
              >
                <Send className="w-4 h-4" />
                <span>{getUiText('Yorumu Gönder', 'Submit Review', language)}</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </section>
  );
};
