'use client';

import { useState, useEffect } from 'react';
import { X, Copy, Check, CheckCircle2, Loader2, Building2 } from 'lucide-react';
import { supabase } from '../lib/supabase';

// აქ ჩაწერე შენი რეალური საბანკო IBAN ანგარიშები:
const MY_BOG_IBAN = 'GE67BG0000000103045905';
const MY_TBC_IBAN = 'GE09TB7749345061100116';
const RECIPIENT_NAME = 'AutoSpec Georgia';

interface CheckoutModalProps {
  planId: string | null;
  userId?: string;
  userEmail?: string;
  onClose: () => void;
  onConfirmPayment: (planId: string, transaction?: any) => Promise<void>;
}

export default function CheckoutModal({
  planId, userId, userEmail, onClose, onConfirmPayment,
}: CheckoutModalProps) {
  const [bank, setBank] = useState<'bog' | 'tbc'>('bog');
  const [copied, setCopied] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [refCode, setRefCode] = useState('AS-1000');

  useEffect(() => {
    if (planId) {
      setRefCode(`AS-${Math.floor(1000 + Math.random() * 9000)}`);
    }
  }, [planId]);

  if (!planId) return null;

  const planInfo =
    planId === 'ultra'
      ? { name: 'Ultra პაკეტი', price: '7.00 ₾', desc: 'შეუზღუდავი აუდიტი, VIN სკანირება და შედარება (30 დღე)' }
      : { name: 'Pro პაკეტი', price: '3.00 ₾', desc: '30 აუდიტი, VIN და აუქციონის არქივი (30 დღე)' };

  const currentIban = bank === 'bog' ? MY_BOG_IBAN : MY_TBC_IBAN;

  const handleCopy = () => {
    navigator.clipboard.writeText(currentIban);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleConfirmTransfer = async () => {
    setProcessing(true);

    const tx = {
      id: refCode,
      planId,
      planName: planInfo.name,
      amount: planInfo.price,
      method: bank.toUpperCase(),
      date: new Date().toLocaleDateString('ka-GE'),
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString('ka-GE'),
      status: 'გადახდილია',
    };

    if (userId) {
      await supabase.from('payments').insert({
        user_id: userId,
        user_email: userEmail || '',
        plan: planId,
        amount: planInfo.price,
        reference_code: refCode,
        status: 'approved',
      });
    }

    await onConfirmPayment(planId, tx);
    setProcessing(false);
    setSubmitted(true);
  };

  const handleClose = () => {
    setSubmitted(false);
    onClose();
  };
  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white dark:bg-[#111114] border border-zinc-200 dark:border-white/[0.1] rounded-2xl w-full max-w-md p-6 md:p-8 space-y-5 relative shadow-2xl">
        <button
          onClick={handleClose}
          className="absolute top-5 right-5 text-zinc-400 hover:text-zinc-900 dark:hover:text-white cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {submitted ? (
          <div className="py-6 text-center space-y-4">
            <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
            <div className="space-y-1">
              <h3 className="text-xl font-semibold text-zinc-900 dark:text-white">პაკეტი გააქტიურებულია!</h3>
              <p className="text-xs text-zinc-500 leading-relaxed">
                თქვენს ანგარიშზე ავტომატურად ჩაირთო <strong>{planInfo.name}</strong> (კოდი: {refCode}).
              </p>
            </div>
            <button
              onClick={handleClose}
              className="w-full py-3 rounded-xl bg-zinc-900 text-white dark:bg-white dark:text-black text-xs font-semibold cursor-pointer"
            >
              დასრულება
            </button>
          </div>
        ) : (
          <>
            <div className="space-y-1">
              <div className="text-xs uppercase tracking-wider text-zinc-500 font-medium">საბანკო გადარიცხვა</div>
              <h2 className="text-2xl font-semibold text-zinc-900 dark:text-white">{planInfo.name}</h2>
              <p className="text-xs text-zinc-500">{planInfo.desc}</p>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setBank('bog')}
                className={`py-2.5 px-3 rounded-xl text-xs font-medium border flex items-center justify-center gap-2 transition cursor-pointer ${
                  bank === 'bog'
                    ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-white dark:text-black dark:border-white'
                    : 'bg-zinc-50 text-zinc-600 border-zinc-200 dark:bg-[#09090b] dark:text-zinc-400 dark:border-white/[0.08]'
                }`}
              >
                <Building2 className="w-3.5 h-3.5" />
                <span>საქართველოს ბანკი</span>
              </button>
              <button
                type="button"
                onClick={() => setBank('tbc')}
                className={`py-2.5 px-3 rounded-xl text-xs font-medium border flex items-center justify-center gap-2 transition cursor-pointer ${
                  bank === 'tbc'
                    ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-white dark:text-black dark:border-white'
                    : 'bg-zinc-50 text-zinc-600 border-zinc-200 dark:bg-[#09090b] dark:text-zinc-400 dark:border-white/[0.08]'
                }`}
              >
                <Building2 className="w-3.5 h-3.5" />
                <span>თიბისი ბანკი</span>
              </button>
            </div>

            <div className="p-4 rounded-xl bg-zinc-50 dark:bg-[#09090b] border border-zinc-200 dark:border-white/[0.08] space-y-3 text-xs">
              <div className="flex justify-between">
                <span className="text-zinc-500">მიმღები:</span>
                <span className="font-semibold text-zinc-900 dark:text-white">{RECIPIENT_NAME}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">თანხა:</span>
                <span className="font-bold text-emerald-500 text-sm">{planInfo.price}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">დანიშნულება (აუცილებელია):</span>
                <span className="font-mono font-bold text-amber-500">{refCode}</span>
              </div>
              <div className="pt-2 border-t border-zinc-200 dark:border-white/[0.08] space-y-1.5">
                <span className="text-zinc-500 block">ანგარიშის ნომერი (IBAN):</span>
                <div className="flex items-center justify-between gap-2 bg-white dark:bg-[#111114] border border-zinc-200 dark:border-white/[0.1] rounded-lg px-3 py-2">
                  <span className="font-mono font-semibold text-zinc-900 dark:text-white text-[11px] truncate">
                    {currentIban}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="px-2.5 py-1 rounded-md bg-zinc-900 text-white dark:bg-white dark:text-black text-[11px] font-medium flex items-center gap-1 shrink-0 cursor-pointer"
                  >
                    {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    <span>{copied ? 'დაკოპირდა' : 'კოპირება'}</span>
                  </button>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleConfirmTransfer}
              disabled={processing}
              className="w-full py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-semibold text-sm flex items-center justify-center gap-2 transition cursor-pointer"
            >
              {processing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>აქტიურდება...</span>
                </>
              ) : (
                <span>გადმოვრიცხე ({planInfo.price})</span>
              )}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
