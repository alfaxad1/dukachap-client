import React, { useState } from 'react';
import {
  Settings,
  Save,
  Store,
  Smartphone,
  FileText,
  DollarSign,
  CheckCircle2,
  Sun,
  Moon,
  Palette,
  Wifi,
  WifiOff,
  RefreshCw,
  Download
} from 'lucide-react';
import { useBusiness } from '../context/BusinessContext';
import { PWAInstallButton } from './PWAInstallButton';
import { useLanguage, SUPPORTED_LANGUAGES } from '../i18n';

export const SettingsView: React.FC = () => {
  const { language, setLanguage, t } = useLanguage();
  const {
    settings,
    updateSettings,
    addNotification,
    theme,
    toggleTheme,
    isOnline,
    offlineQueueCount,
    syncOfflineQueue
  } = useBusiness();

  const [name, setName] = useState(settings.name);
  const [tagline, setTagline] = useState(settings.tagline);
  const [tillNumber, setTillNumber] = useState(settings.tillNumber);
  const [paybillNumber, setPaybillNumber] = useState(settings.paybillNumber);
  const [accountNumber, setAccountNumber] = useState(settings.accountNumber);
  const [bankName, setBankName] = useState(settings.bankName || '');
  const [bankAccountName, setBankAccountName] = useState(settings.bankAccountName || '');
  const [preferredPaymentMethod, setPreferredPaymentMethod] = useState<'MPESA_TILL' | 'MPESA_PAYBILL' | 'BANK_TRANSFER'>(
    settings.preferredPaymentMethod || 'MPESA_TILL'
  );
  const [phone, setPhone] = useState(settings.phone);
  const [email, setEmail] = useState(settings.email);
  const [address, setAddress] = useState(settings.address);
  const [town, setTown] = useState(settings.town);
  const [kraPin, setKraPin] = useState(settings.kraPin || '');
  const [currency, setCurrency] = useState(settings.currency);
  const [receiptFooterMessage, setReceiptFooterMessage] = useState(settings.receiptFooterMessage);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateSettings({
      name,
      tagline,
      tillNumber,
      paybillNumber,
      accountNumber,
      bankName,
      bankAccountName,
      preferredPaymentMethod,
      phone,
      email,
      address,
      town,
      kraPin,
      currency,
      receiptFooterMessage
    });
    addNotification('success', 'Business profile, bank accounts, and receipt details updated successfully!');
  };

  return (
    <div className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto bg-slate-50 dark:bg-slate-950 transition-colors duration-200 space-y-6">
      <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
        <div className="flex items-center gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center">
            <Store className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
              Duka & Business Settings
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Configure your store branding, Till numbers, KRA PIN, and receipt footer.
            </p>
          </div>
        </div>

        <div className="mt-5 p-4 rounded-xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50/70 dark:bg-emerald-950/30 max-w-3xl">
          <label htmlFor="duka-settings-language" className="block font-bold text-slate-800 dark:text-white mb-2">{t('Language')}</label>
          <select id="duka-settings-language" value={language} onChange={(e) => void setLanguage(e.target.value)} className="w-full sm:max-w-sm px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white">
            {SUPPORTED_LANGUAGES.map(([code, name, englishName]) => <option key={code} value={code}>{name} — {englishName}</option>)}
          </select>
          <p className="mt-2 text-[11px] text-slate-600 dark:text-slate-400">{t('Language changes apply to your account and this device.')}</p>
        </div>

        <form onSubmit={handleSave} className="py-6 space-y-5 text-xs max-w-3xl">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Duka / Business Name:</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-bold focus:ring-1 focus:ring-emerald-500"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Motto / Tagline:</label>
              <input
                type="text"
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-1 focus:ring-emerald-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Lipa na M-Pesa Till Number:
              </label>
              <input
                type="text"
                required
                value={tillNumber}
                onChange={(e) => setTillNumber(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-mono font-bold text-emerald-800 dark:text-emerald-400 focus:ring-1 focus:ring-emerald-500"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Paybill Number:
              </label>
              <input
                type="text"
                value={paybillNumber}
                onChange={(e) => setPaybillNumber(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono focus:ring-1 focus:ring-emerald-500"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Account Number:
              </label>
              <input
                type="text"
                value={accountNumber}
                onChange={(e) => setAccountNumber(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono focus:ring-1 focus:ring-emerald-500"
              />
            </div>
          </div>

          {/* Direct Merchant Bank & Payment Destination */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-slate-900 dark:text-white text-xs">Merchant Direct Settlement Destination</h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Customers pay directly into your shop's designated Till, Paybill or Bank account.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Preferred Payment Channel:
                </label>
                <select
                  value={preferredPaymentMethod}
                  onChange={(e) => setPreferredPaymentMethod(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-850 text-slate-900 dark:text-white text-xs font-semibold focus:ring-1 focus:ring-emerald-500"
                >
                  <option value="MPESA_TILL">M-Pesa Buy Goods Till</option>
                  <option value="MPESA_PAYBILL">M-Pesa Paybill</option>
                  <option value="BANK_TRANSFER">Direct Bank Transfer / EFT</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Shop Bank Name (Optional):
                </label>
                <input
                  type="text"
                  placeholder="e.g. Equity Bank, KCB, Co-op"
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-850 text-slate-900 dark:text-white text-xs focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Bank Account Holder Name:
                </label>
                <input
                  type="text"
                  placeholder="e.g. Wanjohi Enterprises Ltd"
                  value={bankAccountName}
                  onChange={(e) => setBankAccountName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-850 text-slate-900 dark:text-white text-xs focus:ring-1 focus:ring-emerald-500"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Store Telephone:</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-1 focus:ring-emerald-500"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Town / County:</label>
              <input
                type="text"
                value={town}
                onChange={(e) => setTown(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-1 focus:ring-emerald-500"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">KRA PIN Number:</label>
              <input
                type="text"
                placeholder="P05..."
                value={kraPin}
                onChange={(e) => setKraPin(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-mono text-slate-900 dark:text-white uppercase focus:ring-1 focus:ring-emerald-500"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Physical Location Address:</label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-1 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Thermal Receipt Footer Message:</label>
            <textarea
              rows={2}
              value={receiptFooterMessage}
              onChange={(e) => setReceiptFooterMessage(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-1 focus:ring-emerald-500"
            />
          </div>

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end">
            <button
              type="submit"
              className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md flex items-center gap-2"
            >
              <Save className="w-4 h-4" />
              <span>Save Business Settings</span>
            </button>
          </div>
        </form>
      </div>

      {/* Theme & Display Appearance Settings Card */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
        <div className="flex items-center gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center">
            <Palette className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
              Theme & Display Mode (Muonekano wa Mfumo)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Switch between Light Mode and Dark Mode for comfortable viewing in bright daylight or low-light evening shifts.
            </p>
          </div>
        </div>

        <div className="pt-6 space-y-4 max-w-3xl">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Light Mode Card */}
            <div
              onClick={() => {
                if (theme !== 'light') toggleTheme();
              }}
              className={`p-5 rounded-2xl border-2 cursor-pointer transition-all ${
                theme === 'light'
                  ? 'border-emerald-600 bg-emerald-50/50 shadow-sm ring-2 ring-emerald-500/20'
                  : 'border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/40 hover:border-slate-300 dark:hover:border-slate-600'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
                  <Sun className="w-5 h-5" />
                </div>
                {theme === 'light' ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-100 px-2.5 py-0.5 rounded-full">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Active
                  </span>
                ) : (
                  <span className="text-[11px] font-medium text-slate-400">Select</span>
                )}
              </div>
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white mb-1">
                Light Mode (Mchana)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Clean daylight theme with crisp black-on-white contrast. Recommended for open retail counters, outdoor kiosks, and sunny shopfronts.
              </p>
            </div>

            {/* Dark Mode Card */}
            <div
              onClick={() => {
                if (theme !== 'dark') toggleTheme();
              }}
              className={`p-5 rounded-2xl border-2 cursor-pointer transition-all ${
                theme === 'dark'
                  ? 'border-emerald-500 bg-emerald-950/30 shadow-sm ring-2 ring-emerald-500/20'
                  : 'border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/40 hover:border-slate-300 dark:hover:border-slate-600'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-950 text-indigo-400 border border-indigo-800 flex items-center justify-center">
                  <Moon className="w-5 h-5" />
                </div>
                {theme === 'dark' ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-300 bg-emerald-950 border border-emerald-800 px-2.5 py-0.5 rounded-full">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Active
                  </span>
                ) : (
                  <span className="text-[11px] font-medium text-slate-400">Select</span>
                )}
              </div>
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white mb-1">
                Dark Mode (Shift ya Usiku)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Deep slate palette with subdued eye-comfort colors. Recommended for late night cashier shifts, low-light kiosks, and reducing screen glare.
              </p>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300 flex items-center justify-between">
            <div>
              <span className="font-bold text-slate-800 dark:text-slate-200">Current Active Mode: </span>
              <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                {theme === 'dark' ? 'Dark Mode (Shift ya Usiku)' : 'Light Mode (Mchana)'}
              </span>
            </div>
            <button
              onClick={toggleTheme}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:opacity-90 transition-opacity"
            >
              Toggle to {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
            </button>
          </div>
        </div>
      </div>

      {/* Offline Capabilities & PWA Storage Card */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
        <div className="flex items-center gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center">
            <Wifi className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
              Offline Capability & PWA Sync (Mtandao & Hifadhi)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              The Service Worker pre-caches your store shell, catalog, and debt records so you can continue selling with zero internet.
            </p>
          </div>
        </div>

        <div className="pt-6 space-y-4 max-w-3xl text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700">
              <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Service Worker Engine</span>
              <div className="font-extrabold text-sm text-emerald-600 dark:text-emerald-400 mt-1 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                <span>Active & Precaching</span>
              </div>
              <span className="text-[10px] text-slate-400 mt-0.5 block">Vite PWA / Cache-First</span>
            </div>

            <div className="p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700">
              <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Current Network Status</span>
              <div className="font-extrabold text-sm text-slate-900 dark:text-white mt-1 flex items-center gap-1.5">
                {isOnline ? (
                  <>
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                    <span>Online & Connected</span>
                  </>
                ) : (
                  <>
                    <WifiOff className="w-4 h-4 text-amber-500" />
                    <span className="text-amber-600 dark:text-amber-400">Offline Mode Active</span>
                  </>
                )}
              </div>
              <span className="text-[10px] text-slate-400 mt-0.5 block">Auto-reconnects on signal</span>
            </div>

            <div className="p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700">
              <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Offline Sales Queue</span>
              <div className="font-extrabold text-sm text-slate-900 dark:text-white mt-1">
                {offlineQueueCount} Transactions Queued
              </div>
              <span className="text-[10px] text-slate-400 mt-0.5 block">Auto-synced on reconnect</span>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <h4 className="font-bold text-slate-900 dark:text-white text-xs">
                Install Duka Chapchap on Desktop / Mobile Screen
              </h4>
              <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">
                Launches without a browser URL bar in standalone full-screen mode for high-speed kiosk POS operation.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <PWAInstallButton />
              {offlineQueueCount > 0 && (
                <button
                  onClick={() => syncOfflineQueue()}
                  className="px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5 shadow-xs"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Sync Queue Now</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
