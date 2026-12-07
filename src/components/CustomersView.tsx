import React, { useState } from 'react';
import {
  Users,
  UserPlus,
  Search,
  AlertTriangle,
  Phone,
  MessageSquare,
  ArrowRight,
  DollarSign,
  MapPin,
  CheckCircle2,
  X
} from 'lucide-react';
import { useBusiness } from '../context/BusinessContext';
import { Customer } from '../types';
import { CustomerDetailDrawer } from './CustomerDetailDrawer';

export const CustomersView: React.FC = () => {
  const {
    customers,
    settings,
    analytics,
    addCustomer,
    selectedCustomerForDebt,
    setSelectedCustomerForDebt
  } = useBusiness();

  const [search, setSearch] = useState('');
  const [filterDebtorsOnly, setFilterDebtorsOnly] = useState(false);

  // Add customer modal
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [estate, setEstate] = useState('');
  const [creditLimit, setCreditLimit] = useState('3000');
  const [notes, setNotes] = useState('');

  const filteredCustomers = customers.filter((c) => {
    const matchesSearch =
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.phone.includes(search) ||
      (c.estate && c.estate.toLowerCase().includes(search.toLowerCase()));
    const matchesDebtor = !filterDebtorsOnly || c.currentDebt > 0;
    return matchesSearch && matchesDebtor;
  });

  const handleCreateCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone) return;

    await addCustomer({
      name,
      phone,
      estate,
      creditLimit: Number(creditLimit || 3000),
      notes
    });

    setIsAddModalOpen(false);
    setName('');
    setPhone('');
    setEstate('');
    setCreditLimit('3000');
    setNotes('');
  };

  const handleQuickWhatsapp = (c: Customer, e: React.MouseEvent) => {
    e.stopPropagation();
    const cleanPhone = c.phone.replace(/[^0-9]/g, '');
    const intlPhone = cleanPhone.startsWith('0') ? '254' + cleanPhone.slice(1) : cleanPhone;
    const message = encodeURIComponent(
      `Habari ${c.name}, kutoka ${settings.name}.\nTunakukumbusha salio lako la bidhaa (Deni) ni ${settings.currency} ${c.currentDebt.toLocaleString()}.\nTafadhali lipa kupitia M-Pesa Till: ${settings.tillNumber} au fika dukani.\nAsante sana!`
    );
    window.open(`https://wa.me/${intlPhone}?text=${message}`, '_blank');
  };

  return (
    <div className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto bg-slate-50 dark:bg-slate-950 transition-colors duration-200 space-y-6">
      {/* Top Debt Metrics Banner */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-rose-900 to-rose-950 text-white p-5 rounded-2xl shadow-md border border-rose-800">
          <div className="flex items-center justify-between">
            <span className="text-xs text-rose-200 uppercase tracking-wider font-semibold">
              Total Uncollected Debt (Madeni)
            </span>
            <AlertTriangle className="w-5 h-5 text-rose-400" />
          </div>
          <div className="text-2xl font-black text-white mt-2">
            {settings.currency} {(analytics?.totalOutstandingDebt || 0).toLocaleString()}
          </div>
          <p className="text-xs text-rose-300 mt-1">
            Across {analytics?.debtorsCount || 0} customer accounts with unpaid credit
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between">
          <div>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider">
              Total Registered Customers
            </span>
            <div className="text-2xl font-black text-slate-900 dark:text-white mt-2">
              {customers.length} Accounts
            </div>
          </div>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
            {customers.filter((c) => c.currentDebt === 0).length} accounts with zero outstanding balance
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between">
          <div>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider">
              Credit Recovery Tool
            </span>
            <div className="text-sm font-bold text-slate-900 dark:text-white mt-2">
              1-Click WhatsApp Reminders
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Direct Swahili payment requests including Till {settings.tillNumber}
            </p>
          </div>
          <button
            onClick={() => setFilterDebtorsOnly(!filterDebtorsOnly)}
            className={`mt-2 py-1.5 px-3 rounded-xl text-xs font-bold transition-colors ${
              filterDebtorsOnly
                ? 'bg-rose-600 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            {filterDebtorsOnly ? 'Filtering Active Debtors Only' : 'Filter Unpaid Debtors Only'}
          </button>
        </div>
      </div>

      {/* Customer Directory Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search customer name, phone, or estate..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-1 focus:ring-emerald-500"
            />
          </div>

          <button
            onClick={() => setIsAddModalOpen(true)}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md transition-colors flex items-center gap-1.5 shrink-0"
          >
            <UserPlus className="w-4 h-4" />
            <span>Register New Customer</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider text-[10px]">
              <tr>
                <th className="py-3 px-4">Customer Name</th>
                <th className="py-3 px-4">Phone Number</th>
                <th className="py-3 px-4">Estate / Location</th>
                <th className="py-3 px-4">Credit Limit</th>
                <th className="py-3 px-4">Outstanding Debt</th>
                <th className="py-3 px-4">Debt Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium text-slate-700 dark:text-slate-300">
              {filteredCustomers.map((c) => {
                const debtRatio = (c.currentDebt / c.creditLimit) * 100;
                const hasDebt = c.currentDebt > 0;

                return (
                  <tr
                    key={c.id}
                    onClick={() => setSelectedCustomerForDebt(c)}
                    className="hover:bg-slate-50 dark:hover:bg-slate-800/40 cursor-pointer transition-colors"
                  >
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-900 dark:text-white">{c.name}</div>
                      {c.notes && (
                        <div className="text-[10px] text-slate-400 dark:text-slate-500 truncate max-w-xs">{c.notes}</div>
                      )}
                    </td>
                    <td className="py-3 px-4 font-mono">{c.phone}</td>
                    <td className="py-3 px-4 text-slate-600 dark:text-slate-400">{c.estate || '—'}</td>
                    <td className="py-3 px-4">
                      {settings.currency} {c.creditLimit.toLocaleString()}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`font-black text-sm ${
                          hasDebt ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-700 dark:text-emerald-400'
                        }`}
                      >
                        {settings.currency} {c.currentDebt.toLocaleString()}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="w-24">
                        <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              debtRatio > 80
                                ? 'bg-rose-500'
                                : debtRatio > 50
                                ? 'bg-amber-500'
                                : 'bg-emerald-500'
                            }`}
                            style={{ width: `${Math.min(100, debtRatio)}%` }}
                          />
                        </div>
                        <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5 block">
                          {debtRatio.toFixed(0)}% of limit
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {hasDebt && (
                          <button
                            onClick={(e) => handleQuickWhatsapp(c, e)}
                            className="p-1.5 rounded-lg bg-green-50 dark:bg-green-950/60 text-green-700 dark:text-green-300 hover:bg-green-100 dark:hover:bg-green-900/60"
                            title="Send WhatsApp payment reminder"
                          >
                            <MessageSquare className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          onClick={() => setSelectedCustomerForDebt(c)}
                          className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-[11px]"
                        >
                          Ledger
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Selected Customer Statement Drawer */}
      {selectedCustomerForDebt && (
        <CustomerDetailDrawer
          customer={selectedCustomerForDebt}
          onClose={() => setSelectedCustomerForDebt(null)}
        />
      )}

      {/* Register Customer Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-bold text-slate-900 dark:text-white text-base">Register New Customer</h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateCustomer} className="py-4 space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Full Name:</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Mama Kevin, Teacher Wanjiku"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-xl font-medium focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Safaricom Phone Number:
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 0722123456"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-xl font-mono focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Estate / House / Plot:</label>
                <input
                  type="text"
                  placeholder="e.g. Pipeline Phase 2, House 4B"
                  value={estate}
                  onChange={(e) => setEstate(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-xl focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Credit Limit ({settings.currency}):
                </label>
                <input
                  type="number"
                  min="500"
                  value={creditLimit}
                  onChange={(e) => setCreditLimit(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-xl font-bold text-slate-900 dark:text-white focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Customer Notes / Schedule:</label>
                <input
                  type="text"
                  placeholder="e.g. Clears balance every Friday or end-month"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-xl focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md"
                >
                  Save Customer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
