'use client';

import { useState, useEffect } from 'react';
import { ArrowUpRight, AlertCircle, Loader2, Hash, Heart, Check } from 'lucide-react';
import AuditResults from './AuditResults';

interface AuditTabProps {
  onSaveAudit: (result: any) => string;
  onToggleFav: (id: string) => void;
  onGoToFavorites: () => void;
  externalData?: { id: string; data: any; isFavorite: boolean } | null;
}

export default function AuditTab({
  onSaveAudit, onToggleFav, onGoToFavorites, externalData,
}: AuditTabProps) {
  const [input, setInput] = useState('');
  const [vin, setVin] = useState('');
  const [data, setData] = useState<any>(null);
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [isFav, setIsFav] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (externalData) {
      setData(externalData.data);
      setCurrentId(externalData.id);
      setIsFav(externalData.isFavorite);
    }
  }, [externalData]);

  const handleAudit = async () => {
    if (!input.trim() && !vin.trim()) return;

    setLoading(true);
    setError('');
    setData(null);

    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'audit', input, vin }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'შეცდომა');
      setData(json.result);
      const newId = onSaveAudit(json.result);
      setCurrentId(newId);
      setIsFav(false);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleFavClick = () => {
    if (!currentId) return;
    onToggleFav(currentId);
    setIsFav(!isFav);
  };

  return (
    <div className="space-y-8">
      <div className="space-y-3 max-w-2xl">
        <h1 className="text-3xl md:text-5xl font-semibold tracking-tight text-zinc-900 dark:text-white leading-[1.15]">
          ავტომობილის ტექნიკური და საბაზრო აუდიტი.
        </h1>
        <p className="text-zinc-600 dark:text-zinc-400 text-sm md:text-base leading-relaxed">
          ჩააკოპირეთ განცხადების ბმული (MyAuto, Copart, IAAI), მოდელი და სურვილისამებრ 17-ნიშნა VIN კოდი.
        </p>
      </div>

      <div className="bg-white dark:bg-[#111114] border border-zinc-200 dark:border-white/[0.08] rounded-2xl p-2 shadow-lg dark:shadow-2xl space-y-2">
        <div className="flex flex-col md:flex-row gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAudit()}
            placeholder="https://myauto.ge... ან Toyota Camry 2021 Hybrid"
            className="flex-1 bg-transparent px-4 py-3 text-sm md:text-base text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-600 focus:outline-none"
          />

          <div className="flex items-center gap-2 border-t md:border-t-0 md:border-l border-zinc-200 dark:border-white/[0.08] pt-2 md:pt-0 md:pl-3 px-2 md:w-64">
            <Hash className="w-4 h-4 text-zinc-400 shrink-0" />
            <input
              type="text"
              maxLength={17}
              value={vin}
              onChange={(e) => setVin(e.target.value.toUpperCase())}
              onKeyDown={(e) => e.key === 'Enter' && handleAudit()}
              placeholder="VIN კოდი (17 სიმბოლო)"
              className="w-full bg-transparent py-2.5 text-xs md:text-sm font-mono uppercase text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-600 focus:outline-none"
            />
          </div>

          <button
            onClick={handleAudit}
            disabled={loading || (!input.trim() && !vin.trim())}
            className="px-6 py-3.5 bg-zinc-900 text-white dark:bg-white dark:text-black hover:opacity-90 disabled:opacity-40 font-medium text-sm rounded-xl flex items-center justify-center gap-2 transition cursor-pointer shrink-0"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>მუშავდება</span>
              </>
            ) : (
              <>
                <span>შემოწმება</span>
                <ArrowUpRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-500 text-sm flex items-center gap-3">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {data && (
        <div className="space-y-4">
          <div className="flex justify-end gap-2">
            <button
              onClick={handleFavClick}
              className={`px-3.5 py-2 rounded-xl border text-xs font-medium flex items-center gap-1.5 transition cursor-pointer ${
                isFav
                  ? 'bg-rose-500/10 border-rose-500/30 text-rose-500'
                  : 'bg-white dark:bg-[#111114] border-zinc-200 dark:border-white/[0.08] text-zinc-600 dark:text-zinc-300'
              }`}
            >
              {isFav ? <Check className="w-3.5 h-3.5" /> : <Heart className="w-3.5 h-3.5" />}
              <span>{isFav ? 'რჩეულებშია' : 'რჩეულებში დამატება'}</span>
            </button>
            {isFav && (
              <button
                onClick={onGoToFavorites}
                className="px-3.5 py-2 rounded-xl bg-zinc-900 text-white dark:bg-white dark:text-black text-xs font-medium cursor-pointer"
              >
                რჩეულების ნახვა
              </button>
            )}
          </div>
          <AuditResults data={data} />
        </div>
      )}
    </div>
  );
}
