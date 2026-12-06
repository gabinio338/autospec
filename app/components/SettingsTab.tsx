'use client';

import {
  Sun, Moon, Trash2, LogOut, User, CreditCard,
  Receipt, XCircle, RotateCcw, ShieldCheck, Check,
} from 'lucide-react';

const ADMIN_EMAIL = 'alcybercode@gmail.com';

interface SettingsTabProps {
  theme: 'dark' | 'light';
  onToggleTheme: (t: 'dark' | 'light') => void;
  userEmail: string | null;
  currentPlan: string;
  planExpiresAt?: string | null;
  isCanceled?: boolean;
  onCancelPlan?: () => void;
  onResumePlan?: () => void;
  transactions?: any[];
  pendingPayments?: any[];
  onApprovePayment?: (payment: any) => void;
  onOpenAuth: () => void;
  onLogout: () => void;
  onClearHistory: () => void;
}

export function SettingsTab({
  theme, onToggleTheme, userEmail, currentPlan,
  planExpiresAt, isCanceled, onCancelPlan, onResumePlan,
  transactions = [], pendingPayments = [], onApprovePayment,
  onOpenAuth, onLogout, onClearHistory,
}: SettingsTabProps) {
  const isPaidPlan = currentPlan === 'pro' || currentPlan === 'ultra';
  const isAdmin = userEmail?.toLowerCase() === ADMIN_EMAIL.toLowerCase();

  return (
    <div className="space-y-8 max-w-2xl">
      <div className="space-y-2">
        <h1 className="text-3xl md:text-4xl font-semibold tracking-tight text-zinc-900 dark:text-white">
          პარამეტრები.
        </h1>
        <p className="text-zinc-600 dark:text-zinc-400 text-sm">
          ანგარიშის, გამოწერისა და ინტერფეისის მართვა.
        </p>
      </div>

      {/* Admin Panel (Visible ONLY for you) */}
      {isAdmin && (
        <div className="bg-emerald-500/5 border border-emerald-500/30 rounded-2xl p-6 space-y-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              <ShieldCheck className="w-4 h-4" />
              <span>ადმინ-პანელი: შემოსული გადმორიცხვები</span>
            </div>
            <span className="text-xs font-bold text-emerald-500">{pendingPayments.length} მოთხოვნა</span>
          </div>

          {pendingPayments.length === 0 ? (
            <p className="text-xs text-zinc-500">დასადასტურებელი გადმორიცხვები ამჟამად არ არის.</p>
          ) : (
            <div className="space-y-2.5">
              {pendingPayments.map((p: any) => (
                <div
                  key={p.id}
                  className="p-3.5 rounded-xl bg-white dark:bg-[#09090b] border border-zinc-200 dark:border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                >
                  <div className="space-y-0.5">
                    <div className="font-semibold text-zinc-900 dark:text-white">
                      {p.user_email || 'მომხმარებელი'} · <span className="uppercase text-emerald-500">{p.plan}</span> ({p.amount})
                    </div>
                    <div className="text-zinc-500 font-mono">
                      დანიშნულების კოდი: <span className="font-bold text-amber-500">{p.reference_code}</span>
                    </div>
                  </div>
                  {onApprovePayment && (
                    <button
                      onClick={() => onApprovePayment(p)}
                      className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-semibold text-xs flex items-center gap-1.5 shrink-0 cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>დადასტურება</span>
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
      {/* Account & Subscription Management */}
      <div className="bg-white dark:bg-[#111114] border border-zinc-200 dark:border-white/[0.08] rounded-2xl p-6 space-y-5 shadow-sm">
        <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-zinc-500">
          <User className="w-4 h-4" />
          <span>მომხმარებლის ანგარიში და გამოწერა</span>
        </div>

        {userEmail ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="text-sm font-medium text-zinc-900 dark:text-white">{userEmail}</div>
                <div className="text-xs text-zinc-500 mt-0.5 uppercase">
                  აქტიური პაკეტი: <span className="font-semibold text-zinc-900 dark:text-white">{currentPlan}</span>
                </div>
              </div>
              <button
                onClick={onLogout}
                className="px-4 py-2 rounded-xl border border-zinc-200 dark:border-white/[0.1] text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-white/[0.05] flex items-center gap-2 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>გასვლა</span>
              </button>
            </div>

            {isPaidPlan && (
              <div className="pt-4 border-t border-zinc-100 dark:border-white/[0.06] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-0.5">
                  {isCanceled ? (
                    <>
                      <div className="text-xs font-semibold text-amber-500">
                        გამოწერა გაუქმებულია (ავტომატური განახლება გამორთულია)
                      </div>
                      <div className="text-[11px] text-zinc-500">
                        პაკეტი სრულად ხელმისაწვდომი გექნებათ {planExpiresAt || 'თვის ბოლომდე'}-მდე.
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="text-xs font-medium text-emerald-500">
                        აქტიური გამოწერა (მოქმედებს {planExpiresAt || '30 დღე'}-მდე)
                      </div>
                      <div className="text-[11px] text-zinc-500">
                        გაუქმების შემთხვევაში პაკეტი შეგინარჩუნდებათ გადახდილი ვადის ბოლომდე.
                      </div>
                    </>
                  )}
                </div>

                {isCanceled ? (
                  onResumePlan && (
                    <button
                      onClick={onResumePlan}
                      className="px-3.5 py-2 rounded-xl bg-zinc-900 text-white dark:bg-white dark:text-black text-xs font-semibold flex items-center gap-1.5 shrink-0 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>განახლების აღდგენა</span>
                    </button>
                  )
                ) : (
                  onCancelPlan && (
                    <button
                      onClick={onCancelPlan}
                      className="px-3.5 py-2 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-500 hover:bg-rose-500/20 text-xs font-medium flex items-center gap-1.5 shrink-0 cursor-pointer"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>გამოწერის გაუქმება</span>
                    </button>
                  )
                )}
              </div>
            )}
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

      {/* Billing & Receipts */}
      <div className="bg-white dark:bg-[#111114] border border-zinc-200 dark:border-white/[0.08] rounded-2xl p-6 space-y-4 shadow-sm">
        <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-zinc-500">
          <Receipt className="w-4 h-4" />
          <span>გადახდების ისტორია და ქვითრები</span>
        </div>

        {transactions.length === 0 ? (
          <p className="text-xs text-zinc-500">გადახდილი ტრანზაქციები ჯერ არ ფიქსირდება.</p>
        ) : (
          <div className="space-y-2.5">
            {transactions.map((t: any, idx: number) => (
              <div
                key={idx}
                className="p-3.5 rounded-xl bg-zinc-50 dark:bg-[#09090b] border border-zinc-200 dark:border-white/[0.06] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
              >
                <div className="space-y-0.5">
                  <div className="font-semibold text-zinc-900 dark:text-white flex items-center gap-2">
                    <CreditCard className="w-3.5 h-3.5 text-emerald-500" />
                    <span>{t.planName}</span>
                    <span className="font-mono text-[11px] text-zinc-400">({t.id})</span>
                  </div>
                  <div className="text-zinc-500">
                    თარიღი: {t.date} · მოქმედებს: {t.expiresAt}-მდე
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-medium">
                    {t.status}
                  </span>
                  <span className="font-bold text-zinc-900 dark:text-white text-sm">{t.amount}</span>
                </div>
              </div>
            ))}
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
