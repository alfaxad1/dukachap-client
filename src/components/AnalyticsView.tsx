import React from 'react';
import {
  BarChart3,
  TrendingUp,
  DollarSign,
  Smartphone,
  Banknote,
  Users,
  Package,
  Calendar,
  Receipt
} from 'lucide-react';
import { useBusiness } from '../context/BusinessContext';

export const AnalyticsView: React.FC = () => {
  const { analytics, settings, sales, setSelectedSaleForReceipt } = useBusiness();

  if (!analytics) {
    return (
      <div className="flex-1 flex items-center justify-center p-8 text-slate-400">
        Loading financial analytics...
      </div>
    );
  }

  const avgTicketSize =
    analytics.todayTransactionsCount > 0
      ? Math.round(analytics.todaySales / analytics.todayTransactionsCount)
      : 0;

  const totalRev =
    analytics.cashVsMpesaRatio.cashTotal +
    analytics.cashVsMpesaRatio.mpesaTotal +
    analytics.cashVsMpesaRatio.creditTotal;

  const mpesaPct = totalRev > 0 ? ((analytics.cashVsMpesaRatio.mpesaTotal / totalRev) * 100).toFixed(0) : '0';
  const cashPct = totalRev > 0 ? ((analytics.cashVsMpesaRatio.cashTotal / totalRev) * 100).toFixed(0) : '0';
  const creditPct = totalRev > 0 ? ((analytics.cashVsMpesaRatio.creditTotal / totalRev) * 100).toFixed(0) : '0';

  return (
    <div className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto bg-slate-50 dark:bg-slate-950 transition-colors duration-200 space-y-6">
      {/* Top Headline Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider">
            Today's Gross Sales
          </span>
          <div className="text-2xl font-black text-slate-900 dark:text-white mt-2">
            {settings.currency} {analytics.todaySales.toLocaleString()}
          </div>
          <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold mt-1 block">
            {analytics.todayTransactionsCount} transactions settled
          </span>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider">
            Today's Net Profit
          </span>
          <div className="text-2xl font-black text-emerald-700 dark:text-emerald-400 mt-2">
            {settings.currency} {analytics.todayProfit.toLocaleString()}
          </div>
          <span className="text-[11px] text-slate-400 dark:text-slate-500 font-medium mt-1 block">
            Realized Margin on goods sold
          </span>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider">
            Month Gross Revenue
          </span>
          <div className="text-2xl font-black text-slate-900 dark:text-white mt-2">
            {settings.currency} {analytics.monthSales.toLocaleString()}
          </div>
          <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium mt-1 block">
            Expenses: {settings.currency} {analytics.monthExpenses.toLocaleString()}
          </span>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider">
            Average Basket Value
          </span>
          <div className="text-2xl font-black text-indigo-700 dark:text-indigo-400 mt-2">
            {settings.currency} {avgTicketSize.toLocaleString()}
          </div>
          <span className="text-[11px] text-indigo-500 dark:text-indigo-400 font-medium mt-1 block">
            Per customer checkout
          </span>
        </div>
      </div>

      {/* Payment Split & Top Products */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Payment Channels Split */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
          <h3 className="font-bold text-slate-900 dark:text-white text-sm flex items-center gap-2">
            <DollarSign className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>Revenue Breakdown by Payment Channel</span>
          </h3>

          <div className="space-y-3">
            {/* M-Pesa Bar */}
            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span className="flex items-center gap-1.5 text-emerald-800 dark:text-emerald-300">
                  <Smartphone className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  M-Pesa Till & STK Push ({mpesaPct}%)
                </span>
                <span className="font-mono font-bold text-slate-900 dark:text-white">
                  {settings.currency} {analytics.cashVsMpesaRatio.mpesaTotal.toLocaleString()}
                </span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden">
                <div
                  className="bg-emerald-600 h-full rounded-full transition-all"
                  style={{ width: `${mpesaPct}%` }}
                />
              </div>
            </div>

            {/* Cash Bar */}
            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
                  <Banknote className="w-3.5 h-3.5 text-slate-600 dark:text-slate-400" />
                  Cash in Register ({cashPct}%)
                </span>
                <span className="font-mono font-bold text-slate-900 dark:text-white">
                  {settings.currency} {analytics.cashVsMpesaRatio.cashTotal.toLocaleString()}
                </span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden">
                <div
                  className="bg-slate-800 dark:bg-slate-400 h-full rounded-full transition-all"
                  style={{ width: `${cashPct}%` }}
                />
              </div>
            </div>

            {/* Credit / Madeni Bar */}
            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span className="flex items-center gap-1.5 text-amber-800 dark:text-amber-300">
                  <Users className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                  Kukopesha (Credit Sales) ({creditPct}%)
                </span>
                <span className="font-mono font-bold text-slate-900 dark:text-white">
                  {settings.currency} {analytics.cashVsMpesaRatio.creditTotal.toLocaleString()}
                </span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden">
                <div
                  className="bg-amber-500 h-full rounded-full transition-all"
                  style={{ width: `${creditPct}%` }}
                />
              </div>
            </div>
          </div>

          <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl text-[11px] text-slate-500 dark:text-slate-400 border border-slate-200/50 dark:border-slate-700/50">
            Cashless adoption in your store stands at <strong>{mpesaPct}%</strong> via Till {settings.tillNumber}.
          </div>
        </div>

        {/* Top Moving Retail Products */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
          <h3 className="font-bold text-slate-900 dark:text-white text-sm flex items-center gap-2">
            <Package className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>Top Performing Products</span>
          </h3>

          <div className="space-y-3">
            {analytics.topSellingProducts.length === 0 ? (
              <div className="text-center py-8 text-xs text-slate-400 dark:text-slate-500">
                No product sales recorded yet today. Complete checkout in POS to see rank.
              </div>
            ) : (
              analytics.topSellingProducts.map((p, idx) => (
                <div
                  key={p.name}
                  className="p-3 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs flex items-center justify-center">
                      {idx + 1}
                    </span>
                    <div>
                      <h4 className="text-xs font-bold text-slate-900 dark:text-white">{p.name}</h4>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">{p.quantity} units sold</p>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-xs font-black text-slate-900 dark:text-white">
                      {settings.currency} {p.revenue.toLocaleString()}
                    </div>
                    <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold">Revenue</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Recent Sales Ledger */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <h3 className="font-bold text-slate-900 dark:text-white text-sm">
            Recent Sales Register ({sales.length})
          </h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider text-[10px]">
              <tr>
                <th className="py-3 px-4">Receipt No</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Items Summary</th>
                <th className="py-3 px-4">Payment Method</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Total</th>
                <th className="py-3 px-4">Net Profit</th>
                <th className="py-3 px-4">Time</th>
                <th className="py-3 px-4 text-right">View Receipt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium text-slate-700 dark:text-slate-300">
              {sales.slice(0, 10).map((sale) => (
                <tr key={sale.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                  <td className="py-3 px-4 font-mono font-bold text-slate-900 dark:text-white">
                    {sale.receiptNo}
                  </td>
                  <td className="py-3 px-4">
                    {sale.isOffline ? (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                        Queued Offline
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                        Synced
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4 truncate max-w-xs">
                    {sale.items.map((i) => `${i.quantity}x ${i.name}`).join(', ')}
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        sale.payment.method === 'MPESA'
                          ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                          : sale.payment.method === 'CASH'
                          ? 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700'
                          : sale.payment.method === 'CREDIT'
                          ? 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800'
                          : 'bg-blue-100 dark:bg-blue-950 text-blue-800 dark:text-blue-300 border border-blue-200 dark:border-blue-800'
                      }`}
                    >
                      {sale.payment.method}
                    </span>
                  </td>
                  <td className="py-3 px-4">{sale.customerName || 'Walk-in'}</td>
                  <td className="py-3 px-4 font-black text-slate-900 dark:text-white">
                    {settings.currency} {sale.total.toLocaleString()}
                  </td>
                  <td className="py-3 px-4 font-bold text-emerald-700 dark:text-emerald-400">
                    +{settings.currency} {sale.profit.toLocaleString()}
                  </td>
                  <td className="py-3 px-4 text-slate-500 dark:text-slate-400 text-[11px]">
                    {new Date(sale.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      onClick={() => setSelectedSaleForReceipt(sale)}
                      className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-[10px]"
                    >
                      Receipt
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
