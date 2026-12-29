import React from 'react';
import {
  Menu,
  QrCode,
  Sparkles,
  PlusCircle,
  Sun,
  Moon,
  WifiOff
} from 'lucide-react';
import { useBusiness } from '../context/BusinessContext';
import { PWAInstallButton } from './PWAInstallButton';
import { apiClient } from '../lib/api';
import { Button } from './ui/Button';
import { useLanguage, SUPPORTED_LANGUAGES } from '../i18n';

export const HeaderNav: React.FC = () => {
  const { language, setLanguage, t } = useLanguage();
  const {
    settings,
    activeUser,
    setIsScannerOpen,
    setIsQuickEntryOpen,
    setIsCopilotOpen,
    theme,
    toggleTheme,
    isOnline,
    offlineQueueCount,
    syncOfflineQueue,
    toggleSidebar
  } = useBusiness();

  return (
    <header className="dc-shop-header">
      <div className="dc-shop-header-inner">
        <div className="dc-header-brand">
          <Button variant="shop" onClick={toggleSidebar} className="dc-header-icon-button" title="Open shop menu" aria-label="Toggle Side Dashboard"><Menu size={18}/></Button>
          <img className="dc-header-logo" src="/duka-chapchap-logo.png" alt="Duka Chapchap" />
          <div className="min-w-0"><h1 className="truncate">{settings.name}</h1><p className="truncate">Till {settings.tillNumber}<span className="hidden sm:inline"> · {settings.town}</span></p></div>
        </div>
        <div className="dc-header-utilities">
          <Button variant="shop" onClick={() => setIsQuickEntryOpen(true)} className="dc-header-tool" title="Sell an item outside the catalog"><PlusCircle size={14}/>{t('Quick sale')}</Button>
          <Button variant="shop" onClick={() => setIsScannerOpen(true)} className="dc-header-tool" title="Scan a barcode"><QrCode size={14}/>{t('Scan')}</Button>
          <Button variant="shop" onClick={() => setIsCopilotOpen(true)} className="dc-header-tool" title="Open Duka Copilot"><Sparkles size={14}/>{t('Copilot')}</Button>
        </div>
        <div className="dc-header-account">
          <Button variant="shop" onClick={() => syncOfflineQueue()} className="dc-header-icon-button" title={isOnline ? `${offlineQueueCount} sales awaiting sync` : 'Offline'} aria-label="Sync offline sales">
            {isOnline ? <span className="dc-online-dot"/> : <WifiOff size={16}/>}
            {offlineQueueCount > 0 && <span className="text-[10px]">{offlineQueueCount}</span>}
          </Button>
          <label className="sr-only" htmlFor="duka-language-select">{t('Language')}</label>
          <select id="duka-language-select" aria-label={t('Language')} value={language} onChange={(e) => void setLanguage(e.target.value)} className="max-w-[118px] text-xs rounded-lg border border-slate-200 bg-white dark:bg-slate-800 dark:border-slate-700 px-2 py-2">{SUPPORTED_LANGUAGES.map(([code,name]) => <option key={code} value={code}>{name}</option>)}</select>
          <PWAInstallButton compact/>
          <Button variant="shop" onClick={toggleTheme} className="dc-header-icon-button" title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'} aria-label="Toggle Theme">{theme === 'dark' ? <Sun size={16}/> : <Moon size={16}/>}</Button>
          <Button variant="shop" onClick={() => { apiClient.logout(); window.dispatchEvent(new CustomEvent('duka-session-expired')); }} className="dc-header-profile" title="Sign out" aria-label="Sign out">
            <span className="dc-header-icon bg-shop-soft text-shop-primary">{activeUser.name.charAt(0)}</span><span className="dc-header-profile-name">{activeUser.name.split(' ')[0]}</span>
          </Button>
        </div>
      </div>
    </header>
  );
};

