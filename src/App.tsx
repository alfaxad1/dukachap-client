import React from 'react';
import { useBusiness } from './context/BusinessContext';
import { Outlet } from '@tanstack/react-router';
import { HeaderNav } from './components/HeaderNav';
import { SidebarNav } from './components/SidebarNav';
import { useLanguage } from './i18n';

// Modals & Drawers
import { ReceiptModal } from './components/ReceiptModal';
import { ScannerModal } from './components/ScannerModal';
import { QuickEntryModal } from './components/QuickEntryModal';
import { AiCopilotDrawer } from './components/AiCopilotDrawer';
import { SubscriptionModal } from './components/SubscriptionModal';
import { AppWalkthroughVideo } from './components/AppWalkthroughVideo';
import { OfflineIndicator } from './components/OfflineIndicator';

// Icons for mobile bottom bar
import { ShoppingCart, Smartphone, Package, Users, LayoutGrid, X } from 'lucide-react';

export const MainLayout: React.FC = () => {
  const { t } = useLanguage();
  const {
    activeTab,
    setActiveTab,
    notifications,
    dismissNotification,
    cart,
    toggleSidebar,
    isSidebarOpen
  } = useBusiness();

  const isMoreActive =
    isSidebarOpen ||
    ['invoices', 'expenses', 'analytics', 'whatsapp', 'settings', 'pricing', 'mpesa-setup', 'payments', 'admin'].includes(activeTab);

  return (
    <div className="dc-shop flex flex-col bg-shop-background text-shop-foreground pb-16 lg:pb-0">
      {/* Top Header */}
      <HeaderNav />

      {/* Offline Status & Sync Banner */}
      <OfflineIndicator />

      {/* Body: Side Dashboard + Main Content View */}
      <div className="dc-shop-body flex-1 flex overflow-hidden">
        <SidebarNav />
        <main className="dc-shop-main flex-1 flex flex-col overflow-y-auto">
          <Outlet />
        </main>
      </div>

      {/* Global Modals & Drawers */}
      <ReceiptModal />
      <ScannerModal />
      <QuickEntryModal />
      <AiCopilotDrawer />
      <SubscriptionModal />
      <AppWalkthroughVideo />

      {/* Mobile Bottom Navigation Bar: Primary operations + Side Dashboard menu trigger */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 z-30 flex items-center justify-around py-2 px-1 shadow-lg">
        <button
          onClick={() => setActiveTab('pos')}
          className={`flex flex-col items-center gap-1 text-[10px] font-semibold transition-colors relative ${
            activeTab === 'pos' ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          <ShoppingCart className="w-5 h-5" />
          <span>{t('POS')}</span>
          {cart.length > 0 && (
            <span className="absolute -top-1 right-1 w-4 h-4 bg-emerald-600 text-white rounded-full flex items-center justify-center text-[9px] font-bold">
              {cart.length}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab('mpesa')}
          className={`flex flex-col items-center gap-1 text-[10px] font-semibold transition-colors ${
            activeTab === 'mpesa' ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          <Smartphone className="w-5 h-5" />
          <span>{t('M-Pesa')}</span>
        </button>

        <button
          onClick={() => setActiveTab('inventory')}
          className={`flex flex-col items-center gap-1 text-[10px] font-semibold transition-colors ${
            activeTab === 'inventory' ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          <Package className="w-5 h-5" />
          <span>{t('Stock')}</span>
        </button>

        <button
          onClick={() => setActiveTab('customers')}
          className={`flex flex-col items-center gap-1 text-[10px] font-semibold transition-colors ${
            activeTab === 'customers' ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          <Users className="w-5 h-5" />
          <span>{t('Madeni')}</span>
        </button>

        <button
          onClick={toggleSidebar}
          className={`flex flex-col items-center gap-1 text-[10px] font-semibold transition-colors ${
            isMoreActive ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-500 dark:text-slate-400'
          }`}
          title="Open Side Dashboard for all other features & settings"
        >
          <LayoutGrid className="w-5 h-5" />
          <span>{t('Dashboard')}</span>
        </button>
      </nav>

      {/* Toast Notifications Overlay */}
      {notifications.length > 0 && (
        <div className="dc-toasts fixed bottom-20 lg:bottom-5 right-5 z-50 space-y-2 max-w-sm w-full pointer-events-none">
          {notifications.map((n) => (
            <div
              key={n.id}
              className={`p-3 rounded-xl shadow-lg border text-xs font-semibold flex items-center justify-between pointer-events-auto transition-all ${
                n.type === 'success'
                  ? 'bg-emerald-900 text-white border-emerald-800'
                  : n.type === 'error'
                  ? 'bg-rose-900 text-white border-rose-800'
                  : 'bg-slate-900 text-white border-slate-800'
              }`}
            >
              <span>{n.message}</span>
              <button
                onClick={() => dismissNotification(n.id)}
                className="text-white/60 hover:text-white ml-2"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MainLayout;
