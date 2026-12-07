import React, { useState } from 'react';
import {
  PlayCircle,
  X,
  ChevronRight,
  ChevronLeft,
  CheckCircle2,
  ShoppingCart,
  Smartphone,
  Users,
  Sparkles
} from 'lucide-react';
import { useBusiness } from '../context/BusinessContext';

export const AppWalkthroughVideo: React.FC = () => {
  const { isWalkthroughOpen, setIsWalkthroughOpen, setActiveTab } = useBusiness();
  const [currentStep, setCurrentStep] = useState(0);

  if (!isWalkthroughOpen) return null;

  const steps = [
    {
      title: 'Fast Kenyan Retail POS',
      subtitle: 'Sell products in seconds with barcode scanner or catalog tap',
      icon: ShoppingCart,
      color: 'bg-emerald-600',
      bullets: [
        'Scan manufacturer barcodes or tap category shelves (Unga, Milk, Bread, Cooking Oil).',
        'Support for single sales, carton discounts, and miscellaneous non-catalog items.',
        'Immediate cash change calculation and thermal slip receipt printing.'
      ],
      tabTarget: 'pos'
    },
    {
      title: 'Direct M-Pesa STK Push',
      subtitle: 'No more waiting for customer SMS confirmations or fake messages',
      icon: Smartphone,
      color: 'bg-green-600',
      bullets: [
        'Enter customer Safaricom number at checkout.',
        'Customer immediately receives M-Pesa PIN prompt on their phone screen.',
        'Transaction validates automatically against your Till / Paybill with zero fraud.'
      ],
      tabTarget: 'mpesa'
    },
    {
      title: 'Debtors & Madeni Ledger',
      subtitle: 'Eliminate lost money written in tatty paper counter notebooks',
      icon: Users,
      color: 'bg-rose-600',
      bullets: [
        'Issue credit ("Kukopesha") with strict customer credit limits.',
        'Track exact transaction history: items borrowed vs repayments made.',
        'Send polite, personalized WhatsApp debt reminders in Swahili with your Till number.'
      ],
      tabTarget: 'customers'
    },
    {
      title: 'Duka Copilot AI & WhatsApp Marketing',
      subtitle: 'Grow your biashara with Google Gemini business intelligence',
      icon: Sparkles,
      color: 'bg-purple-600',
      bullets: [
        'Ask Duka Copilot for real-time restocking suggestions, profit margins, and trend analysis.',
        'Generate 1-click WhatsApp weekend flash sale broadcasts for regular shoppers.',
        'Complete end-of-day reconciliation: Cash drawer vs M-Pesa Till.'
      ],
      tabTarget: 'analytics'
    }
  ];

  const step = steps[currentStep];
  const Icon = step.icon;

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      setIsWalkthroughOpen(false);
      setCurrentStep(0);
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-100 dark:border-slate-800 flex flex-col justify-between">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <PlayCircle className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <h3 className="font-black text-slate-900 dark:text-white text-sm">
              Duka Chapchap Operating System Tour
            </h3>
          </div>
          <button
            onClick={() => setIsWalkthroughOpen(false)}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step Visual Card */}
        <div className="my-6 space-y-4">
          <div className="flex items-center gap-3">
            <div className={`w-12 h-12 rounded-2xl ${step.color} text-white flex items-center justify-center shadow-md`}>
              <Icon className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                Step {currentStep + 1} of {steps.length}
              </span>
              <h2 className="text-xl font-black text-slate-900 dark:text-white leading-tight">
                {step.title}
              </h2>
            </div>
          </div>

          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
            {step.subtitle}
          </p>

          <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-2.5">
            {step.bullets.map((b, idx) => (
              <div key={idx} className="flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                <span>{b}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Progress & Navigation */}
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            {steps.map((_, i) => (
              <div
                key={i}
                className={`h-1.5 rounded-full transition-all ${
                  i === currentStep ? 'w-6 bg-emerald-600' : 'w-1.5 bg-slate-200 dark:bg-slate-700'
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-2">
            {currentStep > 0 && (
              <button
                onClick={handlePrev}
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-1"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Back</span>
              </button>
            )}

            <button
              onClick={handleNext}
              className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md flex items-center gap-1.5 transition-colors"
            >
              <span>{currentStep === steps.length - 1 ? 'Start Selling' : 'Next Step'}</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
