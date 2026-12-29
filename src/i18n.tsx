import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { apiClient } from './lib/api';

export type LocaleCode = string;
export const SUPPORTED_LANGUAGES = [
  ['en','English','English'],['sw','Kiswahili','Swahili'],['fr','Français','French'],['es','Español','Spanish'],['pt','Português','Portuguese'],['ar','العربية','Arabic'],['de','Deutsch','German'],['zh-CN','简体中文','Chinese (Simplified)'],['zh-TW','繁體中文','Chinese (Traditional)'],['ja','日本語','Japanese'],['ko','한국어','Korean'],['hi','हिन्दी','Hindi'],['bn','বাংলা','Bengali'],['ur','اردو','Urdu'],['tr','Türkçe','Turkish'],['it','Italiano','Italian'],['nl','Nederlands','Dutch'],['ru','Русский','Russian'],['id','Bahasa Indonesia','Indonesian'],['ms','Bahasa Melayu','Malay'],['am','አማርኛ','Amharic'],['so','Soomaali','Somali'],['yo','Yorùbá','Yoruba'],['ha','Hausa','Hausa'],['zu','isiZulu','Zulu'],['af','Afrikaans','Afrikaans'],['rw','Ikinyarwanda','Kinyarwanda'],['lg','Luganda','Luganda'],['ne','नेपाली','Nepali'],['fa','فارسی','Persian'],['th','ไทย','Thai'],['vi','Tiếng Việt','Vietnamese'],['pl','Polski','Polish'],['uk','Українська','Ukrainian'],['el','Ελληνικά','Greek'],['he','עברית','Hebrew'],['sv','Svenska','Swedish'],['no','Norsk','Norwegian'],['da','Dansk','Danish'],['fi','Suomi','Finnish'],['cs','Čeština','Czech'],['ro','Română','Romanian'],['hu','Magyar','Hungarian'],['ta','தமிழ்','Tamil'],['te','తెలుగు','Telugu'],['mr','मराठी','Marathi'],['fil','Filipino','Filipino'],['sr','Српски','Serbian'],['hr','Hrvatski','Croatian'],['bg','Български','Bulgarian'],['ca','Català','Catalan'],['et','Eesti','Estonian'],['lt','Lietuvių','Lithuanian'],['lv','Latviešu','Latvian'],['is','Íslenska','Icelandic'],['ga','Gaeilge','Irish'],['cy','Cymraeg','Welsh'],['yo-NG','Yorùbá (Nigeria)','Yoruba (Nigeria)']
] as const;

const dictionaries: Record<string, Record<string,string>> = {
  en: {},
  sw: {
    'Language':'Lugha','Choose language':'Chagua lugha','Search languages':'Tafuta lugha','Save language':'Hifadhi lugha','Language saved':'Lugha imehifadhiwa','Language changes apply to your account and this device.':'Mabadiliko ya lugha yanatumika kwenye akaunti yako na kifaa hiki.',
    'Quick sale':'Uuzaji wa haraka','Scan':'Changanua','Copilot':'Msaidizi wa AI','Dashboard':'Dashibodi','POS':'Mauzo','M-Pesa':'M-Pesa','Stock':'Stoo','Madeni':'Madeni','Settings':'Mipangilio','Sign out':'Ondoka','Open shop menu':'Fungua menyu ya duka','Duka & Business Settings':'Mipangilio ya Duka na Biashara','Business profile':'Wasifu wa biashara','Save changes':'Hifadhi mabadiliko','Inventory':'Hesabu ya bidhaa','Sales':'Mauzo','Purchases':'Manunuzi','Expenses':'Matumizi','Customers':'Wateja','Suppliers':'Wasambazaji','Reports':'Ripoti','Employees':'Wafanyakazi','Point of Sale (POS)':'Mauzo (POS)','M-Pesa Hub':'Kituo cha M-Pesa','Stock & Inventory':'Stoo na Bidhaa','Debtors & Madeni':'Wadaiwa na Madeni','Invoices & Quotes':'Ankara na Makadirio','Store Expenses':'Matumizi ya Duka','Profit & Loss (P&L)':'Faida na Hasara','WhatsApp Promo':'Matangazo ya WhatsApp','Payment Connections':'Miunganisho ya Malipo','M-Pesa Setup':'Mipangilio ya M-Pesa','Platform Admin':'Usimamizi wa Mfumo','Your business overview':'Muhtasari wa biashara yako','Quick barcode, cart & checkout':'Msimbo pau, kikapu na malipo ya haraka','Catalog, pricing & restock alerts':'Orodha ya bidhaa, bei na tahadhari za kuongeza stoo','Customer credit ledger & repayments':'Rekodi za mikopo ya wateja na marejesho','Customer invoices & printable bills':'Ankara za wateja na bili za kuchapisha','Shop utilities, rent & supplies':'Huduma, kodi na vifaa vya duka','Daily revenue, margins & reports':'Mapato ya kila siku, faida na ripoti','Broadcast deals & customer messages':'Tuma ofa na ujumbe kwa wateja','Pochi, bank destinations & product AI':'Pochi, akaunti za benki na AI ya bidhaa','Your Till/Paybill, keys & C2B link':'Till/Paybill yako, funguo na kiungo cha C2B'
  },
  fr: {'Language':'Langue','Choose language':'Choisir la langue','Search languages':'Rechercher des langues','Save language':'Enregistrer la langue','Language saved':'Langue enregistrée','Quick sale':'Vente rapide','Scan':'Scanner','Copilot':'Assistant IA','Dashboard':'Tableau de bord','POS':'Caisse','Stock':'Stock','Settings':'Paramètres','Sign out':'Déconnexion','Inventory':'Inventaire','Sales':'Ventes','Purchases':'Achats','Expenses':'Dépenses','Customers':'Clients','Suppliers':'Fournisseurs','Reports':'Rapports','Employees':'Employés','Point of Sale (POS)':'Point de vente (POS)','M-Pesa Hub':'Centre M-Pesa','Stock & Inventory':'Stock et inventaire','Debtors & Madeni':'Débiteurs','Invoices & Quotes':'Factures et devis','Store Expenses':'Dépenses du magasin','Profit & Loss (P&L)':'Pertes et profits','WhatsApp Promo':'Promotion WhatsApp','Payment Connections':'Connexions de paiement','M-Pesa Setup':'Configuration M-Pesa','Platform Admin':'Administration','Your business overview':'Vue d’ensemble de votre entreprise','Catalog, pricing & restock alerts':'Catalogue, prix et alertes de réapprovisionnement'},
  es: {'Language':'Idioma','Choose language':'Elegir idioma','Search languages':'Buscar idiomas','Save language':'Guardar idioma','Language saved':'Idioma guardado','Quick sale':'Venta rápida','Scan':'Escanear','Copilot':'Asistente IA','Dashboard':'Panel','POS':'Punto de venta','Stock':'Inventario','Settings':'Configuración','Sign out':'Cerrar sesión','Inventory':'Inventario','Sales':'Ventas','Purchases':'Compras','Expenses':'Gastos','Customers':'Clientes','Suppliers':'Proveedores','Reports':'Informes','Employees':'Empleados','Point of Sale (POS)':'Punto de venta (POS)','M-Pesa Hub':'Centro M-Pesa','Stock & Inventory':'Existencias e inventario','Debtors & Madeni':'Deudores','Invoices & Quotes':'Facturas y presupuestos','Store Expenses':'Gastos del negocio','Profit & Loss (P&L)':'Pérdidas y ganancias','WhatsApp Promo':'Promoción por WhatsApp','Payment Connections':'Conexiones de pago','M-Pesa Setup':'Configuración de M-Pesa','Platform Admin':'Administración','Your business overview':'Resumen de tu negocio','Catalog, pricing & restock alerts':'Catálogo, precios y alertas de reposición'},
  ar: {'Language':'اللغة','Choose language':'اختر اللغة','Search languages':'البحث عن اللغات','Save language':'حفظ اللغة','Language saved':'تم حفظ اللغة','Quick sale':'بيع سريع','Scan':'مسح','Copilot':'مساعد ذكي','Dashboard':'لوحة التحكم','POS':'نقطة البيع','Stock':'المخزون','Settings':'الإعدادات','Sign out':'تسجيل الخروج','Inventory':'المخزون','Sales':'المبيعات','Purchases':'المشتريات','Expenses':'المصروفات','Customers':'العملاء','Suppliers':'الموردون','Reports':'التقارير','Employees':'الموظفون','Point of Sale (POS)':'نقطة البيع','M-Pesa Hub':'مركز إم-بيسا','Stock & Inventory':'المخزون والجرد','Debtors & Madeni':'المدينون','Invoices & Quotes':'الفواتير وعروض الأسعار','Store Expenses':'مصاريف المتجر','Profit & Loss (P&L)':'الأرباح والخسائر','WhatsApp Promo':'عروض واتساب','Payment Connections':'اتصالات الدفع','M-Pesa Setup':'إعداد إم-بيسا','Platform Admin':'إدارة المنصة','Your business overview':'نظرة عامة على نشاطك التجاري','Catalog, pricing & restock alerts':'الكتالوج والأسعار وتنبيهات إعادة التخزين'}
};

interface LanguageContextValue { language: LocaleCode; setLanguage: (locale: LocaleCode) => Promise<void>; t: (text: string) => string; isRtl: boolean; }
const LanguageContext = createContext<LanguageContextValue | null>(null);
const STORAGE_KEY = 'duka_preferred_language';

export const LanguageProvider: React.FC<React.PropsWithChildren> = ({ children }) => {
  const [language, setLanguageState] = useState<LocaleCode>(() => {
    if (typeof window === 'undefined') return 'en';
    return localStorage.getItem(STORAGE_KEY) || 'en';
  });
  const setLanguage = useCallback(async (locale: LocaleCode) => {
    const safeLocale = SUPPORTED_LANGUAGES.some(([code]) => code === locale) ? locale : 'en';
    setLanguageState(safeLocale);
    localStorage.setItem(STORAGE_KEY, safeLocale);
    document.documentElement.lang = safeLocale;
    document.documentElement.dir = ['ar','ur','fa','he'].includes(safeLocale) ? 'rtl' : 'ltr';
    try { await apiClient.saveLanguagePreference(safeLocale); } catch { /* retain locally when offline or signed out */ }
  }, []);
  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = ['ar','ur','fa','he'].includes(language) ? 'rtl' : 'ltr';
  }, [language]);
  useEffect(() => {
    const restoreAccountLanguage = async () => {
      try {
        const result = await apiClient.getLanguagePreference();
        if (result?.language && SUPPORTED_LANGUAGES.some(([code]) => code === result.language)) {
          setLanguageState(result.language);
          localStorage.setItem(STORAGE_KEY, result.language);
        }
      } catch { /* signed out, offline, or first connection */ }
    };
    window.addEventListener('duka-authenticated', restoreAccountLanguage);
    return () => window.removeEventListener('duka-authenticated', restoreAccountLanguage);
  }, []);
  const t = useCallback((text: string) => dictionaries[language]?.[text] || text, [language]);
  const value = useMemo(() => ({ language, setLanguage, t, isRtl: ['ar','ur','fa','he'].includes(language) }), [language, setLanguage, t]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('useLanguage must be used inside LanguageProvider');
  return context;
}
