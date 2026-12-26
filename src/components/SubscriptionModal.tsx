import React, { useState } from 'react';
import {
  CreditCard,
  CheckCircle2,
  X,
  Smartphone,
  ShieldCheck,
  Zap,
  ArrowRight
} from 'lucide-react';
import { useBusiness } from '../context/BusinessContext';
import { PlanType } from '../types';
import { billingApi, pollUntil } from '../lib/api';

export const SubscriptionModal: React.FC = () => {
  const {
    isSubscriptionModalOpen,
    setIsSubscriptionModalOpen,
    settings,
    updateSettings,
    addNotification,
    refreshAllData: refreshData
  } = useBusiness() as any;

  const [selectedPlan, setSelectedPlan] = useState<PlanType>(settings.activePlan);
  const [phoneForBilling, setPhoneForBilling] = useState(settings.phone);
  const [isUpgrading, setIsUpgrading] = useState(false);
  const [upgradeSuccess, setUpgradeSuccess] = useState(false);
  const [payingPlan, setPayingPlan] = useState<PlanType | null>(null);
  const [payMethod, setPayMethod] = useState<'STK' | 'C2B'>('STK');
  const [months, setMonths] = useState(1);
  const [receiptCode, setReceiptCode] = useState('');
  const [payError, setPayError] = useState<string | null>(null);
  const [payStatus, setPayStatus] = useState<string | null>(null);
  const [billingInfo, setBillingInfo] = useState<Awaited<ReturnType<typeof billingApi.info>> | null>(null);

  if (!isSubscriptionModalOpen) return null;

  const plans = [
    {
      id: 'STARTER' as PlanType,
      name: 'Kiosk Starter',
      price: 'KSh 399',
      period: '/month',
      badge: 'Micro Kiosks',
      description: 'Ideal for neighborhood kiosks and single-attendant retail.',
      features: [
        'Single device POS register',
        'Up to 100 inventory products',
        'Cash & M-Pesa manual logging',
        'Basic thermal receipt generator',
        'Daily sales summary'
      ]
    },
    {
      id: 'PRO' as PlanType,
      name: 'Biashara Pro',
      price: 'KSh 999',
      period: '/month',
      badge: 'Most Popular',
      popular: true,
      description: 'Full OS for fast-growing Kenyan retail shops & minimarts.',
      features: [
        'Unlimited inventory catalog',
        'M-Pesa transaction recording (live STK Push requires configuration)',
        'Customer Debt & Madeni Ledger',
        '1-Click WhatsApp debt reminders',
        'Commercial B2B Invoicing',
        'Duka Copilot AI Business Advisor',
        'Cash vs M-Pesa reconciliation'
      ]
    },
    {
      id: 'MULTI_BRANCH' as PlanType,
      name: 'Multi-Branch',
      price: 'KSh 1,999',
      period: '/month',
      badge: 'Supermarkets',
      description: 'For growing retail chains with multiple branches and staff.',
      features: [
        'Up to 5 store branches connected',
        'Multi-cashier shift management',
        'Centralized inventory sync',
        'Custom KRA eTIMS invoice headers',
        'WhatsApp Broadcast Campaign Studio',
        'Priority 24/7 Safaricom API support'
      ]
    }
  ];

  const customPlanSnapshots = (settings.configuration?.customBusiness?.plans || []) as Array<{ code: string; name: string; monthlyKes: number; modules?: string[]; audience?: string }>;
  const allPlans = [
    ...plans,
    ...customPlanSnapshots.filter((p) => /^CUSTOM_(ESSENTIAL|GROWTH|SCALE)$/.test(p.code)).map((p) => ({
      id: p.code as PlanType,
      name: p.name,
      price: `KSh ${Number(p.monthlyKes).toLocaleString('en-KE')}`,
      period: '/month',
      badge: p.code === 'CUSTOM_ESSENTIAL' ? 'Custom business fit' : 'Custom package',
      popular: false,
      description: p.audience || 'Prepared around your business description and operating scale.',
      features: (p.modules || []).map((module) => module.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())),
    })),
  ];
  const monthlyPrice = payingPlan ? (billingInfo?.prices?.[payingPlan] ?? billingInfo?.customPrices?.[payingPlan] ?? customPlanSnapshots.find((p) => p.code === payingPlan)?.monthlyKes ?? 0) : 0;

  const handleSimulateSubscription = (plan: PlanType) => {
    if (plan === settings.activePlan && new Date(settings.planExpiresAt) > new Date()) {
      // Allow renewing the current plan too.
    }
    setPayingPlan(plan);
    setPayError(null);
    setPayStatus(null);
    billingApi.info().then(setBillingInfo).catch((e) => setPayError(e.message));
  };

  const payPrice = payingPlan ? monthlyPrice * months : 0;

  const finishSuccess = async (msg: string) => {
    setUpgradeSuccess(true);
    setPayStatus(msg);
    addNotification('success', msg);
    await refreshData?.();
  };

  const payWithStk = async () => {
    if (!payingPlan) return;
    setIsUpgrading(true); setPayError(null);
    try {
      const r = await billingApi.stk(payingPlan, months, phoneForBilling);
      setPayStatus(`Prompt sent to ${phoneForBilling}. Enter your M-Pesa PIN to pay KSh ${r.amount.toLocaleString()}...`);
      const final = await pollUntil(() => billingApi.status(r.id), 120_000, 3000);
      if (final.status === 'APPLIED' || final.status === 'SUCCESS') {
        await finishSuccess(`Payment received (${final.receiptNo || 'M-Pesa'}). Your package is active until ${new Date(final.business.planExpiresAt).toLocaleDateString()}.`);
      } else if (final.status === 'PENDING') {
        setPayError('Still waiting for M-Pesa. If you paid, your package will activate automatically shortly.');
      } else {
        setPayError(final.resultDesc || 'Payment was cancelled or failed.');
      }
    } catch (e: any) {
      setPayError(e.message);
    } finally {
      setIsUpgrading(false);
    }
  };

  const claimC2b = async () => {
    if (!payingPlan) return;
    setIsUpgrading(true); setPayError(null);
    try {
      const r = await billingApi.claimC2b(receiptCode, payingPlan);
      await finishSuccess(`Payment confirmed. ${r.plan} active for ${r.months} month(s), until ${new Date(r.planExpiresAt).toLocaleDateString()}.`);
    } catch (e: any) {
      setPayError(e.message);
    } finally {
      setIsUpgrading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-4xl w-full p-6 sm:p-8 shadow-2xl border border-slate-100 dark:border-slate-800 max-h-[95vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-black bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300">
                Official Kenyan SME Pricing
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">Subscription billing setup</span>
            </div>
            <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight mt-1">
              Duka Chapchap Subscription Plans
            </h2>
          </div>
          <button
            onClick={() => setIsSubscriptionModalOpen(false)}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* 3 Pricing Columns matching specification */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 my-6">
          {allPlans.map((p) => {
            const isCurrent = settings.activePlan === p.id;
            return (
              <div
                key={p.id}
                className={`rounded-2xl p-5 border flex flex-col justify-between transition-all relative ${
                  p.popular
                    ? 'border-emerald-500 shadow-md ring-2 ring-emerald-500/20 bg-emerald-50/20 dark:bg-emerald-950/20'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-850'
                }`}
              >
                {p.popular && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-emerald-600 text-white text-[10px] font-extrabold uppercase px-3 py-0.5 rounded-full shadow-xs">
                    {p.badge}
                  </span>
                )}

                <div>
                  <h3 className="font-extrabold text-slate-900 dark:text-white text-lg">{p.name}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 min-h-[32px]">{p.description}</p>

                  <div className="my-4">
                    <span className="text-3xl font-black text-slate-900 dark:text-white">{p.price}</span>
                    <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold">{p.period}</span>
                  </div>

                  <div className="space-y-2 border-t border-slate-100 dark:border-slate-800 pt-4 text-xs">
                    {p.features.map((f, i) => (
                      <div key={i} className="flex items-start gap-2 text-slate-700 dark:text-slate-300">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                        <span>{f}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800">
                  <button
                    disabled={isUpgrading}
                    onClick={() => handleSimulateSubscription(p.id)}
                    className={`w-full py-2.5 rounded-xl font-bold text-xs transition-colors shadow-xs ${
                      isCurrent
                        ? 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                        : p.popular
                        ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                        : 'bg-slate-900 dark:bg-slate-700 hover:bg-slate-800 dark:hover:bg-slate-600 text-white'
                    }`}
                  >
                    {isCurrent ? 'Renew with M-Pesa' : 'Pay with M-Pesa'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {payingPlan && (
          <div className="mb-5 p-5 rounded-2xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50/40 dark:bg-emerald-950/20 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-slate-900 dark:text-white text-sm">Pay for {payingPlan.replace('_', ' ')}</h3>
              <button onClick={() => setPayingPlan(null)} className="text-slate-400"><X className="w-4 h-4" /></button>
            </div>
            <div className="flex gap-2">
              {(['STK', 'C2B'] as const).map((m) => (
                <button key={m} onClick={() => setPayMethod(m)} className={`flex-1 py-2 rounded-xl font-bold border ${payMethod === m ? 'bg-emerald-600 text-white border-emerald-600' : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'}`}>
                  {m === 'STK' ? 'Prompt my phone (STK)' : 'I paid to the Till'}
                </button>
              ))}
            </div>
            {payMethod === 'STK' ? (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 items-end">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Months</label>
                  <select value={months} onChange={(e) => setMonths(Number(e.target.value))} className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white">
                    {[1, 3, 6, 12].map((m) => <option key={m} value={m}>{m} month{m > 1 ? 's' : ''}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">M-Pesa number</label>
                  <input value={phoneForBilling} onChange={(e) => setPhoneForBilling(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white" />
                </div>
                <button disabled={isUpgrading || !billingInfo?.stkAvailable} onClick={payWithStk} className="py-2.5 rounded-xl bg-emerald-600 text-white font-bold disabled:opacity-50">
                  {isUpgrading ? 'Waiting for payment...' : `Pay KSh ${payPrice.toLocaleString()}`}
                </button>
                {billingInfo && !billingInfo.stkAvailable && <p className="sm:col-span-3 text-amber-700 dark:text-amber-400">Phone prompt isn't available right now — use "I paid to the Till".</p>}
              </div>
            ) : (
              <div className="space-y-2">
                <p className="text-slate-700 dark:text-slate-300">
                  Go to M-Pesa → Lipa na M-Pesa → Buy Goods, Till <strong className="font-mono">{billingInfo?.payTo?.number || '…'}</strong>, and pay KSh {monthlyPrice.toLocaleString()} per month. Then enter the M-Pesa code from your SMS.
                </p>
                <div className="flex gap-2">
                  <input value={receiptCode} onChange={(e) => setReceiptCode(e.target.value.toUpperCase())} placeholder="e.g. TLD892KL92" className="flex-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-mono font-bold text-slate-900 dark:text-white" />
                  <button disabled={isUpgrading || !receiptCode} onClick={claimC2b} className="px-4 rounded-xl bg-emerald-600 text-white font-bold disabled:opacity-50">{isUpgrading ? 'Checking...' : 'Confirm payment'}</button>
                </div>
              </div>
            )}
            {payStatus && <div className="text-emerald-800 dark:text-emerald-300 font-semibold">{payStatus}</div>}
            {payError && <div className="text-rose-700 dark:text-rose-400 font-semibold">{payError}</div>}
          </div>
        )}

        <div className="p-4 bg-amber-50 dark:bg-amber-950/30 rounded-2xl border border-amber-200 dark:border-amber-800 flex items-start gap-3 text-xs">
          <ShieldCheck className="w-6 h-6 text-amber-700 dark:text-amber-400 shrink-0" />
          <div>
            <h4 className="font-bold text-amber-950 dark:text-amber-200">Subscription payment setup required</h4>
            <p className="text-amber-800 dark:text-amber-300 mt-1">Subscription fees must go to the platform owner's designated account, separately from shop sales. Verified payment instructions and automatic activation will be enabled only after the platform account and payment integration are configured. No payment is taken and no plan is activated from this screen.</p>
          </div>
        </div>
      </div>
    </div>
  );
};
