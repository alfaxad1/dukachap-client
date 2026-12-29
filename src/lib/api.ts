import {
  Product,
  Sale,
  Customer,
  CustomerLedgerEntry,
  MpesaTransaction,
  Expense,
  Invoice,
  BusinessSettings,
  AnalyticsSummary,
  SaleItem,
  SalePayment
} from '../types.ts';

const TOKEN_KEY = 'duka_auth_token';

let currentAuthToken: string = typeof window !== 'undefined' ? localStorage.getItem(TOKEN_KEY) || '' : '';

export function setAuthToken(token: string) {
  currentAuthToken = token;
  if (typeof window !== 'undefined') {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
  }
}

export function getAuthToken(): string {
  return currentAuthToken;
}

function generateUuid(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return 'ik-' + Date.now() + '-' + Math.random().toString(36).slice(2, 10);
}

async function fetchJson<T>(url: string, options?: RequestInit): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options?.headers as Record<string, string>),
  };

  if (currentAuthToken) {
    headers['Authorization'] = `Bearer ${currentAuthToken}`;
  }

  // VITE_API_URL points at the separately-deployed backend (e.g. https://api.example.com).
  // When empty, requests go to /api on the same origin (dev proxy).
  const base = (import.meta as any).env?.VITE_API_URL?.replace(/\/$/, '') || '';
  const res = await fetch(url.startsWith('/') ? base + url : url, {
    ...options,
    headers,
  });

  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({}));
    if (res.status === 401 && !url.includes('/auth/login')) {
      setAuthToken('');
      window.dispatchEvent(new CustomEvent('duka-session-expired'));
    }
    if (res.status === 402) window.dispatchEvent(new CustomEvent('duka-subscription-expired'));
    throw new Error(errorBody.error || `Request failed with status ${res.status}`);
  }
  return res.json();
}

export const apiClient = {
  // Auth & Session
  setToken: setAuthToken,
  getToken: getAuthToken,

  login: async (email: string, password: string) => {
    const res = await fetchJson<{ token: string; user: any; business: BusinessSettings }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    setAuthToken(res.token);
    return res;
  },

  loginWithPin: async (params: { pin: string; staffId?: string; email?: string; businessId?: string }) => {
    const res = await fetchJson<{ token: string; user: any; business: BusinessSettings }>('/api/auth/pin-login', {
      method: 'POST',
      body: JSON.stringify(params),
    });
    setAuthToken(res.token);
    return res;
  },

  loginWithGoogle: async (idToken: string, businessName?: string, town?: string) => {
    const res = await fetchJson<{ token: string; user: any; business: BusinessSettings }>('/api/auth/google', {
      method: 'POST',
      body: JSON.stringify({ idToken, businessName, town }),
    });
    setAuthToken(res.token);
    return res;
  },

  register: async (data: { businessName: string; ownerName: string; email: string; password: string; phone: string; town?: string }) => {
    const res = await fetchJson<{ token: string; user: any; business: BusinessSettings }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    setAuthToken(res.token);
    return res;
  },

  getDemoToken: async () => {
    const res = await fetchJson<{ token: string; user: any; business: BusinessSettings }>('/api/auth/demo-token');
    setAuthToken(res.token);
    return res;
  },

  getMe: () => fetchJson<{ user: any; business: BusinessSettings }>('/api/auth/me'),
  getStaff: () => fetchJson<any[]>('/api/auth/staff'),

  switchStaff: async (targetUserId: string, pin: string) => {
    const res = await fetchJson<{ token: string; user: any }>('/api/auth/switch-staff', {
      method: 'POST',
      body: JSON.stringify({ targetUserId, pin }),
    });
    setAuthToken(res.token);
    return res;
  },

  logout: () => {
    setAuthToken('');
  },

  // Products
  getProducts: () => fetchJson<Product[]>('/api/products'),
  addProduct: (product: Omit<Product, 'id' | 'updatedAt'>) =>
    fetchJson<Product>('/api/products', {
      method: 'POST',
      body: JSON.stringify(product),
    }),
  updateProduct: (id: string, updates: Partial<Product>) =>
    fetchJson<Product>(`/api/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    }),
  adjustStock: (id: string, delta: number) =>
    fetchJson<Product>(`/api/products/${id}/adjust-stock`, {
      method: 'POST',
      body: JSON.stringify({ delta }),
    }),
  deleteProduct: (id: string) =>
    fetchJson<{ success: boolean }>(`/api/products/${id}`, {
      method: 'DELETE',
    }),

  // Sales (with client-generated UUID Idempotency Key)
  getSales: () => fetchJson<Sale[]>('/api/sales'),
  recordSale: (saleData: {
    idempotencyKey?: string;
    items: SaleItem[];
    subtotal?: number;
    discount?: number;
    tax?: number;
    total?: number;
    payment: SalePayment;
    customerId?: string;
    customerName?: string;
    cashierName?: string;
    isOffline?: boolean;
  }) => {
    const payload = {
      ...saleData,
      idempotencyKey: saleData.idempotencyKey || generateUuid(),
    };
    return fetchJson<Sale>('/api/sales', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  syncQueue: (queuedSales: any[], queuedAdjustments: any[]) =>
    fetchJson<{
      syncedSales: any[];
      duplicateSales: any[];
      failedSales: any[];
      syncedAdjustments: any[];
    }>('/api/sales/sync-queue', {
      method: 'POST',
      body: JSON.stringify({ queuedSales, queuedAdjustments }),
    }),

  // Customers & Debt
  getCustomers: () => fetchJson<Customer[]>('/api/customers'),
  addCustomer: (customer: Omit<Customer, 'id' | 'currentDebt' | 'totalPurchases' | 'createdAt'>) =>
    fetchJson<Customer>('/api/customers', {
      method: 'POST',
      body: JSON.stringify(customer),
    }),
  updateCustomer: (id: string, updates: Partial<Customer>) =>
    fetchJson<Customer>(`/api/customers/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    }),
  getCustomerLedger: (id: string) => fetchJson<CustomerLedgerEntry[]>(`/api/customers/${id}/ledger`),
  recordCustomerPayment: (
    customerId: string,
    data: { amount: number; paymentMethod: 'CASH' | 'MPESA'; mpesaReceipt?: string; notes?: string }
  ) =>
    fetchJson<CustomerLedgerEntry>(`/api/customers/${customerId}/payments`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  // M-Pesa
  getMpesaTransactions: () => fetchJson<MpesaTransaction[]>('/api/mpesa/transactions'),
  sendMpesaStkPush: (data: { phoneNumber: string; amount: number; accountReference?: string; customerName?: string }) =>
    fetchJson<MpesaTransaction>('/api/mpesa/stkpush', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  verifyOfflineMpesa: (receiptNo: string, amount: number, phoneNumber?: string) =>
    fetchJson<{ status: string; message: string; transaction: MpesaTransaction }>('/api/mpesa/verify-offline', {
      method: 'POST',
      body: JSON.stringify({ receiptNo, amount, phoneNumber }),
    }),

  // Expenses
  getExpenses: () => fetchJson<Expense[]>('/api/expenses'),
  addExpense: (expense: Omit<Expense, 'id' | 'date'>) =>
    fetchJson<Expense>('/api/expenses', {
      method: 'POST',
      body: JSON.stringify(expense),
    }),
  deleteExpense: (id: string) =>
    fetchJson<{ success: boolean }>(`/api/expenses/${id}`, {
      method: 'DELETE',
    }),

  // Invoices
  getInvoices: () => fetchJson<Invoice[]>('/api/invoices'),
  createInvoice: (invoice: Omit<Invoice, 'id' | 'invoiceNo' | 'createdAt'>) =>
    fetchJson<Invoice>('/api/invoices', {
      method: 'POST',
      body: JSON.stringify(invoice),
    }),
  updateInvoice: (id: string, updates: Partial<Invoice>) =>
    fetchJson<Invoice>(`/api/invoices/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    }),

  // Analytics & Settings
  getAnalyticsSummary: () => fetchJson<AnalyticsSummary>('/api/analytics'),
  getSettings: () => fetchJson<BusinessSettings>('/api/settings'),
  updateSettings: (settings: Partial<BusinessSettings>) =>
    fetchJson<BusinessSettings>('/api/settings', {
      method: 'PUT',
      body: JSON.stringify(settings),
    }),

  // User language preference (saved per staff account)
  saveLanguagePreference: (locale: string) => fetchJson<{ success: boolean; language: string }>('/api/me/language', {
    method: 'PUT',
    body: JSON.stringify({ language: locale }),
  }),
  getLanguagePreference: () => fetchJson<{ language: string }>('/api/me/language'),
  translateTexts: (texts: string[], targetLanguage: string) => fetchJson<{ translations: string[]; cached?: boolean }>('/api/me/translate', {
    method: 'POST',
    body: JSON.stringify({ texts, targetLanguage }),
  }),

  // Audit Logs
  getAuditLogs: () => fetchJson<any[]>('/api/audit-logs'),

  // Backup & Restore
  getBackup: () => fetchJson<any>('/api/backup'),
  restoreBackup: (payload: any) =>
    fetchJson<{ success: boolean; message: string }>('/api/restore', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Duka Copilot
  askCopilot: (prompt: string) =>
    fetchJson<{ text: string; actionSuggestions: string[] }>('/api/copilot/chat', {
      method: 'POST',
      body: JSON.stringify({ prompt }),
    }),
};

// ---------------------------------------------------------------------------
// M-Pesa (Daraja) setup, checkout, package billing and platform admin
// ---------------------------------------------------------------------------
export interface ShopMpesaConfig {
  shopNumber: string;
  environment: 'sandbox' | 'production';
  shortcodeType: 'till' | 'paybill';
  shortcode: string;
  tillNumber: string | null;
  isActive: boolean;
  hasConsumerKey: boolean;
  hasConsumerSecret: boolean;
  hasPasskey: boolean;
  c2bRegisteredAt: string | null;
  callbackUrls: { stk: string; c2bConfirmation: string; c2bValidation: string };
}

export interface MpesaTx {
  id: string;
  checkoutRequestId?: string | null;
  receiptNo: string;
  phoneNumber: string;
  amount: number;
  status: string;
  accountReference: string;
  transactionDate: string;
  type: string;
  customerName?: string | null;
  matchedSaleId?: string | null;
  createdAt: string;
}

const j = (body: unknown) => ({ body: JSON.stringify(body) });

export const mpesaApi = {
  getConfig: () => fetchJson<ShopMpesaConfig | null>('/api/mpesa/config'),
  saveConfig: (data: Record<string, unknown>) => fetchJson<ShopMpesaConfig>('/api/mpesa/config', { method: 'PUT', ...j(data) }),
  testConfig: () => fetchJson<{ ok: boolean; message: string }>('/api/mpesa/config/test', { method: 'POST' }),
  registerC2b: () => fetchJson<{ ok: boolean; result: any }>('/api/mpesa/config/register-c2b', { method: 'POST' }),
  stkPush: (data: { phoneNumber: string; amount: number; accountReference?: string; customerName?: string }) =>
    fetchJson<MpesaTx>('/api/mpesa/stkpush', { method: 'POST', ...j(data) }),
  stkStatus: (checkoutRequestId: string) => fetchJson<MpesaTx>(`/api/mpesa/stk/${encodeURIComponent(checkoutRequestId)}`),
  unassignedC2b: (q: string) => fetchJson<MpesaTx[]>(`/api/mpesa/c2b/unassigned?q=${encodeURIComponent(q)}`),
  assign: (txId: string, saleId: string) =>
    fetchJson<MpesaTx>(`/api/mpesa/transactions/${txId}/assign`, { method: 'POST', ...j({ saleId }) }),
};

export const billingApi = {
  info: () => fetchJson<{ prices: Record<string, number>; customPrices?: Record<string, number>; customPlans?: Array<{ code: string; name: string; monthlyKes: number; modules?: string[]; audience?: string }>; stkAvailable: boolean; payTo: { type: string; number: string } | null; accountReference: string }>('/api/billing/info'),
  stk: (plan: string, months: number, phone: string) =>
    fetchJson<{ id: string; status: string; amount: number }>('/api/billing/stk', { method: 'POST', ...j({ plan, months, phone }) }),
  status: (id: string) => fetchJson<{ id: string; status: string; resultDesc?: string; receiptNo?: string; business: { activePlan: string; planExpiresAt: string } }>(`/api/billing/payments/${id}`),
  claimC2b: (receiptNo: string, plan: string) =>
    fetchJson<{ ok: boolean; plan: string; months: number; planExpiresAt: string }>('/api/billing/claim-c2b', { method: 'POST', ...j({ receiptNo, plan }) }),
  history: () => fetchJson<any[]>('/api/billing/history'),
};

export const adminApi = {
  me: () => fetchJson<{ isAdmin: boolean }>('/api/admin/me'),
  overview: () => fetchJson<Record<string, number>>('/api/admin/overview'),
  shops: (q: string) => fetchJson<any[]>(`/api/admin/shops?q=${encodeURIComponent(q)}`),
  updateShop: (id: string, data: Record<string, unknown>) => fetchJson<{ ok: boolean }>(`/api/admin/shops/${id}`, { method: 'PATCH', ...j(data) }),
  payments: (status = '') => fetchJson<any[]>(`/api/admin/payments?status=${status}`),
  assignPayment: (id: string, businessId: string, plan: string) =>
    fetchJson<any>(`/api/admin/payments/${id}/assign`, { method: 'POST', ...j({ businessId, plan }) }),
  platformConfig: () => fetchJson<any>('/api/admin/platform-config'),
  registerPlatformC2b: () => fetchJson<any>('/api/admin/platform-config/register-c2b', { method: 'POST' }),
};

/** Poll until fn returns a non-PENDING status or timeout (ms). */
export async function pollUntil<T extends { status: string }>(fn: () => Promise<T>, timeoutMs = 120_000, everyMs = 3000): Promise<T> {
  const end = Date.now() + timeoutMs;
  let last = await fn();
  while (last.status === 'PENDING' && Date.now() < end) {
    await new Promise((r) => setTimeout(r, everyMs));
    last = await fn();
  }
  return last;
}

export const increment3Api = {
  paymentConnections: () => fetchJson<any[]>('/api/payment-connections'),
  addPaymentConnection: (data: { channel: 'POCHI' | 'BANK'; provider: string; displayName: string; destination: string }) =>
    fetchJson<any>('/api/payment-connections', { method: 'POST', ...j(data) }),
  removePaymentConnection: (id: string) => fetchJson<{ ok: boolean }>(`/api/payment-connections/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  recognizeProducts: (imageBase64: string, mimeType: string) =>
    fetchJson<{ items: Array<{ name: string; brand: string; variant?: string; size: string; category: string; barcode: string; baseUnit?: string; packaging?: { innerUnit: string; unitsPerOuter: number; outerUnit: string }; uncertainFields?: string[]; confidence: number }>; requiresUserConfirmation: boolean; notice: string }>('/api/products/recognize', { method: 'POST', ...j({ imageBase64, mimeType }) }),
};
