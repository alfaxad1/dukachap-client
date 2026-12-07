import React, { useState, useEffect } from 'react';
import {
  X,
  User,
  Phone,
  MapPin,
  Clock,
  ArrowDownLeft,
  ArrowUpRight,
  MessageSquare,
  DollarSign,
  Smartphone,
  CheckCircle2
} from 'lucide-react';
import { useBusiness } from '../context/BusinessContext';
import { Customer, CustomerLedgerEntry } from '../types';
import { apiClient } from '../lib/api';

interface CustomerDetailDrawerProps {
  customer: Customer;
  onClose: () => void;
}

export const CustomerDetailDrawer: React.FC<CustomerDetailDrawerProps> = ({
  customer,
  onClose
}) => {
  const { settings, recordCustomerPayment } = useBusiness();
  const [ledger, setLedger] = useState<CustomerLedgerEntry[]>([]);
  const [loading, setLoading] = useState(true);

  // Repayment form
  const [isRepaying, setIsRepaying] = useState(false);
  const [repayAmount, setRepayAmount] = useState<number>(customer.currentDebt);
  const [repayMethod, setRepayMethod] = useState<'CASH' | 'MPESA'>('MPESA');
  const [mpesaReceipt, setMpesaReceipt] = useState('');

  useEffect(() => {
    const fetchLedger = async () => {
      setLoading(true);
      try {
        const entries = await apiClient.getCustomerLedger(customer.id);
        setLedger(entries);
      } catch (err) {
        console.error('Failed to load ledger:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchLedger();
  }, [customer.id]);

  const handleRecordPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!repayAmount || repayAmount <= 0) return;

    await recordCustomerPayment(
      customer.id,
      repayAmount,
      repayMethod,
      mpesaReceipt || undefined
    );
    setIsRepaying(false);
    // Refresh ledger
    const entries = await apiClient.getCustomerLedger(customer.id);
    setLedger(entries);
  };

  const handleSendWhatsappReminder = () => {
    const cleanPhone = customer.phone.replace(/[^0-9]/g, '');
    const intlPhone = cleanPhone.startsWith('0') ? '254' + cleanPhone.slice(1) : cleanPhone;
    const message = encodeURIComponent(
      `Habari ${customer.name}, kutoka ${settings.name}.\nTunakukumbusha salio lako la bidhaa (Deni) ni ${settings.currency} ${customer.currentDebt.toLocaleString()}.\nTafadhali lipa kupitia M-Pesa Till: ${settings.tillNumber} au fika dukani.\nAsante sana kwa ushirikiano wako!`
    );
    window.open(`https://wa.me/${intlPhone}?text=${message}`, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex justify-end">
      <div className="bg-white dark:bg-slate-900 w-full max-w-md h-full flex flex-col shadow-2xl overflow-hidden animate-in slide-in-from-right duration-200 border-l border-slate-200 dark:border-slate-800">
        {/* Header */}
        <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-850">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-emerald-700 text-white flex items-center justify-center font-bold text-base">
              {customer.name.charAt(0)}
            </div>
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white text-base">{customer.name}</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
                <Phone className="w-3 h-3" />
                {customer.phone}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Financial Summary Card */}
        <div className="p-5 bg-gradient-to-br from-slate-900 to-slate-800 text-white space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-300">Outstanding Balance (Deni):</span>
            <span className="text-xs text-emerald-400 font-mono">
              Limit: {settings.currency} {customer.creditLimit.toLocaleString()}
            </span>
          </div>
          <div className="text-3xl font-black text-rose-300">
            {settings.currency} {customer.currentDebt.toLocaleString()}
          </div>
          <div className="w-full bg-white/20 h-2 rounded-full overflow-hidden">
            <div
              className="bg-rose-500 h-full rounded-full transition-all"
              style={{
                width: `${Math.min(100, (customer.currentDebt / customer.creditLimit) * 100)}%`
              }}
            />
          </div>

          <div className="flex items-center gap-2 pt-2">
            <button
              onClick={() => setIsRepaying(true)}
              disabled={customer.currentDebt <= 0}
              className="flex-1 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors disabled:opacity-40"
            >
              Lipa Deni (Receive Payment)
            </button>
            <button
              onClick={handleSendWhatsappReminder}
              disabled={customer.currentDebt <= 0}
              className="px-3 py-2 rounded-xl bg-green-600 hover:bg-green-500 text-white text-xs font-bold transition-colors flex items-center gap-1.5 disabled:opacity-40"
              title="Send WhatsApp debt reminder"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Reminder</span>
            </button>
          </div>
        </div>

        {/* Repayment Modal Dropdown */}
        {isRepaying && (
          <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 border-b border-emerald-200 dark:border-emerald-800">
            <form onSubmit={handleRecordPayment} className="space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-emerald-950 dark:text-emerald-300">Record Customer Repayment</span>
                <button
                  type="button"
                  onClick={() => setIsRepaying(false)}
                  className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                  Amount Received ({settings.currency}):
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  max={customer.currentDebt}
                  value={repayAmount}
                  onChange={(e) => setRepayAmount(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-emerald-300 dark:border-emerald-700 font-bold text-slate-900 dark:text-white bg-white dark:bg-slate-800"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setRepayMethod('MPESA')}
                  className={`py-1.5 rounded-lg font-bold border ${
                    repayMethod === 'MPESA'
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  M-Pesa Till
                </button>
                <button
                  type="button"
                  onClick={() => setRepayMethod('CASH')}
                  className={`py-1.5 rounded-lg font-bold border ${
                    repayMethod === 'CASH'
                      ? 'bg-slate-900 dark:bg-slate-700 text-white border-slate-900'
                      : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  Cash Drawer
                </button>
              </div>

              {repayMethod === 'MPESA' && (
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                    M-Pesa Receipt Code (Optional):
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. QHK8912LX"
                    value={mpesaReceipt}
                    onChange={(e) => setMpesaReceipt(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-xl border border-emerald-300 dark:border-emerald-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white uppercase font-mono"
                  />
                </div>
              )}

              <button
                type="submit"
                className="w-full py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl shadow-xs"
              >
                Submit Payment Confirmation
              </button>
            </form>
          </div>
        )}

        {/* Ledger History List */}
        <div className="flex-1 overflow-y-auto p-5">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-3">
            Account Statement Ledger
          </h4>

          {loading ? (
            <div className="text-center py-8 text-xs text-slate-400">Loading ledger entries...</div>
          ) : ledger.length === 0 ? (
            <div className="text-center py-8 text-xs text-slate-400">
              No transactions recorded for this debtor yet.
            </div>
          ) : (
            <div className="space-y-3">
              {ledger.map((entry) => (
                <div
                  key={entry.id}
                  className="p-3 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 flex items-start justify-between"
                >
                  <div className="flex items-start gap-2.5">
                    <div
                      className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                        entry.type === 'DEBIT_CREDIT_SALE'
                          ? 'bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300'
                          : 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                      }`}
                    >
                      {entry.type === 'DEBIT_CREDIT_SALE' ? (
                        <ArrowUpRight className="w-4 h-4" />
                      ) : (
                        <ArrowDownLeft className="w-4 h-4" />
                      )}
                    </div>
                    <div>
                      <div className="text-xs font-bold text-slate-900 dark:text-white">
                        {entry.type === 'DEBIT_CREDIT_SALE' ? 'Credit Purchase' : 'Repayment'}
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{entry.notes}</p>
                      <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-1 block">
                        {new Date(entry.date).toLocaleString('en-KE')}
                      </span>
                    </div>
                  </div>

                  <div className="text-right">
                    <div
                      className={`text-xs font-black ${
                        entry.type === 'DEBIT_CREDIT_SALE' ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'
                      }`}
                    >
                      {entry.type === 'DEBIT_CREDIT_SALE' ? '+' : '-'} {settings.currency}{' '}
                      {entry.amount.toLocaleString()}
                    </div>
                    <div className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">
                      Bal: {settings.currency} {entry.balanceAfter.toLocaleString()}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
