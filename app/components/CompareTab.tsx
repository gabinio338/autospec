'use client';

import { useState } from 'react';
import { Scale, Trophy, AlertCircle, Loader2, Shield, Wrench, TrendingUp } from 'lucide-react';

export default function CompareTab() {
  const [carA, setCarA] = useState('');
  const [carB, setCarB] = useState('');
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleCompare = async () => {
    if (!carA.trim() || !carB.trim()) return;
    setLoading(true);
    setError('');
    setData(null);

    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'compare', input: carA, inputB: carB }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'შეცდომა შედარებისას');
      setData(json.result);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl md:text-4xl font-semibold tracking-tight text-zinc-900 dark:text-white">
          ორი ავტომობილის შედარება.
        </h1>
        <p className="text-zinc-600 dark:text-zinc-400 text-sm">
          ჩასვით ორი მოდელი ან განცხადების ბმული, რომ შეადაროთ გამძლეობა, სერვისი და ლიკვიდურობა.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white dark:bg-[#111114] border border-zinc-200 dark:border-white/[0.08] rounded-2xl p-4 space-y-2 shadow-sm">
          <label className="text-xs font-medium uppercase tracking-wider text-zinc-500">
            ავტომობილი A
          </label>
          <input
            type="text"
            value={carA}
            onChange={(e) => setCarA(e.target.value)}
            placeholder="მაგ: Toyota Camry 2020 Hybrid ან ბმული"
            className="w-full bg-zinc-50 dark:bg-[#09090b] border border-zinc-200 dark:border-white/[0.08] rounded-xl px-4 py-3 text-sm text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-600 focus:outline-none"
          />
        </div>

        <div className="bg-white dark:bg-[#111114] border border-zinc-200 dark:border-white/[0.08] rounded-2xl p-4 space-y-2 shadow-sm">
          <label className="text-xs font-medium uppercase tracking-wider text-zinc-500">
            ავტომობილი B
          </label>
          <input
            type="text"
            value={carB}
            onChange={(e) => setCarB(e.target.value)}
            placeholder="მაგ: Honda Accord 2020 1.5T ან ბმული"
            className="w-full bg-zinc-50 dark:bg-[#09090b] border border-zinc-200 dark:border-white/[0.08] rounded-xl px-4 py-3 text-sm text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-600 focus:outline-none"
          />
        </div>
      </div>

      <button
        onClick={handleCompare}
        disabled={loading || !carA.trim() || !carB.trim()}
        className="w-full md:w-auto px-8 py-3.5 bg-zinc-900 text-white dark:bg-white dark:text-black hover:opacity-90 disabled:opacity-40 font-medium text-sm rounded-xl flex items-center justify-center gap-2 transition cursor-pointer"
      >
        {loading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>მიმდინარეობს შედარება</span>
          </>
        ) : (
          <>
            <Scale className="w-4 h-4" />
            <span>შედარების დაწყება</span>
          </>
        )}
      </button>

      {error && (
        <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-500 text-sm flex items-center gap-3">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {data && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white dark:bg-[#111114] border border-zinc-200 dark:border-white/[0.08] rounded-2xl p-6 flex items-center justify-between">
              <div>
                <div className="text-xs text-zinc-500 uppercase">ვარიანტი A</div>
                <div className="text-lg font-semibold text-zinc-900 dark:text-white mt-1">{data.carAName}</div>
              </div>
              <div className="text-2xl font-bold text-zinc-900 dark:text-white">{data.carAScore} / 10</div>
            </div>

            <div className="bg-white dark:bg-[#111114] border border-zinc-200 dark:border-white/[0.08] rounded-2xl p-6 flex items-center justify-between">
              <div>
                <div className="text-xs text-zinc-500 uppercase">ვარიანტი B</div>
                <div className="text-lg font-semibold text-zinc-900 dark:text-white mt-1">{data.carBName}</div>
              </div>
              <div className="text-2xl font-bold text-zinc-900 dark:text-white">{data.carBScore} / 10</div>
            </div>
          </div>

          <div className="bg-emerald-500/10 border border-emerald-500/25 rounded-2xl p-6 space-y-2">
            <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              <Trophy className="w-4 h-4" />
              <span>რეკომენდებული არჩევანი: {data.winner}</span>
            </div>
            <p className="text-zinc-800 dark:text-zinc-200 text-sm leading-relaxed">{data.winnerReason}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white dark:bg-[#111114] border border-zinc-200 dark:border-white/[0.08] rounded-2xl p-5 space-y-2">
              <div className="flex items-center gap-2 text-xs uppercase text-zinc-500 font-medium">
                <Shield className="w-4 h-4" />
                <span>გამძლეობა</span>
              </div>
              <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">{data.reliabilityComparison}</p>
            </div>

            <div className="bg-white dark:bg-[#111114] border border-zinc-200 dark:border-white/[0.08] rounded-2xl p-5 space-y-2">
              <div className="flex items-center gap-2 text-xs uppercase text-zinc-500 font-medium">
                <Wrench className="w-4 h-4" />
                <span>სერვისი და ნაწილები</span>
              </div>
              <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">{data.maintenanceComparison}</p>
            </div>

            <div className="bg-white dark:bg-[#111114] border border-zinc-200 dark:border-white/[0.08] rounded-2xl p-5 space-y-2">
              <div className="flex items-center gap-2 text-xs uppercase text-zinc-500 font-medium">
                <TrendingUp className="w-4 h-4" />
                <span>ლიკვიდურობა</span>
              </div>
              <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">{data.resaleComparison}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
