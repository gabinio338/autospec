'use client';

import { Sun, Moon, Trash2, LogOut, User } from 'lucide-react';

interface SettingsTabProps {
  theme: 'dark' | 'light';
  onToggleTheme: (t: 'dark' | 'light') => void;
  userEmail: string | null;
  currentPlan?: string;
  onOpenAuth: () => void;
  onLogout: () => void;
  onClearHistory: () => void;
}

export function SettingsTab({
  theme, onToggleTheme, userEmail,
  onOpenAuth, onLogout, onClearHistory,
}: SettingsTabProps) {
  return (
    <div className="space-y-8 max-w-2xl">
      <div className="space-y-2">
        <h1 className="text-3xl md:text-4xl font-semibold tracking-tight text-zinc-900 dark:text-white">
          პარამეტრები.
        </h1>
        <p className="text-zinc-600 dark:text-zinc-400 text-sm">
          ანგარიშისა და ინტერფეისის მართვა.
        </p>
      </div>

      {/* Account */}
      <div className="bg-white dark:bg-[#111114] border border-zinc-200 dark:border-white/[0.08] rounded-2xl p-6 space-y-4 shadow-sm">
        <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-zinc-500">
          <User className="w-4 h-4" />
          <span>მომხმარებლის ანგარიში</span>
        </div>

        {userEmail ? (
          <div className="flex items-center justify-between gap-4">
            <div>
              <div className="text-sm font-medium text-zinc-900 dark:text-white">{userEmail}</div>
              <div className="text-xs text-emerald-500 mt-0.5">სრული წვდომა აქტიურია</div>
            </div>
            <button
              onClick={onLogout}
              className="px-4 py-2 rounded-xl border border-zinc-200 dark:border-white/[0.1] text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-white/[0.05] flex items-center gap-2 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>გასვლა</span>
            </button>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-4">
            <div className="text-sm text-zinc-600 dark:text-zinc-400">თქვენ არ ხართ შესული სისტემაში.</div>
            <button
              onClick={onOpenAuth}
              className="px-4 py-2 rounded-xl bg-zinc-900 text-white dark:bg-white dark:text-black text-xs font-semibold cursor-pointer"
            >
              შესვლა / რეგისტრაცია
            </button>
          </div>
        )}
      </div>

      {/* Theme */}
      <div className="bg-white dark:bg-[#111114] border border-zinc-200 dark:border-white/[0.08] rounded-2xl p-6 flex items-center justify-between shadow-sm">
        <div>
          <div className="text-sm font-medium text-zinc-900 dark:text-white">ინტერფეისის თემა</div>
          <div className="text-xs text-zinc-500 mt-0.5">აირჩიეთ ღია ან მუქი რეჟიმი</div>
        </div>
        <div className="flex items-center gap-1 bg-zinc-100 dark:bg-[#09090b] p-1 rounded-xl border border-zinc-200 dark:border-white/[0.08]">
          <button
            onClick={() => onToggleTheme('light')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 cursor-pointer ${
              theme === 'light' ? 'bg-white text-black shadow-sm' : 'text-zinc-500'
            }`}
          >
            <Sun className="w-3.5 h-3.5" />
            <span>ღია</span>
          </button>
          <button
            onClick={() => onToggleTheme('dark')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 cursor-pointer ${
              theme === 'dark' ? 'bg-zinc-800 text-white shadow-sm' : 'text-zinc-500'
            }`}
          >
            <Moon className="w-3.5 h-3.5" />
            <span>მუქი</span>
          </button>
        </div>
      </div>

      {/* Clear data */}
      <div className="bg-white dark:bg-[#111114] border border-zinc-200 dark:border-white/[0.08] rounded-2xl p-6 flex items-center justify-between shadow-sm">
        <div>
          <div className="text-sm font-medium text-zinc-900 dark:text-white">მონაცემების გასუფთავება</div>
          <div className="text-xs text-zinc-500 mt-0.5">შემოწმების ისტორიისა და რჩეულების წაშლა</div>
        </div>
        <button
          onClick={onClearHistory}
          className="px-4 py-2 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-500 text-xs font-medium hover:bg-rose-500/20 flex items-center gap-2 cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>გასუფთავება</span>
        </button>
      </div>
    </div>
  );
}
