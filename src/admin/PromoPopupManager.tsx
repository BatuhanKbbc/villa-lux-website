import React, { useEffect, useState } from 'react';
import { fetchPromoPopup, savePromoPopup, PromoPopupData } from '../lib/promoPopup';

const DEFAULTS: Omit<PromoPopupData, 'id'> = {
  enabled: false,
  discount_percent: 15,
  headline: 'Sınırlı Süre Fırsatı!',
  message: 'Seçili tarihlerde doğrudan rezervasyonlarda özel indirim sizi bekliyor.',
  cta_text: 'Hemen Rezervasyon Yap',
  valid_from: null,
  valid_until: null,
  min_nights: null,
};

export const PromoPopupManager: React.FC = () => {
  const [form, setForm] = useState<Omit<PromoPopupData, 'id'>>(DEFAULTS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    fetchPromoPopup().then((data) => {
      if (data) {
        const { id, ...rest } = data;
        setForm(rest);
      }
      setLoading(false);
    });
  }, []);

  const handleSave = async () => {
    setSaving(true);
    setStatusMessage(null);
    const result = await savePromoPopup(form);
    setSaving(false);
    setStatusMessage(result.success ? 'Kaydedildi.' : `Hata: ${result.error}`);
  };

  if (loading) return <p className="text-sm text-neutral-400">Yükleniyor...</p>;

  return (
    <div className="max-w-xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="font-semibold">İndirim Popup'ı</h2>
          <p className="text-xs text-neutral-500 mt-1">
            Ziyaretçi siteye girdikten 1.5 saniye sonra bir kez gösterilir (aynı oturumda tekrar açılmaz).
          </p>
        </div>
        <label className="flex items-center gap-2 cursor-pointer">
          <span className="text-xs text-neutral-400">{form.enabled ? 'Aktif' : 'Kapalı'}</span>
          <button
            type="button"
            onClick={() => setForm((f) => ({ ...f, enabled: !f.enabled }))}
            className={`w-11 h-6 rounded-full transition-colors relative ${
              form.enabled ? 'bg-amber-500' : 'bg-neutral-700'
            }`}
          >
            <span
              className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform ${
                form.enabled ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </label>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-neutral-400 mb-1">İndirim Yüzdesi</label>
          <div className="relative">
            <input
              type="number"
              min={1}
              max={90}
              value={form.discount_percent ?? ''}
              onChange={(e) =>
                setForm((f) => ({ ...f, discount_percent: e.target.value ? Number(e.target.value) : null }))
              }
              className="w-32 px-3 py-2 rounded-lg bg-neutral-800 border border-neutral-700 text-sm"
            />
            <span className="ml-2 text-sm text-neutral-500">%</span>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-neutral-400 mb-1">Başlık</label>
          <input
            type="text"
            value={form.headline}
            onChange={(e) => setForm((f) => ({ ...f, headline: e.target.value }))}
            placeholder="Örn: Sınırlı Süre Fırsatı!"
            className="w-full px-3 py-2 rounded-lg bg-neutral-800 border border-neutral-700 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-neutral-400 mb-1">Metin / Slogan</label>
          <textarea
            rows={3}
            value={form.message}
            onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
            placeholder="Örn: Rezervasyonunuzu doğrudan yapın, komisyon ödemeyin!"
            className="w-full px-3 py-2 rounded-lg bg-neutral-800 border border-neutral-700 text-sm"
          />
          <p className="text-[11px] text-neutral-600 mt-1">
            Buraya sabit bir fiyat (örn. "310€ → 160€") yazma — fiyat ve indirim otomatik hesaplanıp doğru para biriminde gösteriliyor. Sadece açıklayıcı bir slogan yaz.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-neutral-400 mb-1">Geçerlilik Başlangıcı</label>
            <input
              type="date"
              value={form.valid_from || ''}
              onChange={(e) => setForm((f) => ({ ...f, valid_from: e.target.value || null }))}
              className="w-full px-3 py-2 rounded-lg bg-neutral-800 border border-neutral-700 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-neutral-400 mb-1">Geçerlilik Bitişi</label>
            <input
              type="date"
              value={form.valid_until || ''}
              onChange={(e) => setForm((f) => ({ ...f, valid_until: e.target.value || null }))}
              className="w-full px-3 py-2 rounded-lg bg-neutral-800 border border-neutral-700 text-sm"
            />
          </div>
        </div>
        <p className="text-[11px] text-neutral-600 -mt-2">
          Boş bırakırsan kampanya her zaman geçerli sayılır. Doldurursan, bu tarih aralığının DIŞINDA popup hiç gösterilmez.
        </p>

        <div>
          <label className="block text-xs font-semibold text-neutral-400 mb-1">Minimum Konaklama (gece, isteğe bağlı)</label>
          <input
            type="number"
            min={1}
            value={form.min_nights ?? ''}
            onChange={(e) => setForm((f) => ({ ...f, min_nights: e.target.value ? Number(e.target.value) : null }))}
            placeholder="Örn: 3"
            className="w-32 px-3 py-2 rounded-lg bg-neutral-800 border border-neutral-700 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-neutral-400 mb-1">Buton Metni</label>
          <input
            type="text"
            value={form.cta_text}
            onChange={(e) => setForm((f) => ({ ...f, cta_text: e.target.value }))}
            placeholder="Hemen Rezervasyon Yap"
            className="w-full px-3 py-2 rounded-lg bg-neutral-800 border border-neutral-700 text-sm"
          />
        </div>
      </div>

      <button
        onClick={handleSave}
        disabled={saving}
        className="mt-6 px-5 py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-neutral-950 font-semibold text-sm disabled:opacity-60"
      >
        {saving ? 'Kaydediliyor...' : 'Kaydet'}
      </button>
      {statusMessage && <p className="text-xs text-neutral-400 mt-3">{statusMessage}</p>}

      {/* Canlı önizleme */}
      <div className="mt-10">
        <h3 className="text-xs font-semibold text-neutral-500 uppercase mb-3">Önizleme</h3>
        <div className="max-w-sm rounded-3xl overflow-hidden border border-amber-500/30 shadow-xl bg-neutral-900">
          <div className="relative bg-gradient-to-br from-amber-500 via-amber-400 to-amber-600 px-6 pt-6 pb-10 text-center">
            {form.discount_percent ? (
              <div className="flex items-center justify-center gap-1.5">
                <span className="text-4xl font-serif font-black text-neutral-950 leading-none">
                  %{form.discount_percent}
                </span>
                <span className="text-sm font-bold text-neutral-950/80 self-end mb-1">İNDİRİM</span>
              </div>
            ) : null}
          </div>
          <div className="relative -mt-6 mx-4 mb-5 rounded-2xl bg-neutral-900 border border-neutral-800 px-5 py-5 text-center">
            {form.headline && <h4 className="font-serif text-lg font-bold text-white mb-1.5">{form.headline}</h4>}
            {form.message && <p className="text-xs text-neutral-300 mb-4 whitespace-pre-line">{form.message}</p>}
            <div className="w-full py-2.5 rounded-xl bg-amber-500 text-neutral-950 font-bold text-xs">
              {form.cta_text || 'Hemen Rezervasyon Yap'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
