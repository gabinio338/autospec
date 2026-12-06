'use client';

import { useState } from 'react';
import { X, Loader2 } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (user: any) => void;
}

export function AuthModal({ isOpen, onClose, onSuccess }: AuthModalProps) {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const handleGoogleLogin = async () => {
    setErrorMsg('');
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.origin },
    });
    if (error) setErrorMsg(error.message);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');

    try {
      if (isRegister) {
        const { data, error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        if (data.user) {
          onSuccess(data.user);
          onClose();
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        if (data.user) {
          onSuccess(data.user);
          onClose();
        }
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'ავტორიზაციის შეცდომა');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white dark:bg-[#111114] border border-zinc-200 dark:border-white/[0.1] rounded-2xl w-full max-w-md p-6 md:p-8 space-y-5 relative shadow-2xl">
        <button
          onClick={() => { onClose(); setErrorMsg(''); }}
          className="absolute top-5 right-5 text-zinc-400 hover:text-zinc-900 dark:hover:text-white cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="space-y-1">
          <h2 className="text-2xl font-semibold text-zinc-900 dark:text-white">
            {isRegister ? 'ანგარიშის შექმნა' : 'სისტემაში შესვლა'}
          </h2>
          <p className="text-xs text-zinc-500">შედით მონაცემების ბაზაში შესანახად</p>
        </div>

        <button
          type="button"
          onClick={handleGoogleLogin}
          className="w-full py-3 px-4 rounded-xl border border-zinc-200 dark:border-white/[0.12] bg-zinc-50 dark:bg-white/[0.03] hover:bg-zinc-100 dark:hover:bg-white/[0.07] text-zinc-900 dark:text-white font-medium text-sm flex items-center justify-center gap-3 transition cursor-pointer"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z" />
            <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z" />
            <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z" />
            <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z" />
          </svg>
          <span>Continue with Google</span>
        </button>

        <div className="flex items-center gap-3 text-xs text-zinc-400">
          <div className="flex-1 h-px bg-zinc-200 dark:bg-white/[0.08]" />
          <span>ან ელფოსტით</span>
          <div className="flex-1 h-px bg-zinc-200 dark:bg-white/[0.08]" />
        </div>

        {errorMsg && <div className="p-3 rounded-xl bg-rose-500/10 text-rose-500 text-xs">{errorMsg}</div>}

        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="ელფოსტა (name@example.com)"
            className="w-full bg-zinc-50 dark:bg-[#09090b] border border-zinc-200 dark:border-white/[0.1] rounded-xl px-4 py-3 text-sm text-zinc-900 dark:text-white focus:outline-none"
          />
          <input
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="პაროლი (მინ. 6 სიმბოლო)"
            className="w-full bg-zinc-50 dark:bg-[#09090b] border border-zinc-200 dark:border-white/[0.1] rounded-xl px-4 py-3 text-sm text-zinc-900 dark:text-white focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-zinc-900 text-white dark:bg-white dark:text-black font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>{isRegister ? 'რეგისტრაცია' : 'შესვლა'}</span>
          </button>
        </form>

        <div className="text-center text-xs text-zinc-500">
          {isRegister ? 'უკვე გაქვთ ანგარიში?' : 'არ გაქვთ ანგარიში?'}{' '}
          <button
            onClick={() => { setIsRegister(!isRegister); setErrorMsg(''); }}
            className="text-zinc-900 dark:text-white font-semibold underline cursor-pointer"
          >
            {isRegister ? 'შესვლა' : 'რეგისტრაცია'}
          </button>
        </div>
      </div>
    </div>
  );
}
