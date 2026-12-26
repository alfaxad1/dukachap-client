import { apiClient, adminApi } from './api';
import type { BusinessSettings } from '../types';
export interface VerifiedSession { user: { userId?: string; id?: string; name: string; email: string; role: 'OWNER' | 'MANAGER' | 'CASHIER'; phone?: string }; business: BusinessSettings; isAdmin: boolean }
export const activeSubscription = (business: BusinessSettings) => (['STARTER', 'PRO', 'MULTI_BRANCH'].includes(business.activePlan) || business.activePlan === 'TRIAL' || /^CUSTOM_(ESSENTIAL|GROWTH|SCALE)$/.test(String(business.activePlan))) && Date.parse(business.planExpiresAt) > Date.now();
export async function verifySession(): Promise<VerifiedSession | null> {
  if (!apiClient.getToken()) return null;
  try { const session = await apiClient.getMe(); const admin = await adminApi.me().catch(() => ({ isAdmin: false })); return { ...session, isAdmin: admin.isAdmin }; }
  catch (error) { if (error instanceof Error && /Unauthorized|token/i.test(error.message)) apiClient.logout(); return null; }
}