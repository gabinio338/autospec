'use client';

import { Heart, Trash2, Clock, ArrowUpRight } from 'lucide-react';

export interface SavedAudit {
  id: string;
  carTitle: string;
  score: number;
  verdictBadge: string;
  specsSummary: string;
  date: string;
  isFavorite: boolean;
  fullData: any;
}

interface LibraryTabProps {
  mode: 'history' | 'favorites';
  items: SavedAudit[];
  onToggleFav: (id: string) => void;
  onDelete: (id: string) => void;
  onOpenAudit: (item: SavedAudit) => void;
  onSwitchMode?: (m: 'history' | 'favorites') => void;
}

export default function LibraryTab({
  mode, items, onToggleFav, onDelete, onOpenAudit, onSwitchMode,
}: LibraryTabProps) {
  const filtered = mode === 'favorites' ? items.filter((i) => i.isFavorite) : items;

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-3xl md:text-4xl font-semibold tracking-tight text-zinc-900 dark:text-white">
            {mode === 'favorites' ? 'რჩეული ავტომობილები.' : 'შემოწმების ისტორია.'}
          </h1>
          <p className="text-zinc-600 dark:text-zinc-400 text-sm">
            {mode === 'favorites'
              ? 'თქვენ მიერ შენახული საუკეთესო ვარიანტები ერთ სივრცეში.'
              : 'ყველა ბოლოს შემოწმებული ავტომობილის არქივი.'}
          </p>
        </div>

        {onSwitchMode && (
          <button
            onClick={() => onSwitchMode(mode === 'history' ? 'favorites' : 'history')}
            className="px-4 py-2 rounded-xl bg-zinc-900 text-white dark:bg-white dark:text-black text-xs font-medium flex items-center gap-1.5 self-start cursor-pointer"
          >
            <Heart className="w-3.5 h-3.5" />
            <span>{mode === 'history' ? 'რჩეულებში გადასვლა' : 'ისტორიაში დაბრუნება'}</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white dark:bg-[#111114] border border-zinc-200 dark:border-white/[0.08] rounded-2xl p-12 text-center space-y-2">
          <p className="text-zinc-500 text-sm">
            {mode === 'favorites'
              ? 'რჩეულების სია ჯერ ცარიელია. აუდიტის შემდეგ დააჭირეთ გულის ღილაკს.'
              : 'შემოწმების ისტორია ჯერ ცარიელია.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="bg-white dark:bg-[#111114] border border-zinc-200 dark:border-white/[0.08] rounded-2xl p-6 flex flex-col justify-between gap-4 hover:border-zinc-400 dark:hover:border-white/20 transition"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] px-2.5 py-0.5 rounded-md bg-zinc-100 dark:bg-white/[0.06] text-zinc-700 dark:text-zinc-300 font-medium">
                    {item.verdictBadge}
                  </span>
                  <span className="text-sm font-bold text-emerald-500">{item.score} / 10</span>
                </div>
                <h3 className="text-lg font-semibold text-zinc-900 dark:text-white">{item.carTitle}</h3>
                <p className="text-xs text-zinc-500 line-clamp-2">{item.specsSummary}</p>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-zinc-100 dark:border-white/[0.06]">
                <span className="text-[11px] text-zinc-400 flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {item.date}
                </span>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onToggleFav(item.id)}
                    className={`p-2 rounded-lg border transition cursor-pointer ${
                      item.isFavorite
                        ? 'border-rose-500/30 bg-rose-500/10 text-rose-500'
                        : 'border-zinc-200 dark:border-white/[0.08] text-zinc-400 hover:text-rose-500'
                    }`}
                  >
                    <Heart className="w-4 h-4 fill-current" />
                  </button>
                  <button
                    onClick={() => onDelete(item.id)}
                    className="p-2 rounded-lg border border-zinc-200 dark:border-white/[0.08] text-zinc-400 hover:text-rose-500 transition cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => onOpenAudit(item)}
                    className="px-3 py-1.5 rounded-lg bg-zinc-900 text-white dark:bg-white dark:text-black text-xs font-medium flex items-center gap-1 cursor-pointer"
                  >
                    <span>ნახვა</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
