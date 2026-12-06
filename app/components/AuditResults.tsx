'use client';

import {
  Check, ShieldAlert, Wrench, TrendingUp,
  Fuel, DollarSign, Globe, Gauge, Tag, Calendar, MapPin, Key, Activity,
} from 'lucide-react';

interface AuditResultsProps {
  data: any;
  currentPlan?: string;
  onUpgradeClick?: () => void;
}

export default function AuditResults({ data }: AuditResultsProps) {
  const getScoreColor = (score: number) => {
    if (score >= 8) return 'text-emerald-500 border-emerald-500/30 bg-emerald-500/10';
    if (score >= 6) return 'text-amber-500 border-amber-500/30 bg-amber-500/10';
    return 'text-rose-500 border-rose-500/30 bg-rose-500/10';
  };

  const hasAuctionData = data.auctionDate && data.auctionDate !== 'მონაცემი არ მოიძებნა';

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-[#111114] border border-zinc-200 dark:border-white/[0.08] rounded-2xl p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-sm">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-zinc-100 dark:bg-white/[0.05] border border-zinc-200 dark:border-white/[0.08] text-xs font-medium text-zinc-700 dark:text-zinc-300">
              {data.verdictBadge}
            </span>
            {data.vinCode && (
              <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-zinc-100 dark:bg-white/[0.05] border border-zinc-200 dark:border-white/[0.08] text-xs font-mono text-zinc-600 dark:text-zinc-400">
                VIN: {data.vinCode}
              </span>
            )}
          </div>
          <h2 className="text-2xl md:text-3xl font-semibold text-zinc-900 dark:text-white tracking-tight">{data.carTitle}</h2>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-xl">{data.specsSummary}</p>
        </div>
        <div className={`px-6 py-4 rounded-2xl border flex flex-col items-center justify-center shrink-0 ${getScoreColor(data.score)}`}>
          <span className="text-3xl font-bold tracking-tight">{data.score}</span>
          <span className="text-[11px] uppercase tracking-wider opacity-80 mt-0.5">საერთო ქულა</span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3 md:gap-4">
        {[
          { label: 'გამძლეობა', val: data.reliabilityScore },
          { label: 'სერვისი / ნაწილები', val: data.serviceScore },
          { label: 'ლიკვიდურობა', val: data.liquidityScore },
        ].map((s, i) => (
          <div key={i} className="bg-white dark:bg-[#111114] border border-zinc-200 dark:border-white/[0.08] rounded-2xl p-4 text-center shadow-sm">
            <div className="text-[11px] uppercase tracking-wider text-zinc-500">{s.label}</div>
            <div className="text-xl md:text-2xl font-bold text-zinc-900 dark:text-white mt-1">
              {s.val ?? data.score} <span className="text-xs font-normal text-zinc-400">/ 10</span>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-[#111114] border border-zinc-200 dark:border-white/[0.08] rounded-2xl p-5 flex items-center gap-3.5 shadow-sm">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0">
            <Tag className="w-5 h-5 text-emerald-500" />
          </div>
          <div>
            <div className="text-[11px] text-zinc-500 uppercase tracking-wider">საბაზრო ფასი (საქართველო)</div>
            <div className="text-sm md:text-base font-semibold text-zinc-900 dark:text-white mt-0.5">{data.marketPriceRange || 'ზუსტდება'}</div>
          </div>
        </div>
        <div className="bg-white dark:bg-[#111114] border border-zinc-200 dark:border-white/[0.08] rounded-2xl p-5 flex items-center gap-3.5 shadow-sm">
          <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center shrink-0">
            <DollarSign className="w-5 h-5 text-blue-500" />
          </div>
          <div>
            <div className="text-[11px] text-zinc-500 uppercase tracking-wider">რეკომენდებული შესასყიდი ფასი</div>
            <div className="text-sm md:text-base font-semibold text-zinc-900 dark:text-white mt-0.5">{data.targetBuyPrice || 'ზუსტდება'}</div>
          </div>
        </div>
        <div className="bg-white dark:bg-[#111114] border border-zinc-200 dark:border-white/[0.08] rounded-2xl p-5 flex items-center gap-3.5 shadow-sm">
          <div className="w-10 h-10 rounded-xl bg-zinc-100 dark:bg-white/[0.04] flex items-center justify-center shrink-0">
            <Globe className="w-5 h-5 text-zinc-700 dark:text-zinc-300" />
          </div>
          <div>
            <div className="text-[11px] text-zinc-500 uppercase tracking-wider">წარმომავლობა / იმპორტი</div>
            <div className="text-sm md:text-base font-medium text-zinc-900 dark:text-white mt-0.5">{data.originCountry || 'სტანდარტული ბაზარი'}</div>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-[#111114] border border-zinc-200 dark:border-white/[0.08] rounded-2xl p-6 md:p-8 space-y-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-500">
            <Activity className="w-4 h-4" />
            <span>ინფორმაცია ა.შ.შ. აუქციონიდან და VIN რეესტრიდან</span>
          </div>
          {hasAuctionData && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs font-medium">
              <Calendar className="w-3.5 h-3.5" />
              <span>აუქციონის თარიღი: {data.auctionDate}</span>
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 text-sm">
          <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-[#09090b] border border-zinc-200 dark:border-white/[0.06] flex items-center justify-between">
            <span className="text-xs text-zinc-500">პირველადი დაზიანება</span>
            <span className="font-semibold text-zinc-900 dark:text-white">{data.primaryDamage || 'არ ფიქსირდება'}</span>
          </div>
          <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-[#09090b] border border-zinc-200 dark:border-white/[0.06] flex items-center justify-between">
            <span className="text-xs text-zinc-500">მეორადი დაზიანება</span>
            <span className="font-semibold text-zinc-900 dark:text-white">{data.secondaryDamage || 'არ ფიქსირდება'}</span>
          </div>
          <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-[#09090b] border border-zinc-200 dark:border-white/[0.06] flex items-center justify-between">
            <span className="text-xs text-zinc-500">გარბენი აუქციონზე</span>
            <span className="font-semibold text-zinc-900 dark:text-white">{data.auctionMileage || 'უცნობი'}</span>
          </div>
          <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-[#09090b] border border-zinc-200 dark:border-white/[0.06] flex items-center justify-between">
            <span className="text-xs text-zinc-500">სტატუსი</span>
            <span className="font-semibold text-emerald-600 dark:text-emerald-400">{data.runAndDriveStatus || 'უცნობი'}</span>
          </div>
          <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-[#09090b] border border-zinc-200 dark:border-white/[0.06] flex items-center justify-between">
            <span className="text-xs text-zinc-500 flex items-center gap-1"><Key className="w-3 h-3" /> გასაღები</span>
            <span className="font-semibold text-zinc-900 dark:text-white">{data.hasKeys || 'უცნობი'}</span>
          </div>
          <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-[#09090b] border border-zinc-200 dark:border-white/[0.06] flex items-center justify-between">
            <span className="text-xs text-zinc-500 flex items-center gap-1"><MapPin className="w-3 h-3" /> ლოკაცია</span>
            <span className="font-semibold text-zinc-900 dark:text-white truncate max-w-[140px]">{data.auctionLocation || 'უცნობი'}</span>
          </div>
        </div>

        <div className="pt-2 border-t border-zinc-100 dark:border-white/[0.06]">
          <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-zinc-500 mb-2">
            <Gauge className="w-3.5 h-3.5" />
            <span>გარბენისა და მდგომარეობის ექსპერტული შეფასება</span>
          </div>
          <p className="text-zinc-700 dark:text-zinc-300 text-sm leading-relaxed">{data.mileageAndCondition}</p>
        </div>
      </div>
      {data.partsPricing && data.partsPricing.length > 0 && (
        <div className="bg-white dark:bg-[#111114] border border-zinc-200 dark:border-white/[0.08] rounded-2xl p-6 md:p-8 space-y-4 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-500">
            <Wrench className="w-4 h-4" />
            <span>ძირითადი ნაწილების და სერვისის ფასები საქართველოში</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {data.partsPricing.map((part: string, idx: number) => (
              <div key={idx} className="p-3.5 rounded-xl bg-zinc-50 dark:bg-[#09090b] border border-zinc-200 dark:border-white/[0.06] text-sm text-zinc-800 dark:text-zinc-200 flex items-center gap-2.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                <span>{part}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white dark:bg-[#111114] border border-zinc-200 dark:border-white/[0.08] rounded-2xl p-5 flex items-center gap-4 shadow-sm">
          <div className="w-10 h-10 rounded-xl bg-zinc-100 dark:bg-white/[0.04] flex items-center justify-center shrink-0">
            <DollarSign className="w-5 h-5 text-zinc-700 dark:text-zinc-300" />
          </div>
          <div>
            <div className="text-xs text-zinc-500 uppercase tracking-wider">წლიური სერვისის ბიუჯეტი</div>
            <div className="text-base font-medium text-zinc-900 dark:text-white mt-0.5">{data.estimatedMaintenanceYearly}</div>
          </div>
        </div>
        <div className="bg-white dark:bg-[#111114] border border-zinc-200 dark:border-white/[0.08] rounded-2xl p-5 flex items-center gap-4 shadow-sm">
          <div className="w-10 h-10 rounded-xl bg-zinc-100 dark:bg-white/[0.04] flex items-center justify-center shrink-0">
            <Fuel className="w-5 h-5 text-zinc-700 dark:text-zinc-300" />
          </div>
          <div>
            <div className="text-xs text-zinc-500 uppercase tracking-wider">რეალური საწვავის ხარჯი</div>
            <div className="text-base font-medium text-zinc-900 dark:text-white mt-0.5">{data.fuelConsumptionReal}</div>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-[#111114] border border-zinc-200 dark:border-white/[0.08] rounded-2xl p-6 md:p-8 space-y-3 shadow-sm">
        <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-zinc-500">
          <TrendingUp className="w-4 h-4" />
          <span>საბაზრო ღირებულება და ლიკვიდურობა</span>
        </div>
        <p className="text-zinc-700 dark:text-zinc-300 text-sm md:text-base leading-relaxed">{data.marketAnalysis}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-[#111114] border border-zinc-200 dark:border-white/[0.08] rounded-2xl p-6 space-y-4 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-zinc-500">
            <Wrench className="w-4 h-4" />
            <span>ტექნიკური სუსტი წერტილები</span>
          </div>
          <ul className="space-y-3">
            {data.weakPoints?.map((item: string, idx: number) => (
              <li key={idx} className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed flex items-start gap-3">
                <span className="w-1.5 h-1.5 rounded-full bg-zinc-400 mt-2 shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="bg-white dark:bg-[#111114] border border-zinc-200 dark:border-white/[0.08] rounded-2xl p-6 space-y-4 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-rose-500">
            <ShieldAlert className="w-4 h-4" />
            <span>საყურადღებო რისკები</span>
          </div>
          <ul className="space-y-3">
            {data.redFlags?.map((item: string, idx: number) => (
              <li key={idx} className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed flex items-start gap-3">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500 mt-2 shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="bg-white dark:bg-[#111114] border border-zinc-200 dark:border-white/[0.08] rounded-2xl p-6 md:p-8 space-y-4 shadow-sm">
        <div className="text-xs font-medium uppercase tracking-wider text-zinc-500">სერვისის ჩეკლისტი ყიდვამდე</div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {data.checklist?.map((item: string, idx: number) => (
            <div key={idx} className="p-3.5 rounded-xl bg-zinc-50 dark:bg-white/[0.02] border border-zinc-200 dark:border-white/[0.05] flex items-start gap-3">
              <div className="w-5 h-5 rounded-full bg-zinc-200 dark:bg-white/[0.08] flex items-center justify-center shrink-0 mt-0.5">
                <Check className="w-3 h-3 text-zinc-900 dark:text-white" />
              </div>
              <span className="text-sm text-zinc-700 dark:text-zinc-300 leading-snug">{item}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-zinc-100 dark:bg-white/[0.03] border border-zinc-200 dark:border-white/[0.1] rounded-2xl p-6 md:p-8 space-y-2">
        <div className="text-xs font-medium uppercase tracking-wider text-zinc-500">ექსპერტის საბოლოო დასკვნა</div>
        <p className="text-zinc-900 dark:text-white text-sm md:text-base leading-relaxed">{data.finalVerdict}</p>
      </div>
    </div>
  );
}
