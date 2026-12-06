'use client';

import { useState, useEffect } from 'react';
import {
  Scale, Calculator, FileSearch, History, Heart,
  CreditCard, Settings, Sun, Moon, User,
} from 'lucide-react';
import { supabase } from './lib/supabase';
import AuditTab from './components/AuditTab';
import CompareTab from './components/CompareTab';
import CustomsTab from './components/CustomsTab';
import PlansTab from './components/PlansTab';
import LibraryTab, { SavedAudit } from './components/LibraryTab';
import { SettingsTab } from './components/SettingsTab';
import { AuthModal } from './components/AuthModal';
import CheckoutModal from './components/CheckoutModal';

export default function Home() {
  const [activeTab, setActiveTab] = useState<'audit' | 'compare' | 'customs' | 'history' | 'favorites' | 'plans' | 'settings'>('audit');
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [user, setUser] = useState<any>(null);
  const [currentPlan, setCurrentPlan] = useState<string>('free');
  const [planExpiresAt, setPlanExpiresAt] = useState<string | null>(null);
  const [isCanceled, setIsCanceled] = useState<boolean>(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [checkoutPlan, setCheckoutPlan] = useState<string | null>(null);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [pendingPayments, setPendingPayments] = useState<any[]>([]);
  const [savedItems, setSavedItems] = useState<SavedAudit[]>([]);
  const [selectedAudit, setSelectedAudit] = useState<{ id: string; data: any; isFavorite: boolean } | null>(null);

  const loadUserData = async (currentUser: any) => {
    const localRaw = localStorage.getItem('autospec_history');
    const localItems: SavedAudit[] = localRaw ? JSON.parse(localRaw) : [];
    if (localItems.length > 0) setSavedItems(localItems);

    const localTx = localStorage.getItem('autospec_tx');
    if (localTx) setTransactions(JSON.parse(localTx));

    const localSubRaw = localStorage.getItem('autospec_sub');
    if (localSubRaw) {
      const sub = JSON.parse(localSubRaw);
      if (sub.expiresTimestamp && Date.now() > sub.expiresTimestamp) {
        setCurrentPlan('free');
        setPlanExpiresAt(null);
        setIsCanceled(false);
        localStorage.removeItem('autospec_sub');
      } else {
        if (sub.plan) setCurrentPlan(sub.plan);
        if (sub.expiresAt) setPlanExpiresAt(sub.expiresAt);
        setIsCanceled(Boolean(sub.isCanceled));
      }
    }

    if (!currentUser) {
      setCurrentPlan('free');
      return;
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('plan')
      .eq('id', currentUser.id)
      .single();

    if (profile?.plan && !localSubRaw) setCurrentPlan(profile.plan);

    if (currentUser.email?.toLowerCase() === 'alcybercode@gmail.com') {
      const { data: payList } = await supabase
        .from('payments')
        .select('*')
        .order('created_at', { ascending: false });
      if (payList) setPendingPayments(payList);
    }

    const { data: audits } = await supabase
      .from('audits')
      .select('*')
      .eq('user_id', currentUser.id)
      .order('created_at', { ascending: false });

    if (audits && audits.length > 0) {
      const mapped = audits.map((a: any) => ({
        id: a.id,
        carTitle: a.car_title,
        score: a.score,
        verdictBadge: a.verdict_badge,
        specsSummary: a.specs_summary,
        date: new Date(a.created_at).toLocaleDateString('ka-GE'),
        isFavorite: a.is_favorite,
        fullData: a.full_data,
      }));
      setSavedItems(mapped);
      localStorage.setItem('autospec_history', JSON.stringify(mapped));
    }
  };
  useEffect(() => {
    const storedTheme = localStorage.getItem('autospec_theme') as 'dark' | 'light' | null;
    if (storedTheme) setTheme(storedTheme);

    const localRaw = localStorage.getItem('autospec_history');
    if (localRaw) setSavedItems(JSON.parse(localRaw));

    const localTx = localStorage.getItem('autospec_tx');
    if (localTx) setTransactions(JSON.parse(localTx));

    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user);
      loadUserData(data.user);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      const u = session?.user ?? null;
      setUser(u);
      loadUserData(u);
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
    localStorage.setItem('autospec_theme', theme);
  }, [theme]);

  const saveAudit = (result: any) => {
    const tempId = Date.now().toString();
    const newItem: SavedAudit = {
      id: tempId,
      carTitle: result.carTitle,
      score: result.score,
      verdictBadge: result.verdictBadge,
      specsSummary: result.specsSummary,
      date: new Date().toLocaleDateString('ka-GE'),
      isFavorite: false,
      fullData: result,
    };

    const updatedLocal = [newItem, ...savedItems];
    setSavedItems(updatedLocal);
    localStorage.setItem('autospec_history', JSON.stringify(updatedLocal));

    if (user) {
      supabase
        .from('audits')
        .insert({
          user_id: user.id,
          car_title: result.carTitle,
          score: result.score,
          verdict_badge: result.verdictBadge,
          specs_summary: result.specsSummary,
          is_favorite: false,
          full_data: result,
        })
        .select()
        .single()
        .then(({ data }) => {
          if (data) {
            setSavedItems((prev) => {
              const synced = prev.map((item) => (item.id === tempId ? { ...item, id: data.id } : item));
              localStorage.setItem('autospec_history', JSON.stringify(synced));
              return synced;
            });
          }
        });
    }
    return tempId;
  };

  const toggleFav = async (id: string) => {
    const target = savedItems.find((i) => i.id === id);
    if (!target) return;
    const nextVal = !target.isFavorite;

    const updated = savedItems.map((item) =>
      item.id === id ? { ...item, isFavorite: nextVal } : item
    );
    setSavedItems(updated);
    localStorage.setItem('autospec_history', JSON.stringify(updated));

    if (user) {
      await supabase.from('audits').update({ is_favorite: nextVal }).eq('id', id);
    }
  };

  const deleteItem = async (id: string) => {
    const updated = savedItems.filter((item) => item.id !== id);
    setSavedItems(updated);
    localStorage.setItem('autospec_history', JSON.stringify(updated));

    if (user) {
      await supabase.from('audits').delete().eq('id', id);
    }
  };

  const handleSelectPlan = (plan: string) => {
    if (!user) {
      setAuthOpen(true);
      return;
    }
    if (plan === 'free') {
      confirmPlanUpdate('free');
      return;
    }
    setCheckoutPlan(plan);
  };

  const confirmPlanUpdate = async (plan: string, transaction?: any) => {
    setCurrentPlan(plan);
    setIsCanceled(false);

    if (plan === 'free') {
      setPlanExpiresAt(null);
      localStorage.removeItem('autospec_sub');
    } else {
      const expiresTs = Date.now() + 30 * 24 * 60 * 60 * 1000;
      const expStr = transaction?.expiresAt || new Date(expiresTs).toLocaleDateString('ka-GE');
      setPlanExpiresAt(expStr);
      localStorage.setItem(
        'autospec_sub',
        JSON.stringify({ plan, expiresAt: expStr, expiresTimestamp: expiresTs, isCanceled: false })
      );
    }

    if (transaction) {
      const updatedTx = [transaction, ...transactions];
      setTransactions(updatedTx);
      localStorage.setItem('autospec_tx', JSON.stringify(updatedTx));
    }

    if (user) {
      await supabase.from('profiles').update({ plan }).eq('id', user.id);
    }
  };

  const handleCancelPlan = () => {
    setIsCanceled(true);
    const raw = localStorage.getItem('autospec_sub');
    if (raw) {
      const sub = JSON.parse(raw);
      localStorage.setItem('autospec_sub', JSON.stringify({ ...sub, isCanceled: true }));
    }
  };

  const handleResumePlan = () => {
    setIsCanceled(false);
    const raw = localStorage.getItem('autospec_sub');
    if (raw) {
      const sub = JSON.parse(raw);
      localStorage.setItem('autospec_sub', JSON.stringify({ ...sub, isCanceled: false }));
    }
  };

  const handleApprovePayment = async (payment: any) => {
    await supabase.from('payments').update({ status: 'approved' }).eq('id', payment.id);
    if (payment.user_id) {
      await supabase.from('profiles').update({ plan: payment.plan }).eq('id', payment.user_id);
    }
    setPendingPayments((prev) =>
      prev.map((item) => (item.id === payment.id ? { ...item, status: 'approved' } : item))
    );
  };
  const navItems = [
    { id: 'audit', label: 'აუდიტი', icon: FileSearch },
    { id: 'compare', label: 'შედარება', icon: Scale },
    { id: 'customs', label: 'განბაჟება', icon: Calculator },
    { id: 'history', label: 'ისტორია', icon: History },
    { id: 'favorites', label: 'რჩეულები', icon: Heart },
    { id: 'plans', label: 'პაკეტები', icon: CreditCard },
  ];

  return (
    <main className="min-h-screen bg-zinc-50 dark:bg-[#09090b] text-zinc-900 dark:text-zinc-100 transition-colors">
      <nav className="border-b border-zinc-200 dark:border-white/[0.06] bg-white/85 dark:bg-[#09090b]/85 backdrop-blur-xl sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 md:px-6 h-16 flex items-center justify-between gap-4">
          <button
            onClick={() => setActiveTab('audit')}
            className="flex items-center gap-2.5 cursor-pointer shrink-0"
          >
            <div className="w-2.5 h-2.5 rounded-full bg-zinc-900 dark:bg-white" />
            <span className="font-semibold tracking-tight text-sm uppercase">AutoSpec</span>
          </button>

          <div className="hidden lg:flex items-center bg-zinc-100 dark:bg-[#111114] border border-zinc-200 dark:border-white/[0.07] p-1 rounded-xl">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id as any)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition cursor-pointer ${
                    activeTab === item.id
                      ? 'bg-white text-black shadow-sm'
                      : 'text-zinc-600 dark:text-zinc-400 hover:text-black dark:hover:text-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="p-2 rounded-xl border border-zinc-200 dark:border-white/[0.08] text-zinc-600 dark:text-zinc-400 hover:text-black dark:hover:text-white transition cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              onClick={() => setActiveTab('settings')}
              className={`p-2 rounded-xl border transition cursor-pointer ${
                activeTab === 'settings'
                  ? 'bg-zinc-900 text-white dark:bg-white dark:text-black border-transparent'
                  : 'border-zinc-200 dark:border-white/[0.08] text-zinc-600 dark:text-zinc-400 hover:text-black dark:hover:text-white'
              }`}
            >
              <Settings className="w-4 h-4" />
            </button>

            {user?.email ? (
              <button
                onClick={() => setActiveTab('settings')}
                className="px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-white/[0.06] border border-zinc-200 dark:border-white/[0.08] text-xs font-medium flex items-center gap-1.5 cursor-pointer"
              >
                <User className="w-3.5 h-3.5" />
                <span className="max-w-[90px] truncate">{user.email.split('@')[0]}</span>
              </button>
            ) : (
              <button
                onClick={() => setAuthOpen(true)}
                className="px-3.5 py-2 rounded-xl bg-zinc-900 text-white dark:bg-white dark:text-black text-xs font-semibold cursor-pointer"
              >
                შესვლა
              </button>
            )}
          </div>
        </div>

        <div className="lg:hidden flex items-center gap-1 overflow-x-auto px-4 pb-2.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as any)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 shrink-0 ${
                  activeTab === item.id
                    ? 'bg-zinc-900 text-white dark:bg-white dark:text-black'
                    : 'text-zinc-500'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      <div className="max-w-5xl mx-auto px-4 md:px-6 py-12">
        {activeTab === 'audit' && (
          <AuditTab
            onSaveAudit={saveAudit}
            onToggleFav={toggleFav}
            onGoToFavorites={() => setActiveTab('favorites')}
            externalData={selectedAudit}
            currentPlan={currentPlan}
            usedAuditsCount={savedItems.length}
            onGoToPlans={() => setActiveTab('plans')}
          />
        )}
        {activeTab === 'compare' && <CompareTab />}
        {activeTab === 'customs' && <CustomsTab />}
        {(activeTab === 'history' || activeTab === 'favorites') && (
          <LibraryTab
            mode={activeTab}
            items={savedItems}
            onToggleFav={toggleFav}
            onDelete={deleteItem}
            onSwitchMode={(m) => setActiveTab(m)}
            onOpenAudit={(item) => {
              setSelectedAudit({ id: item.id, data: item.fullData, isFavorite: item.isFavorite });
              setActiveTab('audit');
            }}
          />
        )}
        {activeTab === 'plans' && (
          <PlansTab currentPlan={currentPlan} onSelectPlan={handleSelectPlan} />
        )}
        {activeTab === 'settings' && (
          <SettingsTab
            theme={theme}
            onToggleTheme={setTheme}
            userEmail={user?.email || null}
            currentPlan={currentPlan}
            planExpiresAt={planExpiresAt}
            isCanceled={isCanceled}
            onCancelPlan={handleCancelPlan}
            onResumePlan={handleResumePlan}
            transactions={transactions}
            pendingPayments={pendingPayments}
            onApprovePayment={handleApprovePayment}
            onOpenAuth={() => setAuthOpen(true)}
            onLogout={async () => {
              await supabase.auth.signOut();
            }}
            onClearHistory={async () => {
              setSavedItems([]);
              localStorage.removeItem('autospec_history');
              if (user) {
                await supabase.from('audits').delete().eq('user_id', user.id);
              }
            }}
          />
        )}
      </div>

      <AuthModal
        isOpen={authOpen}
        onClose={() => setAuthOpen(false)}
        onSuccess={(loggedInUser) => {
          setUser(loggedInUser);
          loadUserData(loggedInUser);
        }}
      />

      <CheckoutModal
        planId={checkoutPlan}
        userId={user?.id}
        userEmail={user?.email}
        onClose={() => setCheckoutPlan(null)}
        onConfirmPayment={confirmPlanUpdate}
      />
    </main>
  );
}
