'use client';

import { useState } from 'react';
import { Calculator, Info } from 'lucide-react';

export default function CustomsTab() {
  const currentYear = new Date().getFullYear();
  const [year, setYear] = useState(2020);
  const [engineCc, setEngineCc] = useState(2500);
  const [fuelType, setFuelType] = useState<'petrol' | 'hybrid' | 'electric'>('petrol');
  const [isRightHand, setIsRightHand] = useState(false);
  const [overdueDays, setOverdueDays] = useState(0);
  const [usdRate, setUsdRate] = useState(2.72);

  const age = Math.max(0, currentYear - year);

  const getBaseRate = (carAge: number): number => {
    if (carAge <= 1) return 1.5;
    if (carAge === 2) return 1.4;
    if (carAge === 3) return 1.3;
    if (carAge === 4) return 1.2;
    if (carAge === 5) return 1.0;
    if (carAge >= 6 && carAge <= 8) return 0.8;
    if (carAge === 9) return 0.9;
    if (carAge === 10) return 1.1;
    if (carAge === 11) return 1.3;
    if (carAge === 12) return 1.5;
    if (carAge === 13) return 1.8;
    return 2.4;
  };

  let exciseTax = 0;
  let importTax = 0;
  const declarationFee = 150;
  const agencyFee = 200;
  const penaltyFee = Math.min(1000, Math.max(0, overdueDays) * 50);

  if (fuelType !== 'electric') {
    let rate = getBaseRate(age);

    if (fuelType === 'hybrid' && age <= 6) {
      rate = rate * 0.4;
    }

    if (isRightHand) {
      rate = rate * 3;
    }

    exciseTax = Math.round(engineCc * rate);
    importTax = Math.round(engineCc * 0.05 + engineCc * 0.05 * age);
  }

  const totalGel = exciseTax + importTax + declarationFee + agencyFee + penaltyFee;
  const totalUsd = usdRate > 0 ? Math.round(totalGel / usdRate) : 0;

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl md:text-4xl font-semibold tracking-tight text-zinc-900 dark:text-white">
          განბაჟების ოფიციალური კალკულატორი.
        </h1>
        <p className="text-zinc-600 dark:text-zinc-400 text-sm">
          გამოთვალეთ საბაჟო და მომსახურების სააგენტოს სრული ხარჯი საქართველოს საგადასახადო კოდექსის მიხედვით.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white dark:bg-[#111114] border border-zinc-200 dark:border-white/[0.08] rounded-2xl p-6 space-y-6 shadow-sm">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-medium uppercase tracking-wider text-zinc-500">
                გამოშვების წელი (ასაკი: {age} წ.)
              </label>
              <input
                type="number"
                min={1995}
                max={currentYear}
                value={year}
                onChange={(e) => setYear(Number(e.target.value))}
                className="w-full bg-zinc-50 dark:bg-[#09090b] border border-zinc-200 dark:border-white/[0.08] rounded-xl px-4 py-3 text-sm text-zinc-900 dark:text-white focus:outline-none"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-medium uppercase tracking-wider text-zinc-500">
                ძრავის მოცულობა (სმ³)
              </label>
              <input
                type="number"
                min={0}
                max={8000}
                step={100}
                disabled={fuelType === 'electric'}
                value={fuelType === 'electric' ? 0 : engineCc}
                onChange={(e) => setEngineCc(Number(e.target.value))}
                className="w-full bg-zinc-50 dark:bg-[#09090b] border border-zinc-200 dark:border-white/[0.08] rounded-xl px-4 py-3 text-sm text-zinc-900 dark:text-white disabled:opacity-40 focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-medium uppercase tracking-wider text-zinc-500">
              ძრავის ტიპი
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'petrol', label: 'ბენზინი / დიზელი' },
                { id: 'hybrid', label: 'ჰიბრიდი' },
                { id: 'electric', label: 'ელექტრო (0 ₾)' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setFuelType(t.id as any)}
                  className={`py-3 px-3 rounded-xl text-xs font-medium border transition cursor-pointer ${
                    fuelType === t.id
                      ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-white dark:text-black dark:border-white'
                      : 'bg-zinc-50 text-zinc-600 border-zinc-200 hover:bg-zinc-100 dark:bg-[#09090b] dark:text-zinc-400 dark:border-white/[0.08] dark:hover:text-white'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-zinc-100 dark:border-white/[0.06]">
            <div className="flex items-center justify-between bg-zinc-50 dark:bg-[#09090b] border border-zinc-200 dark:border-white/[0.08] rounded-xl px-4 py-3">
              <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">მარჯვენა საჭე (3x აქციზი)</span>
              <input
                type="checkbox"
                checked={isRightHand}
                onChange={(e) => setIsRightHand(e.target.checked)}
                className="w-4 h-4 accent-zinc-900 dark:accent-white cursor-pointer"
              />
            </div>

            <div className="flex items-center justify-between bg-zinc-50 dark:bg-[#09090b] border border-zinc-200 dark:border-white/[0.08] rounded-xl px-4 py-2.5">
              <span className="text-xs font-medium text-zinc-500">ვადაგადაცილების დღე</span>
              <input
                type="number"
                min={0}
                max={365}
                value={overdueDays}
                onChange={(e) => setOverdueDays(Number(e.target.value))}
                className="w-16 text-right bg-transparent text-sm font-semibold text-zinc-900 dark:text-white focus:outline-none"
              />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-[#111114] border border-zinc-200 dark:border-white/[0.08] rounded-2xl p-6 flex flex-col justify-between space-y-6 shadow-sm">
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-zinc-500">
              <Calculator className="w-4 h-4" />
              <span>ოფიციალური ხარჯთაღრიცხვა</span>
            </div>

            <div className="space-y-2.5 text-sm pt-2">
              <div className="flex justify-between text-zinc-600 dark:text-zinc-400">
                <span>აქციზის გადასახადი</span>
                <span className="text-zinc-900 dark:text-white font-medium">{exciseTax.toLocaleString()} ₾</span>
              </div>
              <div className="flex justify-between text-zinc-600 dark:text-zinc-400">
                <span>იმპორტის გადასახადი</span>
                <span className="text-zinc-900 dark:text-white font-medium">{importTax.toLocaleString()} ₾</span>
              </div>
              <div className="flex justify-between text-zinc-600 dark:text-zinc-400">
                <span>საბაჟო დეკლარაცია</span>
                <span className="text-zinc-900 dark:text-white font-medium">{declarationFee} ₾</span>
              </div>
              <div className="flex justify-between text-zinc-600 dark:text-zinc-400">
                <span>ნომრები, ტექპასპორტი, ექსპ.</span>
                <span className="text-zinc-900 dark:text-white font-medium">{agencyFee} ₾</span>
              </div>
              {penaltyFee > 0 && (
                <div className="flex justify-between text-rose-500">
                  <span>ვადაგადაცილების საურავი</span>
                  <span className="font-medium">+{penaltyFee} ₾</span>
                </div>
              )}
            </div>
          </div>

          <div className="pt-4 border-t border-zinc-200 dark:border-white/[0.08] space-y-3">
            <div>
              <div className="text-xs text-zinc-500 uppercase">სულ გადასახდელი (ლარში)</div>
              <div className="text-3xl font-bold text-emerald-600 dark:text-emerald-400">
                {totalGel.toLocaleString()} ₾
              </div>
            </div>

            <div className="p-3 rounded-xl bg-zinc-50 dark:bg-[#09090b] border border-zinc-200 dark:border-white/[0.08] flex items-center justify-between">
              <div>
                <div className="text-[11px] text-zinc-500">ეკვივალენტი დოლარში</div>
                <div className="text-lg font-bold text-zinc-900 dark:text-white">
                  ${totalUsd.toLocaleString()} USD
                </div>
              </div>
              <div className="text-right">
                <label className="text-[10px] text-zinc-400 block">USD კურსი</label>
                <input
                  type="number"
                  step="0.01"
                  value={usdRate}
                  onChange={(e) => setUsdRate(Number(e.target.value))}
                  className="w-16 text-right bg-white dark:bg-[#111114] border border-zinc-200 dark:border-white/[0.1] rounded-lg px-2 py-1 text-xs font-semibold text-zinc-900 dark:text-white focus:outline-none"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-[#111114] border border-zinc-200 dark:border-white/[0.08] rounded-2xl p-6 md:p-8 space-y-6 shadow-sm">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-500">
          <Info className="w-4 h-4" />
          <span>როგორ გამოითვლება განბაჟების საფასური? (ოფიციალური წესები)</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
          <div className="space-y-3">
            <h3 className="font-semibold text-zinc-900 dark:text-white text-sm">
              1. აქციზისა და იმპორტის ფორმულა
            </h3>
            <ul className="space-y-2 text-xs md:text-sm list-disc pl-4">
              <li>
                <span className="font-medium text-zinc-900 dark:text-zinc-200">აქციზი:</span> ძრავის მოცულობა (სმ³) მრავლდება ასაკის შესაბამის ტარიფზე (ყველაზე დაბალი ტარიფია <span className="font-semibold text-emerald-600 dark:text-emerald-400">0.80 ₾</span> 6-8 წლის ავტომობილებზე, ხოლო 14+ წელზე იზრდება <span className="font-semibold">2.40 ₾</span>-მდე).
              </li>
              <li>
                <span className="font-medium text-zinc-900 dark:text-zinc-200">იმპორტის გადასახადი:</span> გამოითვლება ფორმულით <code className="px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-white/[0.06] text-xs">0.05 ₾ × სმ³ + (0.05 ₾ × სმ³ × ასაკი)</code>.
              </li>
              <li>
                <span className="font-medium text-zinc-900 dark:text-zinc-200">ჰიბრიდული ავტომობილი:</span> გამოშვებიდან 0–6 წლის ჩათვლით მოქმედებს <span className="font-semibold text-emerald-600 dark:text-emerald-400">60%-იანი შეღავათი</span> (იხდით აქციზის მხოლოდ 40%-ს).
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="font-semibold text-zinc-900 dark:text-white text-sm">
              2. სპეციალური ტარიფები და მოსაკრებლები
            </h3>
            <ul className="space-y-2 text-xs md:text-sm list-disc pl-4">
              <li>
                <span className="font-medium text-zinc-900 dark:text-zinc-200">ელექტრომობილი (EV):</span> სრულად გათავისუფლებულია აქციზისა და იმპორტის გადასახადისგან (იხდით მხოლოდ გაფორმების მოსაკრებელს).
              </li>
              <li>
                <span className="font-medium text-zinc-900 dark:text-zinc-200">მარჯვენა საჭე:</span> მარჯვენასაჭიან (და საჭეგადატანილ) ავტომობილებზე აქციზის ტარიფი მრავლდება <span className="font-semibold">3-ზე</span>.
              </li>
              <li>
                <span className="font-medium text-zinc-900 dark:text-zinc-200">ფიქსირებული მოსაკრებელი (350 ₾):</span> მოიცავს საბაჟო დეკლარაციას (150 ₾), ტექპასპორტს (100 ₾), სტანდარტულ სანომრე ნიშნებს (80 ₾) და ექსპერტიზას (20 ₾).
              </li>
              <li>
                <span className="font-medium text-zinc-900 dark:text-zinc-200">ვადაგადაცილება:</span> საქართველოში შემოსვლიდან 90 დღის შემდეგ ყოველ ვადაგადაცილებულ დღეზე ემატება <span className="font-semibold">50 ₾</span> საურავი (მაქს. 1,000 ₾).
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
