import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  Product,
  Customer,
  Sale,
  Expense,
  Invoice,
  MpesaTransaction,
  BusinessSettings,
  AnalyticsSummary,
  CartItem,
  UserSession,
  SalePayment
} from '../types';
import { apiClient } from '../lib/api';
import { useNavigate, useRouterState } from '@tanstack/react-router';
import type { VerifiedSession } from '../lib/session';

interface NotificationItem {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}

interface BusinessContextType {
  products: Product[];
  customers: Customer[];
  sales: Sale[];
  expenses: Expense[];
  invoices: Invoice[];
  mpesaTransactions: MpesaTransaction[];
  settings: BusinessSettings;
  analytics: AnalyticsSummary | null;
  loading: boolean;
  error: string | null;

  // Offline & Connectivity
  isOnline: boolean;
  offlineQueueCount: number;
  syncOfflineQueue: () => Promise<void>;

  // Navigation & Modals
  activeTab: string;
  setActiveTab: (tab: string) => void;
  selectedCustomerForDebt: Customer | null;
  setSelectedCustomerForDebt: (customer: Customer | null) => void;
  selectedSaleForReceipt: Sale | null;
  setSelectedSaleForReceipt: (sale: Sale | null) => void;
  isScannerOpen: boolean;
  setIsScannerOpen: (open: boolean) => void;
  isQuickEntryOpen: boolean;
  setIsQuickEntryOpen: (open: boolean) => void;
  isCopilotOpen: boolean;
  setIsCopilotOpen: (open: boolean) => void;
  isAuthModalOpen: boolean;
  setIsAuthModalOpen: (open: boolean) => void;
  isWalkthroughOpen: boolean;
  setIsWalkthroughOpen: (open: boolean) => void;
  isSubscriptionModalOpen: boolean;
  setIsSubscriptionModalOpen: (open: boolean) => void;
  isOwnerBillingOpen: boolean;
  setIsOwnerBillingOpen: (open: boolean) => void;
  isSidebarOpen: boolean;
  setIsSidebarOpen: (open: boolean) => void;
  toggleSidebar: () => void;

  // Theme
  theme: 'light' | 'dark';
  toggleTheme: () => void;

  // Active User / Role
  activeUser: UserSession;
  setActiveUser: (user: UserSession) => void;

  // Cart
  cart: CartItem[];
  addToCart: (product: Product, quantity?: number) => void;
  removeFromCart: (productId: string) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  cartDiscount: number;
  setCartDiscount: (discount: number) => void;
  clearCart: () => void;
  cartSubtotal: number;
  cartTotal: number;

  // Operations
  refreshAllData: () => Promise<void>;
  processCheckout: (payment: SalePayment, customerId?: string, customerName?: string) => Promise<Sale>;
  addProduct: (product: Omit<Product, 'id' | 'updatedAt'>) => Promise<void>;
  updateProduct: (id: string, updates: Partial<Product>) => Promise<void>;
  adjustStock: (id: string, delta: number) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  addCustomer: (customer: Omit<Customer, 'id' | 'currentDebt' | 'totalPurchases' | 'createdAt'>) => Promise<Customer>;
  recordCustomerPayment: (customerId: string, amount: number, method: 'CASH' | 'MPESA', mpesaReceipt?: string, notes?: string) => Promise<void>;
  addExpense: (expense: Omit<Expense, 'id' | 'date'>) => Promise<void>;
  deleteExpense: (id: string) => Promise<void>;
  createInvoice: (invoice: Omit<Invoice, 'id' | 'invoiceNo' | 'createdAt'>) => Promise<void>;
  updateInvoice: (id: string, updates: Partial<Invoice>) => Promise<void>;
  sendMpesaStkPush: (phone: string, amount: number, ref?: string, name?: string) => Promise<MpesaTransaction>;
  updateSettings: (updates: Partial<BusinessSettings>) => Promise<void>;

  // Notifications
  notifications: NotificationItem[];
  addNotification: (type: 'success' | 'error' | 'info', message: string) => void;
  dismissNotification: (id: string) => void;
}

const OFFLINE_KEYS = {
  PRODUCTS: 'duka_offline_products',
  CUSTOMERS: 'duka_offline_customers',
  SETTINGS: 'duka_offline_settings',
  SALES_QUEUE: 'duka_offline_sales_queue',
  ADJUSTMENTS_QUEUE: 'duka_offline_adjustments_queue',
};

function readOfflineStorage<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeOfflineStorage<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.warn(`[OfflineStorage] Failed to write ${key}:`, e);
  }
}

const DEFAULT_SETTINGS: BusinessSettings = {
  id: 'biz-001',
  name: 'Duka Chapchap Biashara Hub',
  tagline: 'Huduma Bora, Bei Nafuu & Malipo Chapchap',
  tillNumber: '592810',
  paybillNumber: '400200',
  accountNumber: 'DUKACHAP',
  phone: '0712345678',
  email: 'dukachapchap@biashara.ke',
  address: 'Shop #4, Stage Road, Opp. Equity Bank',
  town: 'Nairobi',
  kraPin: 'P051892341M',
  vatRegistered: false,
  vatRate: 16,
  currency: 'KSh',
  receiptFooterMessage: 'Asante kwa kuja! Karibu tena Duka Chapchap. Lipa na M-Pesa Till: 592810.',
  activePlan: 'PRO',
  planExpiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
};

const BusinessContext = createContext<BusinessContextType | undefined>(undefined);

export const BusinessProvider: React.FC<{ children: React.ReactNode; session: VerifiedSession }> = ({ children, session }) => {
  // Cached stock and queued sales are isolated by the verified shop, never shared across logins.
  const OFFLINE_KEYS = {
    PRODUCTS: `duka_offline_products_${session.business.id}`,
    CUSTOMERS: `duka_offline_customers_${session.business.id}`,
    SETTINGS: `duka_offline_settings_${session.business.id}`,
    SALES_QUEUE: `duka_offline_sales_queue_${session.business.id}`,
    ADJUSTMENTS_QUEUE: `duka_offline_adjustments_queue_${session.business.id}`,
  };
  const navigate = useNavigate();
  const pathname = useRouterState({ select: state => state.location.pathname });
  const [products, setProducts] = useState<Product[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [mpesaTransactions, setMpesaTransactions] = useState<MpesaTransaction[]>([]);
  const [settings, setSettings] = useState<BusinessSettings>(session.business);
  const [analytics, setAnalytics] = useState<AnalyticsSummary | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const activeTab = pathname === '/dashboard' ? 'dashboard' : pathname.slice(1);
  const setActiveTab = (tab: string) => { void navigate({ to: tab === 'pricing' ? '/billing' : `/${tab}` }); };

  // Offline connectivity state
  const [isOnline, setIsOnline] = useState<boolean>(() => {
    if (typeof navigator !== 'undefined') return navigator.onLine;
    return true;
  });

  const [offlineQueueCount, setOfflineQueueCount] = useState<number>(() => {
    const q = readOfflineStorage<any[]>(OFFLINE_KEYS.SALES_QUEUE, []);
    const adj = readOfflineStorage<any[]>(OFFLINE_KEYS.ADJUSTMENTS_QUEUE, []);
    return q.length + adj.length;
  });

  // Modals & Drawers
  const [selectedCustomerForDebt, setSelectedCustomerForDebt] = useState<Customer | null>(null);
  const [selectedSaleForReceipt, setSelectedSaleForReceipt] = useState<Sale | null>(null);
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [isQuickEntryOpen, setIsQuickEntryOpen] = useState(false);
  const [isCopilotOpen, setIsCopilotOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isWalkthroughOpen, setIsWalkthroughOpen] = useState(false);
  const [isSubscriptionModalOpen, setIsSubscriptionModalOpen] = useState(false);
  const [isOwnerBillingOpen, setIsOwnerBillingOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const toggleSidebar = useCallback(() => setIsSidebarOpen((prev) => !prev), []);

  // Theme state
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('duka_theme');
      if (saved === 'dark' || saved === 'light') return saved;
      if (window.matchMedia('(prefers-color-scheme: dark)').matches) return 'dark';
    }
    return 'light';
  });

  useEffect(() => {
    if (typeof document !== 'undefined') {
      if (theme === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
      localStorage.setItem('duka_theme', theme);
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  // Active User session
  const [activeUser, setActiveUser] = useState<UserSession>({
    id: session.user.userId || session.user.id || '', name: session.user.name, role: session.user.role, pin: '',
  });

  // Cart state
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartDiscount, setCartDiscount] = useState<number>(0);

  // Notifications
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  const addNotification = useCallback((type: 'success' | 'error' | 'info', message: string) => {
    const id = `notif-${Date.now()}-${Math.random()}`;
    setNotifications((prev) => [...prev, { id, type, message }]);
    setTimeout(() => {
      setNotifications((prev) => prev.filter((n) => n.id !== id));
    }, 4500);
  }, []);

  const dismissNotification = useCallback((id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  // Data Refresh with Offline Fallback
  const refreshAllData = useCallback(async () => {
    setLoading(true);
    setError(null);

    // If currently offline, load cached products and customers immediately
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      const cachedProds = readOfflineStorage<Product[]>(OFFLINE_KEYS.PRODUCTS, []);
      const cachedCusts = readOfflineStorage<Customer[]>(OFFLINE_KEYS.CUSTOMERS, []);
      const cachedSetts = readOfflineStorage<BusinessSettings>(OFFLINE_KEYS.SETTINGS, DEFAULT_SETTINGS);

      if (cachedProds.length > 0) setProducts(cachedProds);
      if (cachedCusts.length > 0) setCustomers(cachedCusts);
      setSettings(cachedSetts);
      setLoading(false);
      return;
    }

    try {
      if (!apiClient.getToken()) return;

      const [prods, custs, sls, mpesa, setts] = await Promise.all([
        apiClient.getProducts(),
        apiClient.getCustomers(),
        apiClient.getSales(),
        apiClient.getMpesaTransactions(),
        apiClient.getSettings(),
      ]);

      setProducts(prods);
      writeOfflineStorage(OFFLINE_KEYS.PRODUCTS, prods);

      setCustomers(custs);
      writeOfflineStorage(OFFLINE_KEYS.CUSTOMERS, custs);

      setSales(sls);
      setMpesaTransactions(mpesa);

      setSettings(setts);
      writeOfflineStorage(OFFLINE_KEYS.SETTINGS, setts);

      // Load role-restricted endpoints gracefully
      try {
        const invs = await apiClient.getInvoices();
        setInvoices(invs);
      } catch {
        setInvoices([]);
      }

      if (activeUser.role !== 'CASHIER') {
        try {
          const [exps, anlyt] = await Promise.all([
            apiClient.getExpenses(),
            apiClient.getAnalyticsSummary(),
          ]);
          setExpenses(exps);
          setAnalytics(anlyt);
        } catch {
          setExpenses([]);
          setAnalytics(null);
        }
      } else {
        setExpenses([]);
        setAnalytics(null);
      }
    } catch (err: any) {
      console.warn('Network error loading data, falling back to offline cache:', err);
      // Fallback to local offline cache
      const cachedProds = readOfflineStorage<Product[]>(OFFLINE_KEYS.PRODUCTS, []);
      const cachedCusts = readOfflineStorage<Customer[]>(OFFLINE_KEYS.CUSTOMERS, []);
      const cachedSetts = readOfflineStorage<BusinessSettings>(OFFLINE_KEYS.SETTINGS, DEFAULT_SETTINGS);

      if (cachedProds.length > 0) setProducts(cachedProds);
      if (cachedCusts.length > 0) setCustomers(cachedCusts);
      setSettings(cachedSetts);
    } finally {
      setLoading(false);
    }
  }, [activeUser.role]);

  // Flush and sync queued offline sales and adjustments
  const syncOfflineQueue = useCallback(async () => {
    const salesQueue = readOfflineStorage<any[]>(OFFLINE_KEYS.SALES_QUEUE, []);
    const adjQueue = readOfflineStorage<Array<{ productId: string; delta: number }>>(OFFLINE_KEYS.ADJUSTMENTS_QUEUE, []);

    if (salesQueue.length === 0 && adjQueue.length === 0) {
      setOfflineQueueCount(0);
      return;
    }

    try {
      const syncResult = await apiClient.syncQueue(salesQueue, adjQueue);
      const syncedCount = (syncResult.syncedSales?.length || 0) + (syncResult.duplicateSales?.length || 0);

      const failedIds = new Set(syncResult.failedSales?.map((f: any) => f.id) || []);
      const remainingSales = salesQueue.filter((s: any) => failedIds.has(s.idempotencyKey || s.id));
      writeOfflineStorage(OFFLINE_KEYS.SALES_QUEUE, remainingSales);
      writeOfflineStorage(OFFLINE_KEYS.ADJUSTMENTS_QUEUE, []);
      setOfflineQueueCount(remainingSales.length);

      if (syncedCount > 0) {
        addNotification('success', `Synced ${syncedCount} offline sale(s) with server-enforced idempotency!`);
        await refreshAllData();
      }
    } catch (err) {
      console.warn('Batch sync failed, preserving offline queue:', err);
    }
  }, [addNotification, refreshAllData]);

  // Network connectivity event listeners
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleOnline = () => {
      setIsOnline(true);
      addNotification('success', 'Mtandao umerudi! Connection restored.');
      syncOfflineQueue();
    };

    const handleOffline = () => {
      setIsOnline(false);
      addNotification('info', 'Hakuna mtandao. Offline Mode active for POS & Inventory.');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [addNotification, syncOfflineQueue]);

  useEffect(() => {
    refreshAllData();
  }, [refreshAllData]);

  // Cart operations
  const addToCart = (product: Product, quantity = 1) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prev, { product, quantity, appliedDiscount: 0 }];
    });
    addNotification('info', `Added 1x ${product.name} to cart`);
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const updateCartQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.product.id === productId ? { ...item, quantity } : item
      )
    );
  };

  const clearCart = () => {
    setCart([]);
    setCartDiscount(0);
  };

  const cartSubtotal = cart.reduce(
    (sum, item) => sum + (item.customPrice || item.product.sellingPrice) * item.quantity,
    0
  );
  const cartTotal = Math.max(0, cartSubtotal - cartDiscount);

  // Helper for processing sales offline when network is disconnected
  const handleOfflineSaleRecord = (
    payment: SalePayment,
    customerId: string | undefined,
    customerName: string | undefined,
    saleItems: any[],
    existingIdempotencyKey?: string
  ): Sale => {
    const idempotencyKey = existingIdempotencyKey || (typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : `ik-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`);
    const receiptNo = 'OFF-' + Math.floor(100000 + Math.random() * 900000);
    const subtotal = saleItems.reduce((acc, i) => acc + i.subtotal, 0);
    const total = Math.max(0, subtotal - cartDiscount);
    const profit = saleItems.reduce((acc, i) => acc + (i.unitPrice - i.costPrice) * i.quantity, 0);

    const offlineSale: Sale = {
      id: `sale-off-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      receiptNo,
      items: saleItems,
      subtotal,
      discount: cartDiscount,
      tax: 0,
      total,
      profit,
      payment,
      customerId,
      customerName,
      cashierName: activeUser.name,
      status: 'COMPLETED',
      isOffline: true,
      createdAt: new Date().toISOString()
    };

    // Decrement local inventory stock immediately
    setProducts((prev) => {
      const updated = prev.map((p) => {
        const item = saleItems.find((si) => si.productId === p.id);
        if (item) {
          return { ...p, stock: Math.max(0, p.stock - item.quantity) };
        }
        return p;
      });
      writeOfflineStorage(OFFLINE_KEYS.PRODUCTS, updated);
      return updated;
    });

    // Enqueue sale in local storage with client-generated UUID idempotency key
    const queue = readOfflineStorage<any[]>(OFFLINE_KEYS.SALES_QUEUE, []);
    queue.push({
      idempotencyKey,
      items: saleItems,
      subtotal,
      discount: cartDiscount,
      total,
      payment,
      customerId,
      customerName,
      cashierName: activeUser.name,
      receiptNo,
      createdAt: offlineSale.createdAt
    });
    writeOfflineStorage(OFFLINE_KEYS.SALES_QUEUE, queue);
    setOfflineQueueCount((c) => c + 1);

    // Update sales list and display receipt
    setSales((prev) => [offlineSale, ...prev]);
    clearCart();
    setSelectedSaleForReceipt(offlineSale);
    addNotification(
      'success',
      `Offline Sale ${receiptNo} recorded! Saved to device and queued for auto-sync.`
    );
    return offlineSale;
  };

  // Process Checkout (works online and seamlessly falls back to offline queue)
  const processCheckout = async (
    payment: SalePayment,
    customerId?: string,
    customerName?: string
  ): Promise<Sale> => {
    if (cart.length === 0) throw new Error('Cart is empty');

    const saleItems = cart.map((item) => ({
      productId: item.product.id,
      name: item.product.name,
      quantity: item.quantity,
      unitPrice: item.customPrice || item.product.sellingPrice,
      costPrice: item.product.costPrice,
      subtotal: (item.customPrice || item.product.sellingPrice) * item.quantity
    }));

    const idempotencyKey = typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : `ik-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

    // If device is offline, record locally
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      return handleOfflineSaleRecord(payment, customerId, customerName, saleItems, idempotencyKey);
    }

    try {
      const newSale = await apiClient.recordSale({
        idempotencyKey,
        items: saleItems,
        subtotal: cartSubtotal,
        discount: cartDiscount,
        total: cartTotal,
        payment,
        customerId,
        customerName,
        cashierName: activeUser.name
      });

      // Clear cart
      clearCart();
      // Show receipt modal
      setSelectedSaleForReceipt(newSale);
      addNotification('success', `Sale ${newSale.receiptNo} completed successfully!`);

      // Refresh store
      await refreshAllData();
      return newSale;
    } catch (err: any) {
      console.warn('Network error during checkout, falling back to offline record:', err);
      // Seamlessly fall back to offline sale record preserving the SAME idempotency key
      return handleOfflineSaleRecord(payment, customerId, customerName, saleItems, idempotencyKey);
    }
  };

  // Products
  const addProduct = async (prod: Omit<Product, 'id' | 'updatedAt'>) => {
    try {
      const created = await apiClient.addProduct(prod);
      setProducts((prev) => {
        const next = [created, ...prev];
        writeOfflineStorage(OFFLINE_KEYS.PRODUCTS, next);
        return next;
      });
      addNotification('success', `Product "${created.name}" added`);
      refreshAllData();
    } catch (err: any) {
      addNotification('error', `Failed to add product: ${err.message}`);
      throw err;
    }
  };

  const updateProduct = async (id: string, updates: Partial<Product>) => {
    try {
      const updated = await apiClient.updateProduct(id, updates);
      setProducts((prev) => {
        const next = prev.map((p) => (p.id === id ? updated : p));
        writeOfflineStorage(OFFLINE_KEYS.PRODUCTS, next);
        return next;
      });
      addNotification('success', `Product "${updated.name}" updated`);
      refreshAllData();
    } catch (err: any) {
      addNotification('error', `Failed to update product: ${err.message}`);
      throw err;
    }
  };

  const adjustStock = async (id: string, delta: number) => {
    // If offline, update locally and queue
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setProducts((prev) => {
        const next = prev.map((p) => (p.id === id ? { ...p, stock: Math.max(0, p.stock + delta) } : p));
        writeOfflineStorage(OFFLINE_KEYS.PRODUCTS, next);
        return next;
      });
      const adjQueue = readOfflineStorage<Array<{ id: string; delta: number }>>(OFFLINE_KEYS.ADJUSTMENTS_QUEUE, []);
      adjQueue.push({ id, delta });
      writeOfflineStorage(OFFLINE_KEYS.ADJUSTMENTS_QUEUE, adjQueue);
      setOfflineQueueCount((c) => c + 1);
      addNotification('info', `Stock adjusted offline (${delta > 0 ? `+${delta}` : delta}). Queued to sync.`);
      return;
    }

    try {
      const updated = await apiClient.adjustStock(id, delta);
      setProducts((prev) => {
        const next = prev.map((p) => (p.id === id ? updated : p));
        writeOfflineStorage(OFFLINE_KEYS.PRODUCTS, next);
        return next;
      });
      addNotification('info', `Stock adjusted for ${updated.name} (${delta > 0 ? `+${delta}` : delta})`);
      refreshAllData();
    } catch (err: any) {
      // Fallback to local queue on connection failure
      setProducts((prev) => {
        const next = prev.map((p) => (p.id === id ? { ...p, stock: Math.max(0, p.stock + delta) } : p));
        writeOfflineStorage(OFFLINE_KEYS.PRODUCTS, next);
        return next;
      });
      const adjQueue = readOfflineStorage<Array<{ id: string; delta: number }>>(OFFLINE_KEYS.ADJUSTMENTS_QUEUE, []);
      adjQueue.push({ id, delta });
      writeOfflineStorage(OFFLINE_KEYS.ADJUSTMENTS_QUEUE, adjQueue);
      setOfflineQueueCount((c) => c + 1);
      addNotification('info', `Stock adjusted offline (${delta > 0 ? `+${delta}` : delta}). Queued to sync.`);
    }
  };

  const deleteProduct = async (id: string) => {
    try {
      await apiClient.deleteProduct(id);
      setProducts((prev) => {
        const next = prev.filter((p) => p.id !== id);
        writeOfflineStorage(OFFLINE_KEYS.PRODUCTS, next);
        return next;
      });
      addNotification('success', 'Product removed from catalog');
      refreshAllData();
    } catch (err: any) {
      addNotification('error', `Failed to delete product: ${err.message}`);
      throw err;
    }
  };

  // Customers
  const addCustomer = async (
    cust: Omit<Customer, 'id' | 'currentDebt' | 'totalPurchases' | 'createdAt'>
  ): Promise<Customer> => {
    try {
      const created = await apiClient.addCustomer(cust);
      setCustomers((prev) => {
        const next = [created, ...prev];
        writeOfflineStorage(OFFLINE_KEYS.CUSTOMERS, next);
        return next;
      });
      addNotification('success', `Customer ${created.name} registered`);
      refreshAllData();
      return created;
    } catch (err: any) {
      addNotification('error', `Failed to add customer: ${err.message}`);
      throw err;
    }
  };

  const recordCustomerPayment = async (
    customerId: string,
    amount: number,
    method: 'CASH' | 'MPESA',
    mpesaReceipt?: string,
    notes?: string
  ) => {
    try {
      await apiClient.recordCustomerPayment(customerId, {
        amount,
        paymentMethod: method,
        mpesaReceipt,
        notes
      });
      addNotification('success', `Payment of ${settings.currency} ${amount.toLocaleString()} recorded!`);
      await refreshAllData();
    } catch (err: any) {
      addNotification('error', `Failed to record payment: ${err.message}`);
      throw err;
    }
  };

  // Expenses
  const addExpense = async (exp: Omit<Expense, 'id' | 'date'>) => {
    try {
      await apiClient.addExpense(exp);
      addNotification('success', 'Expense recorded');
      await refreshAllData();
    } catch (err: any) {
      addNotification('error', `Failed to add expense: ${err.message}`);
      throw err;
    }
  };

  const deleteExpense = async (id: string) => {
    try {
      await apiClient.deleteExpense(id);
      addNotification('success', 'Expense removed');
      await refreshAllData();
    } catch (err: any) {
      addNotification('error', `Failed to delete expense: ${err.message}`);
      throw err;
    }
  };

  // Invoices
  const createInvoice = async (inv: Omit<Invoice, 'id' | 'invoiceNo' | 'createdAt'>) => {
    try {
      const created = await apiClient.createInvoice(inv);
      addNotification('success', `Invoice ${created.invoiceNo} generated`);
      await refreshAllData();
    } catch (err: any) {
      addNotification('error', `Failed to create invoice: ${err.message}`);
      throw err;
    }
  };

  const updateInvoice = async (id: string, updates: Partial<Invoice>) => {
    try {
      await apiClient.updateInvoice(id, updates);
      addNotification('success', 'Invoice updated');
      await refreshAllData();
    } catch (err: any) {
      addNotification('error', `Failed to update invoice: ${err.message}`);
      throw err;
    }
  };

  // M-Pesa STK Push
  const sendMpesaStkPush = async (
    phone: string,
    amount: number,
    ref = 'DUKAPOS',
    name?: string
  ): Promise<MpesaTransaction> => {
    try {
      addNotification('info', `Sending M-Pesa STK push for ${settings.currency} ${amount} to ${phone}...`);
      const res = await apiClient.sendMpesaStkPush({
        phoneNumber: phone,
        amount,
        accountReference: ref,
        customerName: name
      });
      const tx = res;
      addNotification('success', `STK Prompt delivered! M-Pesa Code: ${tx.receiptNo || tx.checkoutRequestId}`);
      await refreshAllData();
      return tx;
    } catch (err: any) {
      addNotification('error', `M-Pesa push failed: ${err.message}`);
      throw err;
    }
  };

  // Business settings
  const updateSettings = async (updates: Partial<BusinessSettings>) => {
    try {
      const updated = await apiClient.updateSettings(updates);
      setSettings(updated);
      writeOfflineStorage(OFFLINE_KEYS.SETTINGS, updated);
      addNotification('success', 'Store settings updated');
    } catch (err: any) {
      addNotification('error', `Failed to update settings: ${err.message}`);
      throw err;
    }
  };

  return (
    <BusinessContext.Provider
      value={{
        products,
        customers,
        sales,
        expenses,
        invoices,
        mpesaTransactions,
        settings,
        analytics,
        loading,
        error,

        isOnline,
        offlineQueueCount,
        syncOfflineQueue,

        activeTab,
        setActiveTab,
        selectedCustomerForDebt,
        setSelectedCustomerForDebt,
        selectedSaleForReceipt,
        setSelectedSaleForReceipt,
        isScannerOpen,
        setIsScannerOpen,
        isQuickEntryOpen,
        setIsQuickEntryOpen,
        isCopilotOpen,
        setIsCopilotOpen,
        isAuthModalOpen,
        setIsAuthModalOpen,
        isWalkthroughOpen,
        setIsWalkthroughOpen,
        isSubscriptionModalOpen,
        setIsSubscriptionModalOpen,
        isOwnerBillingOpen,
        setIsOwnerBillingOpen,
        isSidebarOpen,
        setIsSidebarOpen,
        toggleSidebar,

        theme,
        toggleTheme,

        activeUser,
        setActiveUser,

        cart,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        cartDiscount,
        setCartDiscount,
        clearCart,
        cartSubtotal,
        cartTotal,

        refreshAllData,
        processCheckout,
        addProduct,
        updateProduct,
        adjustStock,
        deleteProduct,
        addCustomer,
        recordCustomerPayment,
        addExpense,
        deleteExpense,
        createInvoice,
        updateInvoice,
        sendMpesaStkPush,
        updateSettings,

        notifications,
        addNotification,
        dismissNotification
      }}
    >
      {children}
    </BusinessContext.Provider>
  );
};

export const useBusiness = () => {
  const context = useContext(BusinessContext);
  if (!context) {
    throw new Error('useBusiness must be used within a BusinessProvider');
  }
  return context;
};
