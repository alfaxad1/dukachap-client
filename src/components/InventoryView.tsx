import React, { useState, useMemo } from 'react';
import {
  Package,
  Plus,
  Minus,
  Search,
  AlertTriangle,
  Edit2,
  Trash2,
  TrendingUp,
  DollarSign,
  Download,
  X,
  CheckCircle2,
  WifiOff,
  Mic, Camera, Loader2, Check, PackagePlus
} from 'lucide-react';
import { useBusiness } from '../context/BusinessContext';
import { Product } from '../types';
import { increment3Api } from '../lib/api';

export const InventoryView: React.FC = () => {
  const {
    products,
    settings,
    analytics,
    addProduct,
    updateProduct,
    adjustStock,
    deleteProduct,
    isOnline
  } = useBusiness();

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [showLowStockOnly, setShowLowStockOnly] = useState(false);

  // Add / Edit Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Form fields
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Unga & Grains');
  const [sku, setSku] = useState('');
  const [barcode, setBarcode] = useState('');
  const [costPrice, setCostPrice] = useState('');
  const [sellingPrice, setSellingPrice] = useState('');
  const [wholesalePrice, setWholesalePrice] = useState('');
  const [stock, setStock] = useState('');
  const [minStockAlert, setMinStockAlert] = useState('10');
  const [unit, setUnit] = useState('packet');
  const [voiceOpen, setVoiceOpen] = useState(false);
  const [voiceListening, setVoiceListening] = useState(false);
  const [voiceDraft, setVoiceDraft] = useState('');
  const [recognitionBusy, setRecognitionBusy] = useState(false);
  const [recognitionMessage, setRecognitionMessage] = useState('');
  const [recognitionItem, setRecognitionItem] = useState<any>(null);
  const [packetsPerCarton, setPacketsPerCarton] = useState('');
  const [cartonsCount, setCartonsCount] = useState('0');
  const [loosePackets, setLoosePackets] = useState('0');

  const categories = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => set.add(p.category));
    return ['All', ...Array.from(set)];
  }, [products]);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchesSearch =
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.barcode.includes(search) ||
        p.sku.toLowerCase().includes(search.toLowerCase());
      const matchesCat =
        selectedCategory === 'All' || p.category === selectedCategory;
      const matchesLowStock = !showLowStockOnly || p.stock <= p.minStockAlert;
      return matchesSearch && matchesCat && matchesLowStock;
    });
  }, [products, search, selectedCategory, showLowStockOnly]);

  const handleOpenAddModal = () => {
    setRecognitionItem(null);
    setRecognitionMessage('');
    setEditingProduct(null);
    setName('');
    setCategory('Unga & Grains');
    setSku(`SKU-${Date.now().toString().slice(-4)}`);
    setBarcode(`${Math.floor(100000000000 + Math.random() * 900000000000)}`);
    setCostPrice('');
    setSellingPrice('');
    setWholesalePrice('');
    setStock('20');
    setMinStockAlert('10');
    setUnit('pcs');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (p: Product) => {
    setEditingProduct(p);
    setName(p.name);
    setCategory(p.category);
    setSku(p.sku);
    setBarcode(p.barcode);
    setCostPrice(String(p.costPrice));
    setSellingPrice(String(p.sellingPrice));
    setWholesalePrice(p.wholesalePrice ? String(p.wholesalePrice) : '');
    setStock(String(p.stock));
    setMinStockAlert(String(p.minStockAlert));
    setUnit(p.unit);
    setIsModalOpen(true);
  };

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !costPrice || !sellingPrice) return;
    if (recognitionItem && Number(cartonsCount) > 0 && !(Number(packetsPerCarton) > 0)) { setRecognitionMessage('Enter how many packets are in one carton before confirming the carton quantity.'); return; }

    const confirmedStock = recognitionItem ? confirmedPackCount : Number(stock);
    if (editingProduct) {
      await updateProduct(editingProduct.id, {
        name,
        category,
        sku,
        barcode,
        costPrice: Number(costPrice),
        sellingPrice: Number(sellingPrice),
        wholesalePrice: wholesalePrice ? Number(wholesalePrice) : undefined,
        stock: confirmedStock,
        minStockAlert: Number(minStockAlert),
        unit
      });
    } else {
      await addProduct({
        name,
        category,
        sku,
        barcode,
        costPrice: Number(costPrice),
        sellingPrice: Number(sellingPrice),
        wholesalePrice: wholesalePrice ? Number(wholesalePrice) : undefined,
        stock: confirmedStock,
        minStockAlert: Number(minStockAlert),
        unit
      });
    }

    setIsModalOpen(false);
    setRecognitionItem(null);
  };

  const startInventoryVoice = () => {
    const w = window as any; const Speech = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Speech) { setVoiceOpen(true); setRecognitionMessage('Voice recognition is unavailable in this browser. Type your stock note below instead.'); return; }
    const recognition = new Speech(); recognition.lang = 'en-KE'; recognition.interimResults = false; recognition.maxAlternatives = 1;
    recognition.onstart = () => { setVoiceListening(true); setVoiceOpen(true); setRecognitionMessage('Listening… say the product name and stock quantity.'); };
    recognition.onend = () => setVoiceListening(false);
    recognition.onerror = () => { setVoiceListening(false); setRecognitionMessage('Microphone access failed. Allow microphone permission or type your entry.'); };
    recognition.onresult = (event: any) => { const text = event.results?.[0]?.[0]?.transcript || ''; setVoiceDraft(text); setName(text); const cartons = text.match(/(\d+)\s*carton/i); const packets = text.match(/(\d+)\s*packet/i); if(cartons) setCartonsCount(cartons[1]); if(packets) setLoosePackets(packets[1]); setVoiceOpen(true); setRecognitionMessage('Voice draft captured. Confirm the product and quantity fields before saving.'); };
    try { recognition.start(); } catch { setVoiceOpen(true); setRecognitionMessage('Could not start microphone. Please try again or type your entry.'); }
  };

  const recognizeInventoryProduct = async (file?: File) => {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { setRecognitionMessage('Choose an image under 5 MB.'); return; }
    setRecognitionBusy(true); setRecognitionMessage('Identifying the product from its packaging…');
    try {
      const base64 = await new Promise<string>((resolve, reject) => { const r = new FileReader(); r.onload = () => resolve(String(r.result).split(',')[1] || ''); r.onerror = reject; r.readAsDataURL(file); });
      const result = await increment3Api.recognizeProducts(base64, file.type); const item = result.items?.[0];
      if (!item) throw new Error('No clear product match found. Try a front-facing photo with the label visible.');
      setRecognitionItem(item); setName(item.name || ''); setCategory(item.category || 'General'); setUnit(item.baseUnit || 'packet');
      setPacketsPerCarton(String(item.packaging?.unitsPerOuter || '')); setCartonsCount('0'); setLoosePackets('0'); setStock('0');
      setRecognitionMessage('Review the suggested product details and packaging before adding it.'); setIsModalOpen(true);
    } catch (e: any) { setRecognitionMessage(e.message || 'Product recognition failed.'); }
    finally { setRecognitionBusy(false); }
  };

  const confirmedPackCount = Math.max(0, Number(cartonsCount) || 0) * Math.max(0, Number(packetsPerCarton) || 0) + Math.max(0, Number(loosePackets) || 0);

  return (
    <div className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto bg-slate-50 dark:bg-slate-950 transition-colors duration-200 space-y-6">
      {/* Top Valuation Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Inventory Retail Value</span>
          <div className="text-xl font-black text-slate-900 dark:text-white mt-1">
            {settings.currency} {(analytics?.totalInventoryValue || 0).toLocaleString()}
          </div>
          <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold mt-0.5 block">
            Selling Price Sum
          </span>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Inventory Cost Value</span>
          <div className="text-xl font-black text-slate-900 dark:text-white mt-1">
            {settings.currency} {(analytics?.totalStockCost || 0).toLocaleString()}
          </div>
          <span className="text-[11px] text-slate-400 dark:text-slate-500 font-medium mt-0.5 block">
            Wholesale Capital Tied Up
          </span>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Potential Shelf Profit</span>
          <div className="text-xl font-black text-emerald-700 dark:text-emerald-400 mt-1">
            {settings.currency}{' '}
            {((analytics?.totalInventoryValue || 0) - (analytics?.totalStockCost || 0)).toLocaleString()}
          </div>
          <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold mt-0.5 block">
            Expected Margin
          </span>
        </div>

        <div
          onClick={() => setShowLowStockOnly(!showLowStockOnly)}
          className={`p-4 rounded-2xl border cursor-pointer transition-all shadow-xs ${
            showLowStockOnly
              ? 'bg-amber-100 dark:bg-amber-950/70 border-amber-400 dark:border-amber-700'
              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-amber-300 dark:hover:border-amber-700'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-600 dark:text-slate-400 font-medium">Low Stock Alerts</span>
            <AlertTriangle className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-xl font-black text-amber-700 dark:text-amber-400 mt-1">
            {analytics?.lowStockItemsCount || 0} Items
          </div>
          <span className="text-[11px] text-amber-800 dark:text-amber-300 font-semibold mt-0.5 block">
            {showLowStockOnly ? 'Filtered: Tap to show all' : 'Tap to filter reorders'}
          </span>
        </div>
      </div>

      {/* Product List Header & Controls */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          <div className="flex items-center gap-2 flex-1">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search catalog by name, barcode, or SKU..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-1 focus:ring-emerald-500"
              />
            </div>

            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="text-xs border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium"
            >
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            {!isOnline && (
              <span className="px-3 py-1.5 rounded-xl bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300 text-xs font-semibold flex items-center gap-1.5 shadow-2xs">
                <WifiOff className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                <span>Offline Catalog</span>
              </span>
            )}
            <label className="px-3 py-2 rounded-xl border border-emerald-600 text-emerald-700 dark:text-emerald-300 font-bold text-xs cursor-pointer flex items-center gap-1.5">
              <Camera className="w-4 h-4"/> Identify product
              <input type="file" accept="image/jpeg,image/png,image/webp" capture="environment" className="hidden" onChange={e => { void recognizeInventoryProduct(e.target.files?.[0]); e.currentTarget.value = ''; }}/>
            </label>
            <button
              onClick={handleOpenAddModal}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md transition-colors flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Add New Product</span>
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider text-[10px]">
              <tr>
                <th className="py-3 px-4">Item Name</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">SKU / Barcode</th>
                <th className="py-3 px-4">Cost Price</th>
                <th className="py-3 px-4">Selling Price</th>
                <th className="py-3 px-4">Margin (KES / %)</th>
                <th className="py-3 px-4">Stock Level</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium text-slate-700 dark:text-slate-300">
              {filteredProducts.map((p) => {
                const marginKes = p.sellingPrice - p.costPrice;
                const marginPct = ((marginKes / p.costPrice) * 100).toFixed(0);
                const isLow = p.stock <= p.minStockAlert;

                return (
                  <tr key={p.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-900 dark:text-white">{p.name}</div>
                      <div className="text-[10px] text-slate-400 dark:text-slate-500">Unit: {p.unit}</div>
                    </td>
                    <td className="py-3 px-4 text-slate-600 dark:text-slate-400">{p.category}</td>
                    <td className="py-3 px-4 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                      <div>{p.sku}</div>
                      <div className="text-[10px] text-slate-400 dark:text-slate-500">{p.barcode}</div>
                    </td>
                    <td className="py-3 px-4">
                      {settings.currency} {p.costPrice.toLocaleString()}
                    </td>
                    <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">
                      {settings.currency} {p.sellingPrice.toLocaleString()}
                    </td>
                    <td className="py-3 px-4 text-emerald-700 dark:text-emerald-400 font-semibold">
                      +{settings.currency} {marginKes} ({marginPct}%)
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => adjustStock(p.id, -1)}
                          className="w-6 h-6 rounded bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 flex items-center justify-center font-bold"
                          title="Reduce stock"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span
                          className={`font-bold px-2 py-0.5 rounded text-xs min-w-8 text-center ${
                            p.stock === 0
                              ? 'bg-rose-100 dark:bg-rose-950 text-rose-800 dark:text-rose-300'
                              : isLow
                              ? 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white'
                          }`}
                        >
                          {p.stock}
                        </span>
                        <button
                          onClick={() => adjustStock(p.id, 1)}
                          className="w-6 h-6 rounded bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 flex items-center justify-center font-bold"
                          title="Restock +1"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => handleOpenEditModal(p)}
                          className="p-1.5 text-slate-400 hover:text-slate-800 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            if (confirm(`Delete ${p.name} from catalog?`)) {
                              deleteProduct(p.id);
                            }
                          }}
                          className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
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

      {/* Add / Edit Product Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-bold text-slate-900 dark:text-white text-base">
                {editingProduct ? 'Edit Product Item' : 'Add New Inventory Product'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {recognitionItem && <div className="rounded-xl border border-emerald-200 bg-emerald-50 dark:bg-emerald-950/40 dark:border-emerald-800 p-3 mb-3 space-y-2">
              <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-200 text-xs font-bold"><Check className="w-4 h-4"/> AI suggestion — verify before saving</div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">{recognitionItem.name} {recognitionItem.size}</p>
              <p className="text-xs text-slate-600 dark:text-slate-300">{recognitionItem.brand} {recognitionItem.variant} · {Math.round((recognitionItem.confidence || 0)*100)}% confidence</p>
              <p className="text-[11px] text-slate-500">Confirm the label. Barcode is optional and not required for product identification.</p>
              <div className="grid grid-cols-3 gap-2">
                <label className="text-[11px] font-semibold">Cartons<div className="mt-1 flex items-center gap-1"><button type="button" onClick={()=>setCartonsCount(String(Math.max(0,(Number(cartonsCount)||0)-1)))} className="rounded-lg border px-2 py-2">−</button><input type="number" min="0" value={cartonsCount} onChange={e=>setCartonsCount(e.target.value)} className="min-w-0 w-full rounded-lg border p-2 bg-white dark:bg-slate-900"/><button type="button" onClick={()=>setCartonsCount(String((Number(cartonsCount)||0)+1))} className="rounded-lg border px-2 py-2">+</button></div></label>
                <label className="text-[11px] font-semibold">Packets/carton<input type="number" min="1" value={packetsPerCarton} onChange={e=>setPacketsPerCarton(e.target.value)} placeholder="Set count" className="mt-1 w-full rounded-lg border p-2 bg-white dark:bg-slate-900"/></label>
                <label className="text-[11px] font-semibold">Loose packets<div className="mt-1 flex items-center gap-1"><button type="button" onClick={()=>setLoosePackets(String(Math.max(0,(Number(loosePackets)||0)-1)))} className="rounded-lg border px-2 py-2">−</button><input type="number" min="0" value={loosePackets} onChange={e=>setLoosePackets(e.target.value)} className="min-w-0 w-full rounded-lg border p-2 bg-white dark:bg-slate-900"/><button type="button" onClick={()=>setLoosePackets(String((Number(loosePackets)||0)+1))} className="rounded-lg border px-2 py-2">+</button></div></label>
              </div>
              <div className="text-sm font-black text-emerald-800 dark:text-emerald-200">Calculated total: {confirmedPackCount.toLocaleString()} {recognitionItem.packaging?.innerUnit || recognitionItem.baseUnit || 'units'}</div>
              <button type="button" onClick={()=>setRecognitionItem(null)} className="text-xs underline text-slate-500">Dismiss suggestion</button>
            </div>}
            {recognitionMessage && <p className="text-xs text-amber-700 dark:text-amber-300 mb-2">{recognitionBusy ? <Loader2 className="inline w-3 h-3 animate-spin mr-1"/> : null}{recognitionMessage}</p>}
            <form onSubmit={handleSubmitForm} className="py-4 space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Product Name:
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Unga Pembe 2kg, Omo 500g"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-xl font-medium focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Category:
                  </label>
                  <input
                    type="text"
                    required
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-xl focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Unit Type:
                  </label>
                  <select
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-1 focus:ring-emerald-500 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  >
                    <option value="packet">packet</option>
                    <option value="bottle">bottle</option>
                    <option value="can">can</option>
                    <option value="loaf">loaf</option>
                    <option value="pouch">pouch</option>
                    <option value="box">box</option>
                    <option value="bar">bar</option>
                    <option value="kg">kg</option>
                    <option value="card">scratch card</option>
                    <option value="pcs">pieces</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Cost Price (KES):
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    placeholder="140"
                    value={costPrice}
                    onChange={(e) => setCostPrice(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-xl font-bold focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Selling Price (KES):
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    placeholder="170"
                    value={sellingPrice}
                    onChange={(e) => setSellingPrice(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-xl font-bold text-emerald-800 dark:text-emerald-400 focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Wholesale (KES):
                  </label>
                  <input
                    type="number"
                    min="0"
                    placeholder="160"
                    value={wholesalePrice}
                    onChange={(e) => setWholesalePrice(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-xl focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Initial Stock Count:
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-xl font-bold focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Low Stock Threshold:
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={minStockAlert}
                    onChange={(e) => setMinStockAlert(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-xl focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    SKU Code:
                  </label>
                  <input
                    type="text"
                    value={sku}
                    onChange={(e) => setSku(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-xl font-mono text-[11px]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Barcode Number:
                  </label>
                  <input
                    type="text"
                    value={barcode}
                    onChange={(e) => setBarcode(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-xl font-mono text-[11px]"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md"
                >
                  {editingProduct ? 'Save Changes' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {voiceOpen && <div className="fixed bottom-24 right-4 z-[60] w-[min(92vw,360px)] rounded-2xl border border-emerald-200 bg-white dark:bg-slate-900 dark:border-slate-700 shadow-2xl p-4 space-y-2">
        <div className="flex items-center justify-between"><strong className="text-sm">Voice stock entry</strong><button onClick={()=>setVoiceOpen(false)} className="text-slate-500" aria-label="Close voice entry"><X className="w-4 h-4"/></button></div>
        <p className="text-xs text-slate-500">Speak a product name or stock note. Review it before saving.</p>
        <textarea value={voiceDraft} onChange={e=>{setVoiceDraft(e.target.value);setName(e.target.value);}} placeholder="e.g. Mountain Side milk 500 ml, add 2 cartons and 3 packets" className="w-full rounded-xl border p-3 text-sm bg-white dark:bg-slate-800 dark:border-slate-700"/>
        {recognitionMessage && <p className="text-xs text-amber-700">{recognitionMessage}</p>}
        <div className="flex gap-2"><button onClick={startInventoryVoice} className="flex-1 rounded-xl bg-emerald-700 text-white p-2 text-xs font-bold">{voiceListening ? 'Listening…' : 'Speak'}</button><button onClick={()=>{setIsModalOpen(true);setVoiceOpen(false);}} className="flex-1 rounded-xl border border-emerald-700 text-emerald-700 p-2 text-xs font-bold">Review entry</button></div>
      </div>}
      <button type="button" onClick={startInventoryVoice} aria-label="Start voice stock taking" title="Voice stock taking" className="fixed z-[55] bottom-24 right-4 lg:bottom-8 lg:right-8 h-14 w-14 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white shadow-xl border-4 border-white dark:border-slate-900 flex items-center justify-center"><Mic className="w-6 h-6"/></button>
    </div>
  );
};
