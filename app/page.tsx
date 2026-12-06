'use client';

import { useState, useEffect } from 'react';
import {
  Scale, Calculator, FileSearch, History, Heart,
  Settings, Sun, Moon, User,
} from 'lucide-react';
import { supabase } from './lib/supabase';
import AuditTab from './components/AuditTab';
import CompareTab from './components/CompareTab';
import CustomsTab from './components/CustomsTab';
import LibraryTab, { SavedAudit } from './components/LibraryTab';
import { SettingsTab } from './components/SettingsTab';
import { AuthModal } from './components/AuthModal';

export default function Home() {
  const [activeTab, setActiveTab] = useState<'audit' | 'compare' | 'customs' | 'history' | 'favorites' | 'settings'>('audit');
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [user, setUser] = useState<any>(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [savedItems, setSavedItems] = useState<SavedAudit[]>([]);
  const [selectedAudit, setSelectedAudit] = useState<{ id: string; data: any; isFavorite: boolean } | null>(null);

  const loadUserData = async (currentUser: any) => {
    const localRaw = localStorage.getItem('autospec_history');
    const localItems: SavedAudit[] = localRaw ? JSON.parse(localRaw) : [];
    if (localItems.length > 0) setSavedItems(localItems);

    if (!currentUser) return;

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

  const navItems = [
    { id: 'audit', label: 'აუდიტი', icon: FileSearch },
    { id: 'compare', label: 'შედარება', icon: Scale },
    { id: 'customs', label: 'განბაჟება', icon: Calculator },
    { id: 'history', label: 'ისტორია', icon: History },
    { id: 'favorites', label: 'რჩეულები', icon: Heart },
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
        {activeTab === 'settings' && (
          <SettingsTab
            theme={theme}
            onToggleTheme={setTheme}
            userEmail={user?.email || null}
            currentPlan="free"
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
    </main>
  );
}
