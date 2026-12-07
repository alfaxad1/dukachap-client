import React, { useState } from 'react';
import {
  MessageSquare,
  Send,
  Users,
  Copy,
  CheckCircle2,
  Sparkles,
  ShoppingBag,
  Bell
} from 'lucide-react';
import { useBusiness } from '../context/BusinessContext';

export const WhatsAppMarketingView: React.FC = () => {
  const { customers, settings } = useBusiness();

  const [audienceFilter, setAudienceFilter] = useState<'ALL' | 'DEBTORS' | 'FREQUENT'>('ALL');
  const [selectedTemplate, setSelectedTemplate] = useState<'FLASH_SALE' | 'STOCK_ARRIVAL' | 'CHAMA_DISCOUNT'>('FLASH_SALE');
  const [customMessage, setCustomMessage] = useState('');
  const [copied, setCopied] = useState(false);

  const templates = {
    FLASH_SALE: `🎉 OFA KABAMBE YA WIKIENDI kutoka ${settings.name}!\n\nNunua bidhaa hizi kwa bei ya ofa leo:\n• Unga Jogoo 2kg: KSh 168 tu!\n• Fry-Mate Cooking Oil 1L: KSh 240 tu!\n• Broadways Bread 400g: KSh 62 tu!\n\nLipa chapchap kupitia M-Pesa Till: ${settings.tillNumber} au fika dukani. Karibu tukuhudumie!`,
    STOCK_ARRIVAL: `📦 MZIGO MPYA UMEFIKA!\n\nHabari kutoka ${settings.name}.\nTumepokea bidhaa mpya freshi dukani leo ikiwemo Maziwa, Unga ya Pembe & Jogoo, na sabuni za usafi.\n\nFika dukani sasa au piga simu kwa ${settings.phone} kuweka oda yako!`,
    CHAMA_DISCOUNT: `🤝 HABARI YA BIASHARA!\n\n${settings.name} inawakaribisha wateja wetu wote kwa punguzo maalum la wiki hii.\nTunakubali Cash na Lipa na M-Pesa Till: ${settings.tillNumber}.\n\nAsante kwa kuchagua Duka Chapchap!`
  };

  const activeText = customMessage || templates[selectedTemplate];

  const targetCustomers = customers.filter((c) => {
    if (audienceFilter === 'DEBTORS') return c.currentDebt > 0;
    if (audienceFilter === 'FREQUENT') return c.totalPurchases > 10000;
    return true;
  });

  const handleCopyMessage = () => {
    navigator.clipboard.writeText(activeText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSendToCustomer = (phone: string) => {
    const cleanPhone = phone.replace(/[^0-9]/g, '');
    const intlPhone = cleanPhone.startsWith('0') ? '254' + cleanPhone.slice(1) : cleanPhone;
    window.open(`https://wa.me/${intlPhone}?text=${encodeURIComponent(activeText)}`, '_blank');
  };

  return (
    <div className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto bg-slate-50 dark:bg-slate-950 transition-colors duration-200 space-y-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-emerald-700 to-green-900 rounded-2xl p-6 text-white shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border border-emerald-800">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="px-2.5 py-1 rounded-md text-xs font-black bg-emerald-500 text-white tracking-wider uppercase">
              WhatsApp Broadcast Studio
            </span>
            <span className="text-xs text-emerald-200">Engage Local Shoppers</span>
          </div>
          <h2 className="text-2xl font-black tracking-tight">
            Direct Customer Marketing & Promotions
          </h2>
          <p className="text-sm text-emerald-100/90 mt-1 max-w-xl">
            Drive sales by sending WhatsApp promo broadcasts, flash sales, and new stock alerts directly to your customer base with 1 click.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Template Selector & Composer */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
          <h3 className="font-bold text-slate-900 dark:text-white text-sm flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>Choose Ready-Made Campaign Template</span>
          </h3>

          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={() => {
                setSelectedTemplate('FLASH_SALE');
                setCustomMessage('');
              }}
              className={`p-3 rounded-xl border text-xs font-bold text-left transition-all ${
                selectedTemplate === 'FLASH_SALE' && !customMessage
                  ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500 text-emerald-950 dark:text-emerald-300 shadow-xs'
                  : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-750'
              }`}
            >
              Weekend Flash Sale
            </button>

            <button
              onClick={() => {
                setSelectedTemplate('STOCK_ARRIVAL');
                setCustomMessage('');
              }}
              className={`p-3 rounded-xl border text-xs font-bold text-left transition-all ${
                selectedTemplate === 'STOCK_ARRIVAL' && !customMessage
                  ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500 text-emerald-950 dark:text-emerald-300 shadow-xs'
                  : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-750'
              }`}
            >
              New Stock Arrival
            </button>

            <button
              onClick={() => {
                setSelectedTemplate('CHAMA_DISCOUNT');
                setCustomMessage('');
              }}
              className={`p-3 rounded-xl border text-xs font-bold text-left transition-all ${
                selectedTemplate === 'CHAMA_DISCOUNT' && !customMessage
                  ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500 text-emerald-950 dark:text-emerald-300 shadow-xs'
                  : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-750'
              }`}
            >
              Customer Thank You
            </button>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Customize Promo Copy:
            </label>
            <textarea
              rows={6}
              value={activeText}
              onChange={(e) => setCustomMessage(e.target.value)}
              className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-medium focus:ring-2 focus:ring-emerald-500 font-sans leading-relaxed"
            />
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
            <button
              onClick={handleCopyMessage}
              className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-bold flex items-center gap-1.5 transition-colors"
            >
              {copied ? <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'Copied to Clipboard!' : 'Copy Broadcast Text'}</span>
            </button>
          </div>
        </div>

        {/* Audience Target & 1-Click Send List */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-slate-900 dark:text-white text-sm flex items-center gap-2">
                <Users className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>Audience Target Group ({targetCustomers.length})</span>
              </h3>
            </div>

            <div className="flex items-center gap-2 mb-4">
              <button
                onClick={() => setAudienceFilter('ALL')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                  audienceFilter === 'ALL'
                    ? 'bg-slate-900 dark:bg-emerald-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                All Shoppers ({customers.length})
              </button>
              <button
                onClick={() => setAudienceFilter('FREQUENT')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                  audienceFilter === 'FREQUENT'
                    ? 'bg-slate-900 dark:bg-emerald-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                Top Buyers
              </button>
              <button
                onClick={() => setAudienceFilter('DEBTORS')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                  audienceFilter === 'DEBTORS'
                    ? 'bg-slate-900 dark:bg-emerald-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                Debtors with Balance
              </button>
            </div>

            {/* Customers dispatch list */}
            <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
              {targetCustomers.map((c) => (
                <div
                  key={c.id}
                  className="p-2.5 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 flex items-center justify-between hover:bg-slate-100/70 dark:hover:bg-slate-800/80"
                >
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white">{c.name}</h4>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">{c.phone}</span>
                  </div>

                  <button
                    onClick={() => handleSendToCustomer(c.phone)}
                    className="px-3 py-1.5 rounded-lg bg-green-600 hover:bg-green-700 text-white font-bold text-xs flex items-center gap-1 shadow-xs transition-colors"
                  >
                    <Send className="w-3 h-3" />
                    <span>Send WA</span>
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 rounded-xl text-[11px] text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
            Clicking <strong>Send WA</strong> opens WhatsApp Web or WhatsApp Mobile with the customer's phone and your customized promo message pre-filled.
          </div>
        </div>
      </div>
    </div>
  );
};
