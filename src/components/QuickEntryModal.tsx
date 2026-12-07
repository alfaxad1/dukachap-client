import React, { useState } from 'react';
import { PlusCircle, X } from 'lucide-react';
import { useBusiness } from '../context/BusinessContext';
import { Product } from '../types';

export const QuickEntryModal: React.FC = () => {
  const { isQuickEntryOpen, setIsQuickEntryOpen, addToCart, settings } = useBusiness();
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [qty, setQty] = useState('1');

  if (!isQuickEntryOpen) return null;

  const handleAddQuickItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !price) return;

    const customProduct: Product = {
      id: `custom-${Date.now()}`,
      name: name.trim(),
      category: 'Quick Non-Catalog',
      sku: 'QUICK-CUSTOM',
      barcode: `QCK-${Date.now().toString().slice(-6)}`,
      costPrice: Math.floor(Number(price) * 0.8), // assume 20% margin for custom items
      sellingPrice: Number(price),
      stock: 999,
      minStockAlert: 1,
      unit: 'pcs',
      updatedAt: new Date().toISOString()
    };

    addToCart(customProduct, Number(qty || 1));
    setIsQuickEntryOpen(false);
    setName('');
    setPrice('');
    setQty('1');
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-slate-100 dark:border-slate-800 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <PlusCircle className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <h3 className="font-bold text-slate-900 dark:text-white text-base">Quick Custom Item</h3>
          </div>
          <button
            onClick={() => setIsQuickEntryOpen(false)}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleAddQuickItem} className="space-y-3 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Item Description / Name:</label>
            <input
              type="text"
              required
              placeholder="e.g. Mayai ya Kienyeji (3 pcs), Mandazi, Airtime"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-xl font-medium focus:ring-1 focus:ring-emerald-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Unit Price ({settings.currency}):
              </label>
              <input
                type="number"
                required
                min="1"
                placeholder="50"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-xl font-bold text-slate-900 dark:text-white focus:ring-1 focus:ring-emerald-500"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Quantity:</label>
              <input
                type="number"
                required
                min="1"
                value={qty}
                onChange={(e) => setQty(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-xl font-bold text-slate-900 dark:text-white focus:ring-1 focus:ring-emerald-500"
              />
            </div>
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsQuickEntryOpen(false)}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md"
            >
              Add to Cart
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
