import React, { useEffect, useState } from 'react';
import { Search, X, Loader2, RefreshCw, Smartphone } from 'lucide-react';
import { mpesaApi, MpesaTx } from '../lib/api';

interface Props {
  open: boolean;
  amountDue: number;
  currency: string;
  onClose: () => void;
  onPick: (tx: MpesaTx) => void;
}

/** Lists M-Pesa payments customers made directly to the shop's till/paybill that are not yet linked to a sale. */
export const C2bPaymentPicker: React.FC<Props> = ({ open, amountDue, currency, onClose, onPick }) => {
  const [q, setQ] = useState('');
  const [rows, setRows] = useState<MpesaTx[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = async (query = q) => {
    setLoading(true);
    setError(null);
    try {
      setRows(await mpesaApi.unassignedC2b(query));
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => load(q), 250);
    return () => clearTimeout(t);
  }, [q, open]);

  // Auto refresh every 5s while open so new payments appear.
  useEffect(() => {
    if (!open) return;
    const i = setInterval(() => load(), 5000);
    return () => clearInterval(i);
  }, [open, q]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[60] bg-slate-900/60 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-lg max-h-[85vh] flex flex-col shadow-2xl border border-slate-200 dark:border-slate-800">
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div>
            <h3 className="font-extrabold text-slate-900 dark:text-white">Customer paid to Till/Paybill</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Pick the payment for this sale — amount due {currency} {amountDue.toLocaleString()}</p>
          </div>
          <button onClick={onClose} className="text-slate-400 p-1"><X className="w-5 h-5" /></button>
        </div>
        <div className="p-4 flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              autoFocus
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search code, name, phone or amount"
              className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none"
            />
          </div>
          <button onClick={() => load()} className="px-3 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300" title="Refresh">
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-4 pb-4 space-y-2">
          {error && <div className="text-xs text-rose-600">{error}</div>}
          {!loading && !rows.length && !error && (
            <div className="text-center text-sm text-slate-500 dark:text-slate-400 py-10">
              <Smartphone className="w-8 h-8 mx-auto mb-2 opacity-50" />
              No unassigned payments yet. Ask the customer to pay, it will show here within seconds.
            </div>
          )}
          {rows.map((t) => {
            const enough = t.amount >= amountDue;
            return (
              <button
                key={t.id}
                disabled={!enough}
                onClick={() => onPick(t)}
                className={`w-full text-left p-3 rounded-xl border transition-colors ${enough ? 'border-slate-200 dark:border-slate-700 hover:border-emerald-500 hover:bg-emerald-50/50 dark:hover:bg-emerald-950/30' : 'border-slate-100 dark:border-slate-800 opacity-50 cursor-not-allowed'}`}
              >
                <div className="flex justify-between items-center">
                  <span className="font-mono font-bold text-sm text-slate-900 dark:text-white">{t.receiptNo}</span>
                  <span className="font-black text-emerald-700 dark:text-emerald-400">{currency} {t.amount.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400 mt-1">
                  <span>{t.customerName || 'Customer'} · {t.phoneNumber.length > 13 ? 'phone hidden' : t.phoneNumber}</span>
                  <span>{new Date(t.createdAt).toLocaleTimeString()}</span>
                </div>
                {!enough && <div className="text-[11px] text-rose-600 mt-1">Less than amount due</div>}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
