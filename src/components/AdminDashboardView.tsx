import React, { useEffect, useState } from 'react';
import { Store, Search, Loader2, Ban, CheckCircle2, Wallet, AlertTriangle, Radio } from 'lucide-react';
import { adminApi } from '../lib/api';
import { useBusiness } from '../context/BusinessContext';

const PLANS = ['STARTER', 'PRO', 'MULTI_BRANCH'];
const card = 'bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800';

export const AdminDashboardView: React.FC = () => {
  const { addNotification } = useBusiness();
  const [tab, setTab] = useState<'shops' | 'payments' | 'platform'>('shops');
  const [overview, setOverview] = useState<Record<string, number> | null>(null);
  const [shops, setShops] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const [payFilter, setPayFilter] = useState('');
  const [platform, setPlatform] = useState<any>(null);
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(false);
  const [assign, setAssign] = useState<Record<string, { businessId: string; plan: string }>>({});

  const err = (e: any) => addNotification('error', e.message);
  const loadOverview = () => adminApi.overview().then(setOverview).catch(err);
  const loadShops = (query = q) => { setLoading(true); adminApi.shops(query).then(setShops).catch(err).finally(() => setLoading(false)); };
  const loadPayments = (s = payFilter) => adminApi.payments(s).then(setPayments).catch(err);

  useEffect(() => { loadOverview(); adminApi.platformConfig().then(setPlatform).catch(() => {}); }, []);
  useEffect(() => { const t = setTimeout(() => loadShops(q), 250); return () => clearTimeout(t); }, [q]);
  useEffect(() => { if (tab === 'payments') { loadPayments(payFilter); if (!shops.length) loadShops(''); } }, [tab, payFilter]);

  const update = async (id: string, data: Record<string, unknown>, msg: string) => {
    try { await adminApi.updateShop(id, data); addNotification('success', msg); loadShops(); loadOverview(); } catch (e) { err(e); }
  };

  const stats = overview ? [
    { label: 'Total shops', value: overview.totalShops },
    { label: 'Active subscriptions', value: overview.activeShops },
    { label: 'Suspended', value: overview.suspendedShops },
    { label: 'M-Pesa connected', value: overview.mpesaConfiguredShops },
    { label: 'Revenue this month', value: `KSh ${Number(overview.monthRevenue).toLocaleString()}` },
    { label: 'Total revenue', value: `KSh ${Number(overview.totalRevenue).toLocaleString()}` },
    { label: 'Unmatched payments', value: overview.unassignedPayments },
  ] : [];

  return (
    <div className="p-4 sm:p-6 w-full max-w-7xl mx-auto space-y-5">
      <div>
        <h1 className="text-2xl font-black text-slate-900 dark:text-white">Platform Admin</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">Manage every shop on Duka Chap and package payments.</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
        {stats.map((s) => (
          <div key={s.label} className={`${card} p-3`}>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold">{s.label}</div>
            <div className="text-lg font-black text-slate-900 dark:text-white">{s.value}</div>
          </div>
        ))}
      </div>

      <div className="flex gap-2">
        {(['shops', 'payments', 'platform'] as const).map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`px-4 py-2 rounded-xl text-sm font-bold capitalize ${tab === t ? 'bg-emerald-600 text-white' : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800'}`}>
            {t === 'platform' ? 'Platform M-Pesa' : t}
          </button>
        ))}
      </div>

      {tab === 'shops' && (
        <div className={`${card} overflow-hidden`}>
          <div className="p-3 border-b border-slate-100 dark:border-slate-800 relative">
            <Search className="w-4 h-4 absolute left-6 top-1/2 -translate-y-1/2 text-slate-400" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search shop name, phone, email or shop number" className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white outline-none" />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 text-left">
                <tr>
                  <th className="p-3">Shop</th><th className="p-3">M-Pesa</th><th className="p-3">Package</th><th className="p-3">Expires</th><th className="p-3">Staff</th><th className="p-3">Status</th><th className="p-3"></th>
                </tr>
              </thead>
              <tbody>
                {loading && <tr><td colSpan={7} className="p-6 text-center"><Loader2 className="w-5 h-5 animate-spin inline text-emerald-600" /></td></tr>}
                {!loading && shops.map((s) => {
                  const expired = new Date(s.planExpiresAt) < new Date();
                  return (
                    <tr key={s.id} className="border-t border-slate-100 dark:border-slate-800 text-slate-700 dark:text-slate-300">
                      <td className="p-3">
                        <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5"><Store className="w-3.5 h-3.5" />{s.name}</div>
                        <div className="text-slate-500">{s.phone} · {s.town}</div>
                      </td>
                      <td className="p-3">
                        {s.shopNumber ? (
                          <>
                            <div className="font-mono">#{s.shopNumber}</div>
                            <div className="text-slate-500">{s.shortcodeType} {s.shortcode} · {s.mpesaEnv}{s.c2bRegisteredAt ? ' · C2B ✓' : ''}</div>
                          </>
                        ) : <span className="text-slate-400">Not set up</span>}
                      </td>
                      <td className="p-3">
                        <select value={s.activePlan} onChange={(e) => update(s.id, { activePlan: e.target.value }, 'Package updated')} className="px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800">
                          {PLANS.map((p) => <option key={p}>{p}</option>)}
                        </select>
                      </td>
                      <td className="p-3">
                        <input type="date" defaultValue={s.planExpiresAt?.slice(0, 10)} onBlur={(e) => e.target.value && e.target.value !== s.planExpiresAt?.slice(0, 10) && update(s.id, { planExpiresAt: e.target.value }, 'Expiry updated')} className={`px-2 py-1 rounded-lg border bg-white dark:bg-slate-800 ${expired ? 'border-rose-400 text-rose-600' : 'border-slate-200 dark:border-slate-700'}`} />
                      </td>
                      <td className="p-3">{s.staffCount}</td>
                      <td className="p-3">
                        {s.isSuspended ? <span className="text-rose-600 font-bold">Suspended</span> : expired ? <span className="text-amber-600 font-bold">Expired</span> : <span className="text-emerald-600 font-bold">Active</span>}
                      </td>
                      <td className="p-3">
                        <button onClick={() => update(s.id, { isSuspended: !s.isSuspended }, s.isSuspended ? 'Shop reactivated' : 'Shop suspended')} className={`px-2.5 py-1 rounded-lg font-bold flex items-center gap-1 ${s.isSuspended ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'}`}>
                          {s.isSuspended ? <><CheckCircle2 className="w-3.5 h-3.5" />Reactivate</> : <><Ban className="w-3.5 h-3.5" />Suspend</>}
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {!loading && !shops.length && <tr><td colSpan={7} className="p-6 text-center text-slate-500">No shops found</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'payments' && (
        <div className={`${card} overflow-hidden`}>
          <div className="p-3 border-b border-slate-100 dark:border-slate-800 flex gap-2 flex-wrap">
            {['', 'UNASSIGNED', 'PENDING', 'APPLIED', 'FAILED'].map((s) => (
              <button key={s} onClick={() => setPayFilter(s)} className={`px-3 py-1.5 rounded-lg text-xs font-bold ${payFilter === s ? 'bg-slate-900 dark:bg-slate-700 text-white' : 'text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'}`}>{s || 'All'}</button>
            ))}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 text-left">
                <tr><th className="p-3">Date</th><th className="p-3">Code</th><th className="p-3">Amount</th><th className="p-3">Method</th><th className="p-3">Shop / Package</th><th className="p-3">Status</th><th className="p-3">Match</th></tr>
              </thead>
              <tbody>
                {payments.map((p) => (
                  <tr key={p.id} className="border-t border-slate-100 dark:border-slate-800 text-slate-700 dark:text-slate-300">
                    <td className="p-3">{new Date(p.createdAt).toLocaleString()}</td>
                    <td className="p-3 font-mono">{p.receiptNo || '—'}</td>
                    <td className="p-3 font-bold">KSh {p.amount.toLocaleString()}</td>
                    <td className="p-3">{p.method}<div className="text-slate-500">{p.payerName || p.phone}</div></td>
                    <td className="p-3">{p.shopName || '—'}{p.plan && <div className="text-slate-500">{p.plan}{p.months ? ` × ${p.months}mo` : ''}</div>}</td>
                    <td className="p-3 font-bold">{p.status}</td>
                    <td className="p-3">
                      {p.status === 'UNASSIGNED' && (
                        <div className="flex gap-1 items-center">
                          <select className="px-1.5 py-1 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 max-w-[140px]" value={assign[p.id]?.businessId || ''} onChange={(e) => setAssign({ ...assign, [p.id]: { plan: assign[p.id]?.plan || 'PRO', businessId: e.target.value } })}>
                            <option value="">Shop…</option>
                            {shops.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                          </select>
                          <select className="px-1.5 py-1 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800" value={assign[p.id]?.plan || 'PRO'} onChange={(e) => setAssign({ ...assign, [p.id]: { businessId: assign[p.id]?.businessId || '', plan: e.target.value } })}>
                            {PLANS.map((x) => <option key={x}>{x}</option>)}
                          </select>
                          <button
                            onClick={async () => {
                              const a = assign[p.id];
                              if (!a?.businessId) return addNotification('error', 'Choose a shop');
                              try { await adminApi.assignPayment(p.id, a.businessId, a.plan || 'PRO'); addNotification('success', 'Payment applied'); loadPayments(); loadOverview(); } catch (e) { err(e); }
                            }}
                            className="px-2 py-1 rounded bg-emerald-600 text-white font-bold"
                          >Apply</button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
                {!payments.length && <tr><td colSpan={7} className="p-6 text-center text-slate-500">No payments</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'platform' && platform && (
        <div className={`${card} p-5 space-y-3 text-sm`}>
          <div className="flex items-center gap-2 font-extrabold text-slate-900 dark:text-white"><Wallet className="w-4 h-4" /> Your till for package payments</div>
          {platform.configured ? (
            <div className="text-slate-700 dark:text-slate-300">
              {platform.shortcodeType === 'till' ? `Till ${platform.tillNumber} (store ${platform.shortcode})` : `Paybill ${platform.shortcode}`} · {platform.env}
            </div>
          ) : (
            <div className="flex items-start gap-2 text-amber-700 dark:text-amber-400 text-xs"><AlertTriangle className="w-4 h-4 shrink-0" />Not configured. Set the PLATFORM_MPESA_* settings on your server (see the payments checklist).</div>
          )}
          <div className="space-y-1 text-xs">
            {Object.entries(platform.callbackUrls).map(([k, v]) => (
              <div key={k} className="flex gap-2"><span className="w-32 text-slate-500">{k}</span><code className="text-slate-700 dark:text-slate-300 break-all">{String(v)}</code></div>
            ))}
          </div>
          <button disabled={!platform.configured} onClick={async () => { try { await adminApi.registerPlatformC2b(); addNotification('success', 'Platform C2B URLs registered'); } catch (e) { err(e); } }} className="px-4 py-2 rounded-xl bg-slate-900 dark:bg-slate-700 text-white font-bold text-xs flex items-center gap-2 disabled:opacity-50">
            <Radio className="w-4 h-4" /> Register platform C2B URLs
          </button>
        </div>
      )}
    </div>
  );
};
