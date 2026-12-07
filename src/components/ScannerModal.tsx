import React, { useState } from 'react';
import {
  QrCode,
  X,
  Camera,
  Check,
  Search,
  Volume2
} from 'lucide-react';
import { useBusiness } from '../context/BusinessContext';

export const ScannerModal: React.FC = () => {
  const { isScannerOpen, setIsScannerOpen, products, addToCart, addNotification } = useBusiness();
  const [manualCode, setManualCode] = useState('');

  if (!isScannerOpen) return null;

  const handleScanCode = (code: string) => {
    const found = products.find((p) => p.barcode === code || p.sku.toLowerCase() === code.toLowerCase());
    if (found) {
      addToCart(found, 1);
      addNotification('success', `Scanned: ${found.name}`);
      setIsScannerOpen(false);
    } else {
      addNotification('error', `Barcode "${code}" not found in catalog.`);
    }
  };

  const sampleBarcodes = products.slice(0, 6);

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-100 dark:border-slate-800 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <QrCode className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <h3 className="font-bold text-slate-900 dark:text-white text-base">Barcode & SKU Scanner</h3>
          </div>
          <button
            onClick={() => setIsScannerOpen(false)}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Viewfinder Animation */}
        <div className="w-full h-48 bg-slate-950 rounded-xl relative overflow-hidden flex flex-col items-center justify-center border-2 border-slate-800">
          <div className="w-48 h-28 border-2 border-emerald-500/80 rounded-lg relative flex items-center justify-center">
            {/* Animated Laser Line */}
            <div className="absolute left-0 right-0 h-0.5 bg-red-500 shadow-[0_0_8px_#ef4444] animate-bounce" />
            <Camera className="w-8 h-8 text-emerald-400/40" />
          </div>
          <span className="text-[11px] text-emerald-400 font-mono mt-3">
            Align barcode inside viewfinder
          </span>
        </div>

        {/* Manual Barcode Input */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Manual Barcode / SKU Entry:
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="e.g. 616110123456 or UNG-JOG-2KG"
              value={manualCode}
              onChange={(e) => setManualCode(e.target.value)}
              className="flex-1 px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-xl text-xs font-mono focus:ring-1 focus:ring-emerald-500"
            />
            <button
              onClick={() => handleScanCode(manualCode)}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs"
            >
              Scan
            </button>
          </div>
        </div>

        {/* Quick Sample Barcodes for Testing */}
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 block mb-2">
            Quick Test Barcodes:
          </span>
          <div className="grid grid-cols-2 gap-2 max-h-36 overflow-y-auto">
            {sampleBarcodes.map((prod) => (
              <button
                key={prod.id}
                onClick={() => handleScanCode(prod.barcode)}
                className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/60 hover:border-emerald-300 dark:hover:border-emerald-700 text-left text-xs transition-colors"
              >
                <div className="font-bold text-slate-900 dark:text-white truncate">{prod.name}</div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 font-mono">{prod.barcode}</div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
