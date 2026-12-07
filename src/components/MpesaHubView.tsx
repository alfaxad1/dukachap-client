import React, { useState } from 'react';
import {
  Smartphone,
  CheckCircle2,
  Clock,
  AlertTriangle,
  RefreshCw,
  Send,
  Key,
  DollarSign,
  ArrowDownLeft,
  Search,
  Sliders,
  ExternalLink,
  ShieldCheck
} from 'lucide-react';
import { useBusiness } from '../context/BusinessContext';

export const MpesaHubView: React.FC = () => {
  const {
    settings,
    mpesaTransactions,
    analytics,
    sendMpesaStkPush,
    updateSettings,
    refreshAllData,
    loading
  } = useBusiness();

  // Test STK Push form
  const [phone, setPhone] = useState('');
  const [amount, setAmount] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Phone Simulator state
  const [simulatedPrompt, setSimulatedPrompt] = useState<{
    phone: string;
    amount: number;
    till: string;
  } | null>(null);
  const [simulatedPin, setSimulatedPin] = useState('');
  const [simulatedSuccess, setSimulatedSuccess] = useState(false);

  // Credentials config drawer
  const [isConfigOpen, setIsConfigOpen] = useState(false);
  const [consumerKey, setConsumerKey] = useState(settings.mpesaConsumerKey || '');
  const [consumerSecret, setConsumerSecret] = useState(settings.mpesaConsumerSecret || '');
  const [passkey, setPasskey] = useState(settings.mpesaPasskey || '');
  const [tillNo, setTillNo] = useState(settings.tillNumber || '');

  // Filter
  const [search, setSearch] = useState('');

  const handleSendStk = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone || !amount) return;

    setIsSending(true);
    setSuccessMsg(null);
    try {
      await sendMpesaStkPush(phone, Number(amount), settings.tillNumber, customerName || 'Customer');
      setSuccessMsg(`STK Push sent successfully to ${phone}!`);

      // Trigger interactive phone simulator so merchant can test PIN flow
      setSimulatedPrompt({
        phone,
        amount: Number(amount),
        till: settings.tillNumber
      });
      setSimulatedPin('');
      setSimulatedSuccess(false);

      setPhone('');
      setAmount('');
      setCustomerName('');
    } catch (err: any) {
      alert(`STK Push Error: ${err.message}`);
    } finally {
      setIsSending(false);
    }
  };

  const handleSimulatePinSubmit = () => {
    if (simulatedPin.length >= 4) {
      setSimulatedSuccess(true);
      setTimeout(() => {
        setSimulatedPrompt(null);
        refreshAllData();
      }, 1800);
    }
  };

  const handleSaveCredentials = async () => {
    await updateSettings({
      tillNumber: tillNo,
      mpesaConsumerKey: consumerKey,
      mpesaConsumerSecret: consumerSecret,
      mpesaPasskey: passkey
    });
    setIsConfigOpen(false);
  };

  const filteredTx = mpesaTransactions.filter(
    (tx) =>
      tx.receiptNo.toLowerCase().includes(search.toLowerCase()) ||
      tx.phoneNumber.includes(search) ||
      (tx.customerName && tx.customerName.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto bg-slate-50 dark:bg-slate-950 transition-colors duration-200 space-y-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-emerald-800 to-emerald-950 rounded-2xl p-6 text-white shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border border-emerald-900">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="px-2.5 py-1 rounded-md text-xs font-extrabold bg-emerald-500 text-white tracking-wider uppercase">
              Safaricom Daraja API
            </span>
            <span className="text-xs text-emerald-300 font-medium">Instant STK Push & C2B</span>
          </div>
          <h2 className="text-2xl font-black tracking-tight">
            M-Pesa Business Hub & Reconciliations
          </h2>
          <p className="text-sm text-emerald-100/90 mt-1 max-w-xl">
            Collect cashless payments at checkout with instant STK Push prompts to customer phones, reconcile Till receipts, and balance end-of-day accounts.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="bg-white/10 backdrop-blur-md px-4 py-2 rounded-xl border border-white/20 text-center">
            <div className="text-[11px] text-emerald-200 uppercase font-semibold">Active Till</div>
            <div className="text-xl font-mono font-black">{settings.tillNumber}</div>
          </div>
          <button
            onClick={() => setIsConfigOpen(true)}
            className="px-4 py-2.5 rounded-xl bg-white text-emerald-900 font-bold text-xs hover:bg-emerald-50 transition-colors shadow-md flex items-center gap-1.5"
          >
            <Sliders className="w-4 h-4" />
            <span>Daraja Config</span>
          </button>
        </div>
      </div>

      {/* Grid: Push Trigger + Phone Simulator + Daily Reconciliation */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Trigger Instant STK Push */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Smartphone className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>Instant STK Push Prompt</span>
              </h3>
              <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800">
                Till: {settings.tillNumber}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
              Enter customer phone to immediately push an M-Pesa PIN prompt to their screen.
            </p>

            <form onSubmit={handleSendStk} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Customer Phone Number:
                </label>
                <input
                  type="text"
                  required
                  placeholder="0712 345 678 or 254..."
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Amount ({settings.currency}):
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  placeholder="e.g. 500"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Customer Name (Optional):
                </label>
                <input
                  type="text"
                  placeholder="e.g. Mama Kevin"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              {successMsg && (
                <div className="p-2.5 bg-emerald-50 dark:bg-emerald-950/60 rounded-xl text-xs text-emerald-800 dark:text-emerald-300 font-medium flex items-center gap-2 border border-emerald-200 dark:border-emerald-800">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>{successMsg}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={isSending}
                className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md transition-colors flex items-center justify-center gap-2 disabled:opacity-50 mt-2"
              >
                {isSending ? (
                  <span>Sending STK Prompt...</span>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>Send M-Pesa STK Push</span>
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Live Simulator Phone Overlay */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col items-center justify-center relative overflow-hidden">
          <div className="w-full flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-900 dark:text-white">M-Pesa SIM Toolkit Simulator</span>
            <span className="text-[10px] text-slate-400 font-mono">Sandbox Mode</span>
          </div>

          {/* Realistic Phone Screen Shell */}
          <div className="w-64 bg-slate-900 rounded-[2.5rem] p-3 shadow-xl border-4 border-slate-800 relative">
            <div className="w-16 h-3.5 bg-slate-800 rounded-full mx-auto mb-2" />
            <div className="bg-emerald-950 rounded-2xl p-3 text-white min-h-[280px] flex flex-col justify-between border border-emerald-800">
              {simulatedPrompt ? (
                <div>
                  <div className="bg-emerald-900/80 rounded-lg p-2.5 text-center mb-3">
                    <span className="text-[11px] text-emerald-300 uppercase tracking-wider font-bold">
                      Safaricom M-PESA
                    </span>
                    <p className="text-xs font-semibold mt-1">
                      Do you want to pay {settings.currency} {simulatedPrompt.amount.toLocaleString()} to DUKA CHAPCHAP (Till {simulatedPrompt.till})?
                    </p>
                  </div>

                  {!simulatedSuccess ? (
                    <div className="space-y-3">
                      <div className="text-center">
                        <label className="text-[11px] text-emerald-300 block mb-1">
                          Enter M-Pesa PIN:
                        </label>
                        <input
                          type="password"
                          maxLength={4}
                          value={simulatedPin}
                          onChange={(e) => setSimulatedPin(e.target.value)}
                          placeholder="••••"
                          className="w-24 text-center py-1 bg-black/40 border border-emerald-500 rounded text-sm text-white font-mono tracking-widest mx-auto"
                        />
                      </div>
                      <button
                        onClick={handleSimulatePinSubmit}
                        className="w-full py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs"
                      >
                        Send / OK
                      </button>
                    </div>
                  ) : (
                    <div className="text-center py-4 space-y-2">
                      <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
                      <p className="text-xs font-bold text-emerald-200">
                        Payment of {settings.currency} {simulatedPrompt.amount} Confirmed!
                      </p>
                      <p className="text-[10px] text-emerald-400 font-mono">Ref: SHK{Date.now().toString().slice(-6)}</p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center text-center h-full py-10 text-emerald-400/70">
                  <Smartphone className="w-10 h-10 mb-2 opacity-50" />
                  <p className="text-xs font-medium">Ready for STK Push</p>
                  <p className="text-[10px] text-emerald-500/70 mt-1">
                    Send a push from POS or the form to simulate customer phone confirmation.
                  </p>
                </div>
              )}

              <div className="text-center text-[10px] text-emerald-500/60 font-mono mt-2">
                Till: {settings.tillNumber}
              </div>
            </div>
          </div>
        </div>

        {/* End-of-Day Till vs Cash Reconciliation */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>Daily Revenue Reconciliation</span>
              </h3>
              <button
                onClick={() => refreshAllData()}
                className="text-xs text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white flex items-center gap-1"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                Sync
              </button>
            </div>

            <div className="space-y-3">
              <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 rounded-xl border border-emerald-100 dark:border-emerald-800 flex items-center justify-between">
                <div>
                  <span className="text-xs text-emerald-800 dark:text-emerald-300 font-medium">M-Pesa Till Balance:</span>
                  <div className="text-lg font-black text-emerald-950 dark:text-emerald-200">
                    {settings.currency} {(analytics?.cashVsMpesaRatio.mpesaTotal || 0).toLocaleString()}
                  </div>
                </div>
                <Smartphone className="w-6 h-6 text-emerald-600 dark:text-emerald-400 opacity-80" />
              </div>

              <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-between">
                <div>
                  <span className="text-xs text-slate-600 dark:text-slate-300 font-medium">Cash in Drawer:</span>
                  <div className="text-lg font-black text-slate-900 dark:text-white">
                    {settings.currency} {(analytics?.cashVsMpesaRatio.cashTotal || 0).toLocaleString()}
                  </div>
                </div>
                <DollarSign className="w-6 h-6 text-slate-600 dark:text-slate-300 opacity-80" />
              </div>

              <div className="p-3 bg-amber-50 dark:bg-amber-950/40 rounded-xl border border-amber-200 dark:border-amber-800 flex items-center justify-between">
                <div>
                  <span className="text-xs text-amber-800 dark:text-amber-300 font-medium">Credit / Madeni Sales:</span>
                  <div className="text-lg font-black text-amber-950 dark:text-amber-200">
                    {settings.currency} {(analytics?.cashVsMpesaRatio.creditTotal || 0).toLocaleString()}
                  </div>
                </div>
                <AlertTriangle className="w-6 h-6 text-amber-600 dark:text-amber-400 opacity-80" />
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-bold text-slate-900 dark:text-white">
              <span>Total Reconciled Sales:</span>
              <span className="text-sm font-black text-emerald-700 dark:text-emerald-400">
                {settings.currency} {(analytics?.todaySales || 0).toLocaleString()}
              </span>
            </div>
          </div>

          <div className="mt-4 p-2.5 bg-slate-50 dark:bg-slate-800/80 rounded-xl text-[11px] text-slate-500 dark:text-slate-400 border border-slate-200/50 dark:border-slate-700/50">
            M-Pesa funds settle directly to your Safaricom merchant settlement bank or Nominated Number at midnight.
          </div>
        </div>
      </div>

      {/* Transaction History Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-bold text-slate-900 dark:text-white text-sm">
              M-Pesa Transaction Log ({filteredTx.length})
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Real-time audit log of all C2B Till and STK Push receipts
            </p>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search receipt or phone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider text-[10px]">
              <tr>
                <th className="py-3 px-4">Receipt No</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Phone Number</th>
                <th className="py-3 px-4">Type</th>
                <th className="py-3 px-4">Amount</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Date & Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium text-slate-700 dark:text-slate-300">
              {filteredTx.map((tx) => (
                <tr key={tx.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                  <td className="py-3 px-4 font-mono font-bold text-slate-900 dark:text-white">
                    {tx.receiptNo}
                  </td>
                  <td className="py-3 px-4">{tx.customerName || 'Walk-in Mteja'}</td>
                  <td className="py-3 px-4 font-mono">{tx.phoneNumber}</td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700">
                      {tx.type}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">
                    {settings.currency} {tx.amount.toLocaleString()}
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        tx.status === 'SUCCESS'
                          ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                          : tx.status === 'PENDING'
                          ? 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800'
                          : 'bg-rose-100 dark:bg-rose-950 text-rose-800 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
                      }`}
                    >
                      {tx.status === 'SUCCESS' && <CheckCircle2 className="w-3 h-3" />}
                      {tx.status === 'PENDING' && <Clock className="w-3 h-3" />}
                      {tx.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-slate-500 dark:text-slate-400 text-[11px]">
                    {new Date(tx.transactionDate).toLocaleString('en-KE')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Daraja API Configuration Modal */}
      {isConfigOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                <h3 className="font-bold text-slate-900 dark:text-white text-base">
                  Safaricom Daraja API Configuration
                </h3>
              </div>
              <button
                onClick={() => setIsConfigOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                ✕
              </button>
            </div>

            <div className="py-4 space-y-3 text-xs">
              <p className="text-slate-600 dark:text-slate-400">
                To connect your live Safaricom Till or Paybill, enter your credentials from the Safaricom Developer Portal (daraja.safaricom.co.ke).
              </p>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Business Till Number / Shortcode:
                </label>
                <input
                  type="text"
                  value={tillNo}
                  onChange={(e) => setTillNo(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-xl font-mono text-sm focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Consumer Key:
                </label>
                <input
                  type="password"
                  placeholder="Paste Daraja Consumer Key..."
                  value={consumerKey}
                  onChange={(e) => setConsumerKey(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-xl font-mono focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Consumer Secret:
                </label>
                <input
                  type="password"
                  placeholder="Paste Daraja Consumer Secret..."
                  value={consumerSecret}
                  onChange={(e) => setConsumerSecret(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-xl font-mono focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Online Passkey (Lipa na M-Pesa Online):
                </label>
                <input
                  type="password"
                  placeholder="Paste Daraja Passkey..."
                  value={passkey}
                  onChange={(e) => setPasskey(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-xl font-mono focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div className="p-3 bg-amber-50 dark:bg-amber-950/40 rounded-xl border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200 text-[11px] leading-relaxed">
                <strong>Deployment Note:</strong> When deploying to production on your custom domain, set your Daraja Callback URL to <code>https://yourdomain.co.ke/api/mpesa/callback</code>. When keys are empty, Duka Chapchap operates in certified Sandbox simulation mode.
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-2">
              <button
                onClick={() => setIsConfigOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveCredentials}
                className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md"
              >
                Save Settings
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
