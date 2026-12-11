import React, { useEffect, useState, useCallback } from 'react';
import {
  fetchPricingData,
  addSeasonPrice,
  deleteSeasonPrice,
  upsertPriceOverride,
  deletePriceOverride,
  saveCleaningFee,
  SeasonPriceRow,
  PriceOverrideRow,
} from '../lib/pricing';
import { supabase } from '../lib/supabaseClient';

interface VillaOption {
  id: string;
  name: string;
}

const formatTRY = (amount: number) =>
  new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', maximumFractionDigits: 0 }).format(amount);

export const PricingManager: React.FC = () => {
  const [villas, setVillas] = useState<VillaOption[]>([]);
  const [selectedVillaId, setSelectedVillaId] = useState<string>('');
  const [seasons, setSeasons] = useState<SeasonPriceRow[]>([]);
  const [overrides, setOverrides] = useState<PriceOverrideRow[]>([]);
  const [cleaningFee, setCleaningFee] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Yeni sezon formu
  const [newSeasonName, setNewSeasonName] = useState('');
  const [newSeasonStart, setNewSeasonStart] = useState('');
  const [newSeasonEnd, setNewSeasonEnd] = useState('');
  const [newSeasonPrice, setNewSeasonPrice] = useState<number | ''>('');
  const [newSeasonMinStay, setNewSeasonMinStay] = useState<number | ''>(3);

  // Yeni özel gün fiyatı formu
  const [newOverrideStart, setNewOverrideStart] = useState('');
  const [newOverrideEnd, setNewOverrideEnd] = useState('');
  const [newOverridePrice, setNewOverridePrice] = useState<number | ''>('');

  const loadVillas = useCallback(async () => {
    const { data } = await supabase.from('villas').select('id, name').order('name');
    if (data) {
      setVillas(data);
      if (data.length > 0 && !selectedVillaId) setSelectedVillaId(data[0].id);
    }
  }, [selectedVillaId]);

  const loadPricing = useCallback(async (villaId: string) => {
    if (!villaId) return;
    setLoading(true);
    const data = await fetchPricingData(villaId);
    setSeasons(data.seasonPrices);
    setOverrides(data.overrides);
    setCleaningFee(data.cleaningFeeTRY);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadVillas();
  }, [loadVillas]);

  useEffect(() => {
    if (selectedVillaId) loadPricing(selectedVillaId);
  }, [selectedVillaId, loadPricing]);

  const handleAddSeason = async () => {
    if (!newSeasonName || !newSeasonStart || !newSeasonEnd || newSeasonPrice === '') {
      setStatusMessage('Lütfen tüm sezon alanlarını doldur.');
      return;
    }
    const result = await addSeasonPrice({
      villa_id: selectedVillaId,
      season_name: newSeasonName,
      start_date: newSeasonStart,
      end_date: newSeasonEnd,
      price_per_night_try: Number(newSeasonPrice),
      min_stay_days: Number(newSeasonMinStay) || 1,
    });
    if (result.success) {
      setNewSeasonName('');
      setNewSeasonStart('');
      setNewSeasonEnd('');
      setNewSeasonPrice('');
      setNewSeasonMinStay(3);
      loadPricing(selectedVillaId);
    } else {
      setStatusMessage(`Hata: ${result.error}`);
    }
  };

  const handleDeleteSeason = async (id: string) => {
    if (!confirm('Bu sezon fiyatını silmek istediğine emin misin?')) return;
    const result = await deleteSeasonPrice(id);
    if (!result.success) {
      setStatusMessage(`Silinemedi: ${result.error}`);
      return;
    }
    setStatusMessage(null);
    loadPricing(selectedVillaId);
  };

  const handleAddOverride = async () => {
    if (!newOverrideStart || !newOverrideEnd || newOverridePrice === '') {
      setStatusMessage('Lütfen başlangıç, bitiş tarihi ve fiyat gir.');
      return;
    }
    if (newOverrideEnd < newOverrideStart) {
      setStatusMessage('Bitiş tarihi, başlangıç tarihinden önce olamaz.');
      return;
    }

    // Başlangıçtan bitişe kadar (dahil) her gün için ayrı bir özel fiyat kaydı oluştur
    const dates: string[] = [];
    let cur = newOverrideStart;
    while (cur <= newOverrideEnd) {
      dates.push(cur);
      const [y, m, d] = cur.split('-').map(Number);
      cur = new Date(Date.UTC(y, m - 1, d + 1)).toISOString().slice(0, 10);
    }

    let failCount = 0;
    for (const date of dates) {
      const result = await upsertPriceOverride({
        villa_id: selectedVillaId,
        override_date: date,
        price_try: Number(newOverridePrice),
      });
      if (!result.success) failCount++;
    }

    if (failCount === 0) {
      setNewOverrideStart('');
      setNewOverrideEnd('');
      setNewOverridePrice('');
      setStatusMessage(null);
      loadPricing(selectedVillaId);
    } else {
      setStatusMessage(`${dates.length - failCount} gün eklendi, ${failCount} gün eklenemedi.`);
      loadPricing(selectedVillaId);
    }
  };

  const handleDeleteOverride = async (id: string) => {
    if (!confirm('Bu özel gün fiyatını silmek istediğine emin misin?')) return;
    const result = await deletePriceOverride(id);
    if (!result.success) {
      setStatusMessage(`Silinemedi: ${result.error}`);
      return;
    }
    setStatusMessage(null);
    loadPricing(selectedVillaId);
  };

  const handleSaveCleaningFee = async () => {
    const result = await saveCleaningFee(selectedVillaId, cleaningFee);
    setStatusMessage(result.success ? 'Temizlik ücreti kaydedildi.' : `Hata: ${result.error}`);
  };

  if (loading) return <p className="text-sm text-neutral-400">Yükleniyor...</p>;

  return (
    <div className="max-w-3xl space-y-10">
      {villas.length > 1 && (
        <select
          value={selectedVillaId}
          onChange={(e) => setSelectedVillaId(e.target.value)}
          className="text-xs bg-neutral-900 border border-neutral-700 rounded px-2 py-1"
        >
          {villas.map((v) => (
            <option key={v.id} value={v.id}>{v.name}</option>
          ))}
        </select>
      )}

      {statusMessage && (
        <p className="text-xs text-amber-400 bg-neutral-900 border border-neutral-800 rounded-lg px-3 py-2">
          {statusMessage}
        </p>
      )}

      {/* Temizlik Ücreti */}
      <section>
        <h2 className="font-semibold mb-3">Temizlik Ücreti</h2>
        <div className="flex items-center gap-3">
          <input
            type="number"
            min={0}
            value={cleaningFee}
            onChange={(e) => setCleaningFee(Number(e.target.value) || 0)}
            className="w-40 px-3 py-2 rounded-lg bg-neutral-800 border border-neutral-700 text-sm"
          />
          <span className="text-sm text-neutral-400">₺ (her rezervasyonda bir kez eklenir)</span>
          <button
            onClick={handleSaveCleaningFee}
            className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-neutral-950 font-semibold text-sm"
          >
            Kaydet
          </button>
        </div>
      </section>

      {/* Sezon Fiyatları */}
      <section>
        <h2 className="font-semibold mb-1">Sezon Fiyatları</h2>
        <p className="text-xs text-neutral-500 mb-4">
          Tarih aralığına göre gecelik fiyat. Bir tarih hiçbir sezona denk gelmiyorsa, o gece için fiyat gösterilmez.
        </p>

        <div className="space-y-2 mb-4">
          {seasons.length === 0 ? (
            <p className="text-xs text-neutral-600">Henüz sezon fiyatı eklenmedi.</p>
          ) : (
            seasons.map((s) => (
              <div key={s.id} className="flex items-center justify-between bg-neutral-900 border border-neutral-800 rounded-lg px-4 py-3 text-sm">
                <div>
                  <p className="font-semibold">{s.season_name}</p>
                  <p className="text-xs text-neutral-500">
                    {s.start_date} → {s.end_date} · min {s.min_stay_days} gece
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-bold text-amber-400">{formatTRY(s.price_per_night_try)} / gece</span>
                  <button
                    onClick={() => handleDeleteSeason(s.id)}
                    className="text-xs px-2.5 py-1 rounded bg-red-600 hover:bg-red-500 font-semibold"
                  >
                    Sil
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-4">
          <p className="text-xs font-semibold text-neutral-400 mb-3">Yeni Sezon Ekle</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-3">
            <input
              type="text"
              placeholder="Sezon adı (ör: Yüksek Sezon)"
              value={newSeasonName}
              onChange={(e) => setNewSeasonName(e.target.value)}
              className="col-span-2 sm:col-span-3 px-3 py-2 rounded-lg bg-neutral-800 border border-neutral-700 text-sm"
            />
            <div>
              <label className="block text-[10px] text-neutral-500 mb-1">Başlangıç</label>
              <input
                type="date"
                value={newSeasonStart}
                onChange={(e) => setNewSeasonStart(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-neutral-800 border border-neutral-700 text-sm"
              />
            </div>
            <div>
              <label className="block text-[10px] text-neutral-500 mb-1">Bitiş</label>
              <input
                type="date"
                value={newSeasonEnd}
                onChange={(e) => setNewSeasonEnd(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-neutral-800 border border-neutral-700 text-sm"
              />
            </div>
            <div>
              <label className="block text-[10px] text-neutral-500 mb-1">Gecelik Fiyat (₺)</label>
              <input
                type="number"
                min={0}
                value={newSeasonPrice}
                onChange={(e) => setNewSeasonPrice(e.target.value ? Number(e.target.value) : '')}
                className="w-full px-3 py-2 rounded-lg bg-neutral-800 border border-neutral-700 text-sm"
              />
            </div>
            <div>
              <label className="block text-[10px] text-neutral-500 mb-1">Min. Konaklama (gece)</label>
              <input
                type="number"
                min={1}
                value={newSeasonMinStay}
                onChange={(e) => setNewSeasonMinStay(e.target.value ? Number(e.target.value) : '')}
                className="w-full px-3 py-2 rounded-lg bg-neutral-800 border border-neutral-700 text-sm"
              />
            </div>
          </div>
          <button
            onClick={handleAddSeason}
            className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-neutral-950 font-semibold text-sm"
          >
            Sezon Ekle
          </button>
        </div>
      </section>

      {/* Gün Bazlı Özel Fiyatlar */}
      <section>
        <h2 className="font-semibold mb-1">Güne Özel Fiyat</h2>
        <p className="text-xs text-neutral-500 mb-4">
          Bir tarih aralığını (ör. bayram, yılbaşı haftası) sezon fiyatından bağımsız, özel bir gecelik fiyatla işaretle. Bu, sezon fiyatını geçersiz kılar ve takvimde farklı bir renkle gösterilir.
        </p>

        <div className="space-y-2 mb-4">
          {overrides.length === 0 ? (
            <p className="text-xs text-neutral-600">Henüz özel gün fiyatı eklenmedi.</p>
          ) : (
            overrides.map((o) => (
              <div key={o.id} className="flex items-center justify-between bg-neutral-900 border border-neutral-800 rounded-lg px-4 py-3 text-sm">
                <span>{o.override_date}</span>
                <div className="flex items-center gap-3">
                  <span className="font-bold text-amber-400">{formatTRY(o.price_try)}</span>
                  <button
                    onClick={() => handleDeleteOverride(o.id)}
                    className="text-xs px-2.5 py-1 rounded bg-red-600 hover:bg-red-500 font-semibold"
                  >
                    Sil
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-4 flex flex-wrap items-end gap-3">
          <div>
            <label className="block text-[10px] text-neutral-500 mb-1">Başlangıç Tarihi</label>
            <input
              type="date"
              value={newOverrideStart}
              onChange={(e) => setNewOverrideStart(e.target.value)}
              className="px-3 py-2 rounded-lg bg-neutral-800 border border-neutral-700 text-sm"
            />
          </div>
          <div>
            <label className="block text-[10px] text-neutral-500 mb-1">Bitiş Tarihi</label>
            <input
              type="date"
              value={newOverrideEnd}
              onChange={(e) => setNewOverrideEnd(e.target.value)}
              className="px-3 py-2 rounded-lg bg-neutral-800 border border-neutral-700 text-sm"
            />
          </div>
          <div>
            <label className="block text-[10px] text-neutral-500 mb-1">Fiyat (₺ / gece)</label>
            <input
              type="number"
              min={0}
              value={newOverridePrice}
              onChange={(e) => setNewOverridePrice(e.target.value ? Number(e.target.value) : '')}
              className="w-32 px-3 py-2 rounded-lg bg-neutral-800 border border-neutral-700 text-sm"
            />
          </div>
          <button
            onClick={handleAddOverride}
            className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-neutral-950 font-semibold text-sm"
          >
            Ekle
          </button>
        </div>
      </section>
    </div>
  );
};
