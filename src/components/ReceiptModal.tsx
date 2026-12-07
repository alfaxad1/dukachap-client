import React from 'react';
import {
  X,
  Printer,
  MessageSquare,
  CheckCircle2,
  Download,
  Share2
} from 'lucide-react';
import { useBusiness } from '../context/BusinessContext';
import { Sale } from '../types';

export const ReceiptModal: React.FC = () => {
  const { selectedSaleForReceipt, setSelectedSaleForReceipt, settings } = useBusiness();

  if (!selectedSaleForReceipt) return null;

  const sale = selectedSaleForReceipt;

  const handlePrint = () => {
    window.print();
  };

  const handleShareWhatsApp = () => {
    const lines = [
      `🧾 *${settings.name.toUpperCase()}*`,
      `Tel: ${settings.phone} | Till: ${settings.tillNumber}`,
      `Receipt No: ${sale.receiptNo}`,
      `Date: ${new Date(sale.createdAt).toLocaleString('en-KE')}`,
      `Cashier: ${sale.cashierName}`,
      '--------------------------------',
      ...sale.items.map(
        (i) => `${i.quantity}x ${i.name} - ${settings.currency} ${i.subtotal.toLocaleString()}`
      ),
      '--------------------------------',
      `*TOTAL: ${settings.currency} ${sale.total.toLocaleString()}*`,
      `Payment: ${sale.payment.method}`,
      sale.payment.mpesaReference ? `M-Pesa Ref: ${sale.payment.mpesaReference}` : '',
      '--------------------------------',
      settings.receiptFooterMessage
    ].filter(Boolean);

    const text = encodeURIComponent(lines.join('\n'));
    window.open(`https://wa.me/?text=${text}`, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-slate-100 dark:border-slate-800 flex flex-col justify-between">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-bold text-xs">
            <CheckCircle2 className="w-4 h-4" />
            <span>Sale Completed Successfully</span>
          </div>
          <button
            onClick={() => setSelectedSaleForReceipt(null)}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Realistic Thermal Receipt Slip (Always paper white with dark ink for thermal realism) */}
        <div className="my-4 p-5 bg-white text-slate-950 border border-dashed border-slate-300 rounded-xl font-mono text-[11px] leading-tight space-y-2.5 shadow-xs print:m-0 print:border-none print:shadow-none">
          <div className="text-center space-y-0.5">
            <h4 className="font-extrabold text-sm text-slate-950 tracking-wider">
              {settings.name.toUpperCase()}
            </h4>
            <p className="text-[10px] text-slate-600">{settings.address}, {settings.town}</p>
            <p className="text-[10px] text-slate-600">TEL: {settings.phone}</p>
            <p className="text-[10px] text-slate-800 font-bold">LIPA NA M-PESA TILL: {settings.tillNumber}</p>
            {settings.kraPin && (
              <p className="text-[9px] text-slate-500">KRA PIN: {settings.kraPin}</p>
            )}
          </div>

          <div className="border-t border-dashed border-slate-300 pt-2 text-[10px] space-y-0.5">
            <div className="flex justify-between">
              <span>RCPT NO:</span>
              <span className="font-bold">{sale.receiptNo}</span>
            </div>
            <div className="flex justify-between">
              <span>DATE:</span>
              <span>{new Date(sale.createdAt).toLocaleString('en-KE')}</span>
            </div>
            <div className="flex justify-between">
              <span>CASHIER:</span>
              <span>{sale.cashierName}</span>
            </div>
            {sale.customerName && (
              <div className="flex justify-between">
                <span>MTEJA:</span>
                <span>{sale.customerName}</span>
              </div>
            )}
          </div>

          <div className="border-t border-dashed border-slate-300 pt-2 space-y-1">
            {sale.items.map((item, idx) => (
              <div key={idx} className="flex justify-between items-start">
                <span className="truncate pr-2">
                  {item.quantity}x {item.name}
                </span>
                <span className="shrink-0 font-bold">
                  {item.subtotal.toLocaleString()}
                </span>
              </div>
            ))}
          </div>

          <div className="border-t border-dashed border-slate-300 pt-2 space-y-1">
            {sale.discount > 0 && (
              <div className="flex justify-between text-[10px] text-slate-500">
                <span>DISCOUNT:</span>
                <span>-{settings.currency} {sale.discount.toLocaleString()}</span>
              </div>
            )}
            <div className="flex justify-between font-black text-sm text-slate-950 pt-1">
              <span>TOTAL PAID:</span>
              <span>{settings.currency} {sale.total.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-[10px] text-slate-600">
              <span>PAY METHOD:</span>
              <span className="font-bold">{sale.payment.method}</span>
            </div>
            {sale.payment.mpesaReference && (
              <div className="flex justify-between text-[10px] text-slate-600">
                <span>M-PESA REF:</span>
                <span className="font-bold">{sale.payment.mpesaReference}</span>
              </div>
            )}
          </div>

          <div className="border-t border-dashed border-slate-300 pt-3 text-center text-[10px] text-slate-500 italic">
            {settings.receiptFooterMessage}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            onClick={handleShareWhatsApp}
            className="py-2.5 px-3 rounded-xl bg-green-600 hover:bg-green-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors shadow-xs"
          >
            <MessageSquare className="w-4 h-4" />
            <span>Share WhatsApp</span>
          </button>
          <button
            onClick={handlePrint}
            className="py-2.5 px-3 rounded-xl bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors shadow-xs"
          >
            <Printer className="w-4 h-4" />
            <span>Print Slip</span>
          </button>
        </div>
      </div>
    </div>
  );
};
