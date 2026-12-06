'use client';

import { Check, Sparkles } from 'lucide-react';

interface PlansTabProps {
  currentPlan: string;
  onSelectPlan: (plan: string) => void;
}

export default function PlansTab({ currentPlan, onSelectPlan }: PlansTabProps) {
  const plans = [
    {
      id: 'free',
      name: 'უფასო',
      price: '0 ₾',
      period: 'სამუდამოდ',
      desc: 'საბაზისო შემოწმება საცდელად',
      features: [
        '3 აუდიტი (საბაზისო)',
        '1 შედარების რეჟიმი',
        'განბაჟების კალკულატორი',
        'ბოლო 3 ჩანაწერი ისტორიაში',
      ],
    },
    {
      id: 'pro',
      name: 'Pro',
      price: '3 ₾',
      period: '/ თვეში',
      desc: 'მყიდველებისთვის, ვინც ეძებს საუკეთესო მანქანას',
      popular: true,
      features: [
        '30 აუდიტი თვეში',
        'VIN სკანირება და აუქციონის არქივი',
        'ნაწილების ფასები და შესასყიდი ფასი',
        '15 შედარება თვეში',
      ],
    },
    {
      id: 'ultra',
      name: 'Ultra',
      price: '7 ₾',
      period: '/ თვეში',
      desc: 'დილერებისთვის და შეუზღუდავი გამოყენებისთვის',
      features: [
        'შეუზღუდავი აუდიტი და VIN სკანირება',
        'შეუზღუდავი შედარების რეჟიმი',
        'შეუზღუდავი ისტორია და რჩეულები',
        'პრიორიტეტული AI სიჩქარე',
      ],
    },
  ];

  return (
    <div className="space-y-8">
      <div className="space-y-2 max-w-2xl">
        <h1 className="text-3xl md:text-4xl font-semibold tracking-tight text-zinc-900 dark:text-white">
          ტარიფები და პაკეტები.
        </h1>
        <p className="text-zinc-600 dark:text-zinc-400 text-sm">
          აირჩიეთ სასურველი პაკეტი სრული VIN ისტორიის, აუქციონის არქივისა და ლიმიტების გასახსნელად.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {plans.map((p) => {
          const isActive = currentPlan === p.id;
          return (
            <div
              key={p.id}
              className={`rounded-2xl p-6 flex flex-col justify-between space-y-6 border transition shadow-sm ${
                p.popular
                  ? 'bg-white dark:bg-[#141418] border-zinc-900 dark:border-white/30'
                  : 'bg-white dark:bg-[#111114] border-zinc-200 dark:border-white/[0.08]'
              }`}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-zinc-900 dark:text-white">{p.name}</span>
                  {p.popular && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-zinc-900 text-white dark:bg-white dark:text-black text-[10px] font-semibold uppercase">
                      <Sparkles className="w-3 h-3" /> პოპულარული
                    </span>
                  )}
                </div>

                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-bold text-zinc-900 dark:text-white">{p.price}</span>
                  <span className="text-xs text-zinc-500">{p.period}</span>
                </div>

                <p className="text-xs text-zinc-500">{p.desc}</p>

                <ul className="space-y-2.5 pt-4 border-t border-zinc-100 dark:border-white/[0.06]">
                  {p.features.map((f, i) => (
                    <li key={i} className="text-xs text-zinc-700 dark:text-zinc-300 flex items-center gap-2.5">
                      <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                onClick={() => onSelectPlan(p.id)}
                disabled={isActive}
                className={`w-full py-3 rounded-xl text-xs font-semibold transition cursor-pointer ${
                  isActive
                    ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 cursor-default'
                    : p.popular
                    ? 'bg-zinc-900 text-white dark:bg-white dark:text-black hover:opacity-90'
                    : 'bg-zinc-100 text-zinc-900 hover:bg-zinc-200 dark:bg-white/[0.08] dark:text-white dark:hover:bg-white/[0.14]'
                }`}
              >
                {isActive ? 'აქტიური პაკეტი' : p.id === 'free' ? 'არჩევა' : `გააქტიურება (${p.price})`}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
