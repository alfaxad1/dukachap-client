import React, { useState } from 'react';
import {
  FileText,
  Plus,
  Trash2,
  Printer,
  MessageSquare,
  CheckCircle2,
  Clock,
  AlertCircle,
  X,
  Search
} from 'lucide-react';
import { useBusiness } from '../context/BusinessContext';
import { Invoice, InvoiceItem } from '../types';

export const InvoicesView: React.FC = () => {
  const { invoices, settings, createInvoice, updateInvoice } = useBusiness();

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedInvoiceForPrint, setSelectedInvoiceForPrint] = useState<Invoice | null>(null);

  // Form
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [items, setItems] = useState<InvoiceItem[]>([
    { id: '1', description: 'Unga Jogoo 2kg (1 Bale / 12 pkts)', quantity: 2, unitPrice: 2040, total: 4080 }
  ]);
  const [notes, setNotes] = useState('Payment terms: Net 7 days upon delivery. Pay via M-Pesa Till: ' + settings.tillNumber);

  const addItemRow = () => {
    setItems((prev) => [
      ...prev,
      { id: `${Date.now()}`, description: '', quantity: 1, unitPrice: 0, total: 0 }
    ]);
  };

  const updateItemRow = (id: string, field: 'description' | 'quantity' | 'unitPrice', val: any) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          const updated = { ...item, [field]: val };
          updated.total = updated.quantity * updated.unitPrice;
          return updated;
        }
        return item;
      })
    );
  };

  const removeItemRow = (id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  const subtotal = items.reduce((sum, i) => sum + i.total, 0);
  const total = subtotal;

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName || items.length === 0) return;

    await createInvoice({
      customerName,
      customerPhone,
      customerEmail,
      customerAddress,
      items,
      subtotal,
      tax: 0,
      total,
      dueDate: new Date(Date.now() + 86400000 * 7).toISOString(),
      status: 'SENT',
      notes
    });

    setIsCreateOpen(false);
    setCustomerName('');
    setCustomerPhone('');
    setCustomerEmail('');
    setCustomerAddress('');
    setItems([{ id: '1', description: '', quantity: 1, unitPrice: 0, total: 0 }]);
  };

  const handleShareWhatsApp = (inv: Invoice) => {
    const cleanPhone = inv.customerPhone.replace(/[^0-9]/g, '');
    const intlPhone = cleanPhone.startsWith('0') ? '254' + cleanPhone.slice(1) : cleanPhone;
    const msg = encodeURIComponent(
      `Habari ${inv.customerName},\nHii ni Invoice #${inv.invoiceNo} kutoka ${settings.name}.\nJumla ya Malipo ni ${settings.currency} ${inv.total.toLocaleString()}.\nTafadhali lipa kupitia M-Pesa Till: ${settings.tillNumber} au Paybill ${settings.paybillNumber} A/C ${settings.accountNumber}.\nAsante!`
    );
    window.open(`https://wa.me/${intlPhone}?text=${msg}`, '_blank');
  };

  return (
    <div className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto bg-slate-50 dark:bg-slate-950 transition-colors duration-200 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
        <div>
          <h2 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
            Commercial & Bulk Invoices
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Issue official proforma and tax invoices for schools, canteens, catering, and wholesale customers.
          </p>
        </div>

        <button
          onClick={() => setIsCreateOpen(true)}
          className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md transition-colors flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span>New Invoice</span>
        </button>
      </div>

      {/* Invoices List */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <h3 className="font-bold text-slate-900 dark:text-white text-sm">
            All Invoices ({invoices.length})
          </h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider text-[10px]">
              <tr>
                <th className="py-3 px-4">Invoice No</th>
                <th className="py-3 px-4">Client / Institution</th>
                <th className="py-3 px-4">Items Count</th>
                <th className="py-3 px-4">Total Amount</th>
                <th className="py-3 px-4">Due Date</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium text-slate-700 dark:text-slate-300">
              {invoices.map((inv) => (
                <tr key={inv.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                  <td className="py-3 px-4 font-mono font-bold text-slate-900 dark:text-white">
                    {inv.invoiceNo}
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-bold text-slate-900 dark:text-white">{inv.customerName}</div>
                    <div className="text-[10px] text-slate-400 dark:text-slate-500">{inv.customerPhone}</div>
                  </td>
                  <td className="py-3 px-4">{inv.items.length} line items</td>
                  <td className="py-3 px-4 font-black text-slate-900 dark:text-white text-sm">
                    {settings.currency} {inv.total.toLocaleString()}
                  </td>
                  <td className="py-3 px-4 text-slate-500 dark:text-slate-400">
                    {new Date(inv.dueDate).toLocaleDateString('en-KE')}
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        inv.status === 'PAID'
                          ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                          : inv.status === 'SENT'
                          ? 'bg-blue-100 dark:bg-blue-950 text-blue-800 dark:text-blue-300 border border-blue-200 dark:border-blue-800'
                          : 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800'
                      }`}
                    >
                      {inv.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => setSelectedInvoiceForPrint(inv)}
                        className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                        title="Print / View Invoice"
                      >
                        <Printer className="w-3.5 h-3.5" />
                      </button>
                      {inv.customerPhone && (
                        <button
                          onClick={() => handleShareWhatsApp(inv)}
                          className="p-1.5 rounded-lg bg-green-50 dark:bg-green-950 text-green-700 dark:text-green-300 hover:bg-green-100 dark:hover:bg-green-900/60"
                          title="Share via WhatsApp"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                        </button>
                      )}
                      {inv.status !== 'PAID' && (
                        <button
                          onClick={() => updateInvoice(inv.id, { status: 'PAID' })}
                          className="px-2 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 font-bold text-[10px] border border-emerald-200 dark:border-emerald-800"
                        >
                          Mark Paid
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Invoice Modal */}
      {isCreateOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-slate-100 dark:border-slate-800 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-bold text-slate-900 dark:text-white text-base">Create Commercial Invoice</h3>
              <button onClick={() => setIsCreateOpen(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="py-4 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Customer / Institution Name:</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Roysambu Primary Canteen, Hotel Safari"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-xl font-medium focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Phone Number:</label>
                  <input
                    type="text"
                    placeholder="0712 345 678"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-xl font-mono focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
              </div>

              {/* Items Table */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-slate-800 dark:text-slate-200">Invoice Line Items:</span>
                  <button
                    type="button"
                    onClick={addItemRow}
                    className="text-xs text-emerald-600 dark:text-emerald-400 hover:text-emerald-800 font-bold flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Row
                  </button>
                </div>

                <div className="space-y-2 border border-slate-200 dark:border-slate-700 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                  {items.map((row) => (
                    <div key={row.id} className="flex items-center gap-2">
                      <input
                        type="text"
                        required
                        placeholder="Item description (e.g. Unga Jogoo Bale)"
                        value={row.description}
                        onChange={(e) => updateItemRow(row.id, 'description', e.target.value)}
                        className="flex-1 px-2.5 py-1.5 border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                      />
                      <input
                        type="number"
                        min="1"
                        placeholder="Qty"
                        value={row.quantity}
                        onChange={(e) => updateItemRow(row.id, 'quantity', Number(e.target.value))}
                        className="w-16 text-center px-2 py-1.5 border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-bold"
                      />
                      <input
                        type="number"
                        min="0"
                        placeholder="Unit Price"
                        value={row.unitPrice}
                        onChange={(e) => updateItemRow(row.id, 'unitPrice', Number(e.target.value))}
                        className="w-24 text-right px-2 py-1.5 border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-bold"
                      />
                      <div className="w-24 text-right font-black text-slate-900 dark:text-white pr-1">
                        KSh {row.total.toLocaleString()}
                      </div>
                      {items.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeItemRow(row.id)}
                          className="text-slate-400 hover:text-rose-600 dark:hover:text-rose-400"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                <div className="flex justify-end pt-3 text-sm font-black text-slate-900 dark:text-white">
                  <span>Total Amount: {settings.currency} {total.toLocaleString()}</span>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Invoice Notes & Payment Instructions:</label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-xl focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md"
                >
                  Issue Invoice
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Invoice Printable View Modal */}
      {selectedInvoiceForPrint && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-xl w-full p-8 shadow-2xl border border-slate-100 dark:border-slate-800 space-y-6 text-slate-900 dark:text-slate-100">
            <div className="flex justify-between items-start border-b border-slate-200 dark:border-slate-800 pb-4">
              <div>
                <h3 className="text-xl font-black text-slate-900 dark:text-white">{settings.name}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">{settings.address}, {settings.town}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">Phone: {settings.phone} • Till: {settings.tillNumber}</p>
                {settings.kraPin && <p className="text-xs font-mono text-slate-500 dark:text-slate-400">KRA PIN: {settings.kraPin}</p>}
              </div>
              <div className="text-right">
                <span className="text-xs uppercase font-extrabold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-1 rounded-md border border-emerald-200 dark:border-emerald-800">
                  PROFORMA / TAX INVOICE
                </span>
                <div className="text-base font-mono font-black mt-2 text-slate-900 dark:text-white">{selectedInvoiceForPrint.invoiceNo}</div>
                <div className="text-xs text-slate-400 dark:text-slate-500">Date: {new Date(selectedInvoiceForPrint.createdAt).toLocaleDateString()}</div>
              </div>
            </div>

            <div className="text-xs">
              <span className="font-bold text-slate-400 dark:text-slate-500 uppercase text-[10px]">Billed To:</span>
              <div className="font-extrabold text-slate-900 dark:text-white text-sm mt-0.5">{selectedInvoiceForPrint.customerName}</div>
              <div className="text-slate-500 dark:text-slate-400">{selectedInvoiceForPrint.customerPhone}</div>
              {selectedInvoiceForPrint.customerAddress && (
                <div className="text-slate-500 dark:text-slate-400">{selectedInvoiceForPrint.customerAddress}</div>
              )}
            </div>

            <table className="w-full text-xs text-left">
              <thead className="border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold uppercase text-[10px]">
                <tr>
                  <th className="py-2 px-2">Item Description</th>
                  <th className="py-2 px-2 text-center">Qty</th>
                  <th className="py-2 px-2 text-right">Unit Price</th>
                  <th className="py-2 px-2 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {selectedInvoiceForPrint.items.map((i) => (
                  <tr key={i.id}>
                    <td className="py-2 px-2 font-medium text-slate-900 dark:text-slate-200">{i.description}</td>
                    <td className="py-2 px-2 text-center font-bold text-slate-900 dark:text-white">{i.quantity}</td>
                    <td className="py-2 px-2 text-right text-slate-600 dark:text-slate-400">{settings.currency} {i.unitPrice.toLocaleString()}</td>
                    <td className="py-2 px-2 text-right font-black text-slate-900 dark:text-white">{settings.currency} {i.total.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="border-t border-slate-200 dark:border-slate-800 pt-3 flex justify-between items-center text-sm font-black">
              <span>Total Payable:</span>
              <span className="text-base text-emerald-800 dark:text-emerald-400">
                {settings.currency} {selectedInvoiceForPrint.total.toLocaleString()}
              </span>
            </div>

            <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl text-[11px] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
              <strong>Payment Details:</strong> Lipa na M-Pesa Till: {settings.tillNumber} or Paybill: {settings.paybillNumber} Account: {selectedInvoiceForPrint.invoiceNo}.
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
              <button
                onClick={() => setSelectedInvoiceForPrint(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                Close
              </button>
              <button
                onClick={() => window.print()}
                className="px-4 py-2 rounded-xl bg-slate-900 dark:bg-emerald-600 dark:hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 transition-colors"
              >
                <Printer className="w-4 h-4" />
                <span>Print Invoice</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
