const base = import.meta.env.VITE_API_URL?.replace(/\/$/, '') || '';
export interface Checkout { id: string; token: string; plan: string; amount: number; accountReference: string }
export interface PaymentInfo { prices: Record<string, number>; stkAvailable: boolean; payTo: { type: string; number: string } | null }
export interface CheckoutStatus { status: string; receiptNo?: string; resultDesc?: string; email: string; phone: string; plan: string }
async function request<T>(path: string, method = 'GET', data?: unknown, token?: string): Promise<T> {
  const res = await fetch(base + '/api' + path, { method, headers: { 'Content-Type': 'application/json', ...(token ? { 'X-Checkout-Token': token } : {}) }, ...(data ? { body: JSON.stringify(data) } : {}) });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error || 'Unable to connect. Please try again.');
  return body;
}
export const onboardingApi = {
  info: () => request<PaymentInfo>('/onboarding/info'),
  create: (email: string, phone: string, plan: string) => request<Checkout>('/onboarding/intents', 'POST', { email, phone, plan }),
  status: (checkout: Checkout) => request<CheckoutStatus>(`/onboarding/intents/${checkout.id}`, 'GET', undefined, checkout.token),
  stk: (checkout: Checkout) => request<{ status: string }>(`/onboarding/intents/${checkout.id}/stk`, 'POST', {}, checkout.token),
  c2b: (checkout: Checkout, receiptNo: string) => request<{ status: string }>(`/onboarding/intents/${checkout.id}/c2b`, 'POST', { receiptNo }, checkout.token),
  register: (data: Record<string, string>) => request<{ created: boolean; emailsSent: boolean }>('/auth/register', 'POST', data),
};
// A checkout token is held only for this tab's lifetime, never in persistent browser storage.
let checkout: Checkout | null = null;
export const currentCheckout = () => checkout;
export const rememberCheckout = (value: Checkout | null) => { checkout = value; };