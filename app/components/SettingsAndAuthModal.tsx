'use client';

import { useState } from 'react';
import { X, Sun, Moon, LogOut, User, Loader2 } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface SettingsTabProps {
  theme: 'dark' | 'light';
  onToggleTheme: (t: 'dark' | 'light') => void;
  userEmail: string | null;
  currentPlan: string;
  onOpenAuth: () => void;
  onLogout: () => void;
  onClearHistory: () => void;
}

export function SettingsTab({
  theme, onToggleTheme, userEmail, currentPlan,
  onOpenAuth, onLogout, onClearHistory,
}: SettingsTabProps) {
  return (
    <div className="space-y-8 max-w-2xl">
      <div className="space-y-2">
        <h1 className="text-3xl md:text-4xl font-semibold tracking-tight text-zinc-900 dark:text-white">
          პარამეტრები.
        </h1>
        <p className="text-zinc-600 dark:text-zinc-400 text-sm">
          მართეთ ინტერფეისის თემა, ანგარიში და შენახული მონაცემები.
        </p>
      </div>

      <div className="bg-white dark:bg-[#111114] border border-zinc-200 dark:border-white/[0.08] rounded-2xl p-6 flex items-center justify-between">
        <div>
          <div className="text-sm font-semibold text-zinc-900 dark:text-white">ინტერფეისის თემა</div>
          <div className="text-xs text-zinc-500 mt-0.5">აირჩიეთ ღია (White) ან მუქი (Dark) რეჟიმი</div>
        </div>
        <div className="flex items-center bg-zinc-100 dark:bg-[#09090b] p-1 rounded-xl border border-zinc-200 dark:border-white/[0.08]">
          <button
            onClick={() => onToggleTheme('light')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition cursor-pointer ${
              theme === 'light' ? 'bg-white text-black shadow-sm' : 'text-zinc-400'
            }`}
          >
            <Sun className="w-3.5 h-3.5" />
            <span>White</span>
          </button>
          <button
            onClick={() => onToggleTheme('dark')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition cursor-pointer ${
              theme === 'dark' ? 'bg-zinc-800 text-white' : 'text-zinc-500'
            }`}
          >
            <Moon className="w-3.5 h-3.5" />
            <span>Dark</span>
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-[#111114] border border-zinc-200 dark:border-white/[0.08] rounded-2xl p-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-zinc-100 dark:bg-white/[0.06] flex items-center justify-center">
            <User className="w-5 h-5 text-zinc-600 dark:text-zinc-300" />
          </div>
          <div>
            <div className="text-sm font-semibold text-zinc-900 dark:text-white">
              {userEmail || 'სტუმრის რეჟიმი'}
            </div>
            <div className="text-xs text-zinc-500 uppercase mt-0.5">პაკეტი: {currentPlan}</div>
          </div>
        </div>

        {userEmail ? (
          <button
            onClick={onLogout}
            className="px-4 py-2 rounded-xl border border-rose-500/30 text-rose-500 text-xs font-medium flex items-center gap-1.5 hover:bg-rose-500/10 transition cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>გასვლა</span>
          </button>
        ) : (
          <button
            onClick={onOpenAuth}
            className="px-4 py-2 rounded-xl bg-zinc-900 text-white dark:bg-white dark:text-black text-xs font-medium cursor-pointer"
          >
            შესვლა / რეგისტრაცია
          </button>
        )}
      </div>

      <div className="bg-white dark:bg-[#111114] border border-zinc-200 dark:border-white/[0.08] rounded-2xl p-6 flex items-center justify-between">
        <div>
          <div className="text-sm font-semibold text-zinc-900 dark:text-white">მონაცემების გასუფთავება</div>
          <div className="text-xs text-zinc-500 mt-0.5">წაშალეთ შენახული ისტორია და ფავორიტები</div>
        </div>
        <button
          onClick={onClearHistory}
          className="px-4 py-2 rounded-xl border border-zinc-200 dark:border-white/[0.1] text-xs font-medium text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-white/[0.05] transition cursor-pointer"
        >
          ისტორიის წაშლა
        </button>
      </div>
    </div>
  );
}

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function AuthModal({ isOpen, onClose, onSuccess }: AuthModalProps) {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    setInfoMsg('');

    try {
      if (isRegister) {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: window.location.origin },
        });
        if (error) throw error;
        setInfoMsg('დადასტურების ბმული გამოგზავნილია თქვენს ელფოსტაზე. გახსენით მეილი და დააჭირეთ დადასტურებას.');
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        onSuccess();
        onClose();
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'ავტორიზაციის შეცდომა');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white dark:bg-[#111114] border border-zinc-200 dark:border-white/[0.1] rounded-2xl w-full max-w-md p-6 md:p-8 space-y-6 relative shadow-2xl">
        <button
          onClick={() => { onClose(); setErrorMsg(''); setInfoMsg(''); }}
          className="absolute top-5 right-5 text-zinc-400 hover:text-zinc-900 dark:hover:text-white cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="space-y-1.5">
          <h2 className="text-2xl font-semibold text-zinc-900 dark:text-white">
            {isRegister ? 'ანგარიშის შექმნა' : 'სისტემაში შესვლა'}
          </h2>
          <p className="text-xs text-zinc-500">
            {isRegister
              ? 'შექმენით ანგარიში მონაცემების ბაზაში შესანახად'
              : 'შეიყვანეთ თქვენი ელფოსტა და პაროლი'}
          </p>
        </div>

        {errorMsg && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-500 text-xs">
            {errorMsg}
          </div>
        )}

        {infoMsg && (
          <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-xs leading-relaxed">
            {infoMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-zinc-500">ელფოსტა</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full bg-zinc-50 dark:bg-[#09090b] border border-zinc-200 dark:border-white/[0.1] rounded-xl px-4 py-3 text-sm text-zinc-900 dark:text-white focus:outline-none"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-zinc-500">პაროლი (მინ. 6 სიმბოლო)</label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-zinc-50 dark:bg-[#09090b] border border-zinc-200 dark:border-white/[0.1] rounded-xl px-4 py-3 text-sm text-zinc-900 dark:text-white focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-zinc-900 text-white dark:bg-white dark:text-black font-semibold text-sm flex items-center justify-center gap-2 hover:opacity-90 transition cursor-pointer"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>{isRegister ? 'რეგისტრაცია' : 'შესვლა'}</span>
          </button>
        </form>

        <div className="text-center text-xs text-zinc-500">
          {isRegister ? 'უკვე გაქვთ ანგარიში?' : 'არ გაქვთ ანგარიში?'}{' '}
          <button
            onClick={() => { setIsRegister(!isRegister); setErrorMsg(''); setInfoMsg(''); }}
            className="text-zinc-900 dark:text-white font-semibold underline cursor-pointer"
          >
            {isRegister ? 'შესვლა' : 'რეგისტრაცია'}
          </button>
        </div>
      </div>
    </div>
  );
}
