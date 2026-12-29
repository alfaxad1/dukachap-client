import { adminApi, apiClient } from '../lib/api';
import React from 'react';
import {
  ShoppingCart,
  Smartphone,
  Package,
  Users,
  FileText,
  TrendingDown,
  BarChart3,
  MessageSquare,
  Sparkles,
  QrCode,
  PlayCircle,
  CreditCard,
  Landmark,
  Settings,
  Sun,
  Moon,
  X,
  LogOut,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  ChevronRight
} from 'lucide-react';
import { useBusiness } from '../context/BusinessContext';
import { useLanguage } from '../i18n';

export const SidebarNav: React.FC = () => {
  const { t } = useLanguage();
  const {
    activeTab,
    setActiveTab,
    cart,
    analytics,
    settings,
    theme,
    toggleTheme,
    activeUser,
    setIsAuthModalOpen,
    setIsCopilotOpen,
    setIsScannerOpen,
    setIsWalkthroughOpen,
    setIsSubscriptionModalOpen,
    isSidebarOpen,
    setIsSidebarOpen,
    isOnline,
    offlineQueueCount,
    syncOfflineQueue,
    refreshAllData,
    loading
  } = useBusiness();

  const handleSelectTab = (tabId: string) => {
    setActiveTab(tabId);
    // On small screens, close the drawer after selection
    if (window.innerWidth < 1024) {
      setIsSidebarOpen(false);
    }
  };

  const [isPlatformAdmin, setIsPlatformAdmin] = React.useState(false);
  React.useEffect(() => {
    adminApi.me().then((r) => setIsPlatformAdmin(r.isAdmin)).catch(() => setIsPlatformAdmin(false));
  }, []);

  // 1. Core daily operations
  const dailyOperations = [
    { id: 'dashboard', label: 'Dashboard', description: 'Your business overview', icon: BarChart3, badge: null, badgeColor: '' },
    {
      id: 'pos',
      label: 'Point of Sale (POS)',
      description: 'Quick barcode, cart & checkout',
      icon: ShoppingCart,
      badge: cart.length > 0 ? `${cart.length} in cart` : null,
      badgeColor: 'bg-emerald-600 text-white'
    },
    {
      id: 'mpesa',
      label: 'M-Pesa Hub',
      description: `Till ${settings.tillNumber} & STK Push`,
      icon: Smartphone,
      badge: 'Live',
      badgeColor: 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300'
    },
    {
      id: 'inventory',
      label: 'Stock & Inventory',
      description: 'Catalog, pricing & restock alerts',
      icon: Package,
      badge: analytics && analytics.lowStockItemsCount > 0 ? `${analytics.lowStockItemsCount} low` : null,
      badgeColor: 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300'
    },
    {
      id: 'customers',
      label: 'Debtors & Madeni',
      description: 'Customer credit ledger & repayments',
      icon: Users,
      badge: analytics && analytics.debtorsCount > 0 ? `${analytics.debtorsCount} owe` : null,
      badgeColor: 'bg-rose-100 dark:bg-rose-950 text-rose-800 dark:text-rose-300'
    }
  ];

  // 2. Business Management & Records
  const managementOptions = [
    {
      id: 'invoices',
      label: 'Invoices & Quotes',
      description: 'Customer invoices & printable bills',
      icon: FileText
    },
    {
      id: 'expenses',
      label: 'Store Expenses',
      description: 'Shop utilities, rent & supplies',
      icon: TrendingDown
    },
    {
      id: 'analytics',
      label: 'Profit & Loss (P&L)',
      description: 'Daily revenue, margins & reports',
      icon: BarChart3
    },
    {
      id: 'whatsapp',
      label: 'WhatsApp Promo',
      description: 'Broadcast deals & customer messages',
      icon: MessageSquare,
      badge: 'Promo',
      badgeColor: 'bg-green-100 dark:bg-green-950 text-green-800 dark:text-green-300'
    },
    {
      id: 'payments',
      label: 'Payment Connections',
      description: 'Pochi, bank destinations & product AI',
      icon: Landmark
    },
    {
      id: 'mpesa-setup',
      label: 'M-Pesa Setup',
      description: 'Your Till/Paybill, keys & C2B link',
      icon: Smartphone
    },
    ...(isPlatformAdmin
      ? [{
          id: 'admin',
          label: 'Platform Admin',
          description: 'Manage all shops & package payments',
          icon: BarChart3,
          badge: 'Admin',
          badgeColor: 'bg-slate-900 text-white'
        }]
      : [])
  ];

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-40 lg:hidden transition-opacity"
          onClick={() => setIsSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Side Dashboard Drawer (Off-canvas on mobile, fixed left panel on desktop) */}
      <aside
        data-open={isSidebarOpen}
        className={`dc-sidebar fixed lg:static top-0 bottom-0 left-0 z-50 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col justify-between shrink-0 shadow-xl lg:shadow-none transition-transform duration-200 ease-in-out ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Top Header of the Side Dashboard */}
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 shrink-0 rounded-xl bg-emerald-600 flex items-center justify-center text-white font-bold shadow-xs">
              <img src="/duka-chapchap-logo.png" alt="Duka Chapchap" className="w-10 h-10 rounded-xl object-contain bg-white" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white leading-tight">
                {settings.name}
              </h2>
              <div className="flex flex-wrap items-center gap-x-2 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                <span>{t('Dashboard')}</span>
                <span>·</span>
                <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                  Till {settings.tillNumber}
                </span>
              </div>
            </div>
          </div>

          {/* Close button for mobile */}
          <button
            onClick={() => setIsSidebarOpen(false)}
            className="p-1.5 shrink-0 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 lg:hidden"
            title="Close Dashboard"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Quick Sales Performance Snapshot Banner */}
        <div className="px-4 py-2.5 bg-slate-50 dark:bg-slate-850 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
          <div>
            <span className="text-slate-500 dark:text-slate-400">Today Sales: </span>
            <span className="font-bold text-slate-900 dark:text-white">
              {settings.currency} {(analytics?.todaySales || 0).toLocaleString()}
            </span>
          </div>
          <button
            onClick={() => refreshAllData()}
            disabled={loading}
            className="p-1 rounded text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
            title="Refresh database"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-emerald-600' : ''}`} />
          </button>
        </div>

        {/* Scrollable Center: The many options the app can do */}
        <div className="flex-1 overflow-y-auto p-3 space-y-4">
          {/* Section 1: Daily Operations */}
          <div>
            <div className="px-2 pb-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Daily Operations
            </div>
            <div className="space-y-1">
              {dailyOperations.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleSelectTab(item.id)}
                    className={`w-full flex items-center justify-between p-2.5 rounded-xl text-left transition-all ${
                      isActive
                        ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200 border border-emerald-200/80 dark:border-emerald-800/80 font-semibold shadow-2xs'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                          isActive
                            ? 'bg-emerald-600 text-white'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="truncate">
                        <div className="text-xs font-semibold truncate leading-tight">
                          {t(item.label)}
                        </div>
                        <div className="text-[11px] text-slate-400 dark:text-slate-500 font-normal truncate">
                          {t(item.description)}
                        </div>
                      </div>
                    </div>

                    {item.badge && (
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ml-2 ${item.badgeColor}`}>
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Section 2: Management & Back Office */}
          <div>
            <div className="px-2 pb-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Management & Records
            </div>
            <div className="space-y-1">
              {managementOptions.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleSelectTab(item.id)}
                    className={`w-full flex items-center justify-between p-2.5 rounded-xl text-left transition-all ${
                      isActive
                        ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200 border border-emerald-200/80 dark:border-emerald-800/80 font-semibold shadow-2xs'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                          isActive
                            ? 'bg-emerald-600 text-white'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="truncate">
                        <div className="text-xs font-semibold truncate leading-tight">
                          {t(item.label)}
                        </div>
                        <div className="text-[11px] text-slate-400 dark:text-slate-500 font-normal truncate">
                          {t(item.description)}
                        </div>
                      </div>
                    </div>

                    {item.badge && (
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ml-2 ${item.badgeColor}`}>
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Section 3: AI & Store Tools */}
          <div>
            <div className="px-2 pb-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Smart Store Tools
            </div>
            <div className="space-y-1">
              <button
                onClick={() => {
                  setIsCopilotOpen(true);
                  if (window.innerWidth < 1024) setIsSidebarOpen(false);
                }}
                className="w-full flex items-center justify-between p-2 rounded-xl text-left text-slate-700 dark:text-slate-300 hover:bg-purple-50 dark:hover:bg-purple-950/30 transition-colors group"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-7 h-7 rounded-lg bg-purple-100 dark:bg-purple-900/60 text-purple-700 dark:text-purple-300 flex items-center justify-center shrink-0">
                    <Sparkles className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold group-hover:text-purple-700 dark:group-hover:text-purple-300">
                      Duka Copilot AI
                    </div>
                    <div className="text-[10px] text-slate-400 dark:text-slate-500">
                      Smart advice & cashier assistant
                    </div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-300 dark:text-slate-600 group-hover:text-purple-500" />
              </button>

              <button
                onClick={() => {
                  setIsScannerOpen(true);
                  if (window.innerWidth < 1024) setIsSidebarOpen(false);
                }}
                className="w-full flex items-center justify-between p-2 rounded-xl text-left text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors group"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-7 h-7 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 flex items-center justify-center shrink-0">
                    <QrCode className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold">Barcode Scanner</div>
                    <div className="text-[10px] text-slate-400 dark:text-slate-500">
                      Scan product tags or receipts
                    </div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-300 dark:text-slate-600" />
              </button>

              <button
                onClick={() => {
                  setIsWalkthroughOpen(true);
                  if (window.innerWidth < 1024) setIsSidebarOpen(false);
                }}
                className="w-full flex items-center justify-between p-2 rounded-xl text-left text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors group"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-7 h-7 rounded-lg bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 flex items-center justify-center shrink-0">
                    <PlayCircle className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold">Walkthrough & Guide</div>
                    <div className="text-[10px] text-slate-400 dark:text-slate-500">
                      Staff video tour & tutorials
                    </div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-300 dark:text-slate-600" />
              </button>
            </div>
          </div>
        </div>

        {/* =========================================================================
            NECESSARY OPTIONS AT THE BOTTOM (Sticky Pinned Section)
            "and place the necessary ones at the bottom"
            ========================================================================= */}
        <div className="p-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/90 space-y-2 shrink-0">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 px-1">
            System & Settings
          </div>

          {/* 1. Duka Settings */}
          <button
            onClick={() => handleSelectTab('settings')}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
              activeTab === 'settings'
                ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                : 'text-slate-700 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <Settings className="w-4 h-4 text-slate-500 dark:text-slate-400" />
              <span>Duka Settings</span>
            </div>
            <span className="text-[10px] text-slate-400 font-normal">Till & Store</span>
          </button>

          {/* 2. Subscription & Plan */}
          <button
            onClick={() => {
              handleSelectTab('pricing');
              if (window.innerWidth < 1024) setIsSidebarOpen(false);
            }}
            className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 transition-colors"
          >
            <div className="flex items-center gap-2.5">
              <CreditCard className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span className="font-semibold">
                {String(settings.activePlan).startsWith('CUSTOM_') ? (settings.configuration?.selectedSubscription?.name || settings.configuration?.customBusiness?.plans?.find((plan: any) => plan.code === settings.activePlan)?.name || 'Custom business package') : settings.activePlan === 'PRO' ? 'Biashara Pro' : settings.activePlan === 'MULTI_BRANCH' ? 'Multi Branch' : settings.activePlan === 'TRIAL' ? 'Free trial' : 'Kiosk Starter'}
              </span>
            </div>
            <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400 underline">
              Manage Plan
            </span>
          </button>

          {/* 3. Theme Toggle (Day / Night Switch) */}
          <div className="bg-slate-200/70 dark:bg-slate-800 p-0.5 rounded-lg flex items-center justify-between text-xs">
            <button
              onClick={() => {
                if (theme !== 'light') toggleTheme();
              }}
              className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-md text-[11px] font-semibold transition-all ${
                theme === 'light'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400'
              }`}
            >
              <Sun className={`w-3.5 h-3.5 ${theme === 'light' ? 'text-amber-500' : ''}`} />
              <span>Mchana (Day)</span>
            </button>

            <button
              onClick={() => {
                if (theme !== 'dark') toggleTheme();
              }}
              className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-md text-[11px] font-semibold transition-all ${
                theme === 'dark'
                  ? 'bg-slate-950 text-white shadow-2xs'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400'
              }`}
            >
              <Moon className={`w-3.5 h-3.5 ${theme === 'dark' ? 'text-indigo-400' : ''}`} />
              <span>Usiku (Night)</span>
            </button>
          </div>

          {/* 4. Active Staff Session & Switcher */}
          <div className="pt-1 flex items-center justify-between border-t border-slate-200/70 dark:border-slate-800/80">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-slate-800 text-white flex items-center justify-center text-xs font-bold shrink-0">
                {activeUser.name.charAt(0)}
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                  {activeUser.name}
                </div>
                <div className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold tracking-wide uppercase">
                  {activeUser.role}
                </div>
              </div>
            </div>

            <button
              onClick={() => {
                apiClient.logout();
                window.dispatchEvent(new CustomEvent('duka-session-expired'));
                if (window.innerWidth < 1024) setIsSidebarOpen(false);
              }}
              className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              title="Switch Cashier / Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>

          {/* 5. System Sync & Database Status */}
          <div className="flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400 px-1 pt-0.5">
            <span className="flex items-center gap-1.5">
              <span
                className={`w-2 h-2 rounded-full ${
                  isOnline ? 'bg-emerald-500' : 'bg-amber-500 animate-pulse'
                }`}
              />
              {isOnline ? 'PostgreSQL Cloud SQL' : 'Local Offline Mode'}
            </span>
            {offlineQueueCount > 0 ? (
              <button
                onClick={() => syncOfflineQueue()}
                className="font-bold text-amber-600 dark:text-amber-400 underline hover:text-amber-700"
              >
                Sync {offlineQueueCount} sales
              </button>
            ) : (
              <span className="text-emerald-600 dark:text-emerald-400 font-medium">All Synced</span>
            )}
          </div>
        </div>
      </aside>
    </>
  );
};
