import React, { useState, useMemo } from 'react';
import {
  Search,
  Plus,
  Minus,
  Trash2,
  Smartphone,
  Banknote,
  BookOpen,
  Split,
  QrCode,
  Tag,
  CheckCircle2,
  X,
  User,
  ShoppingBag,
  ArrowRight,
  AlertCircle, Camera, Check
} from 'lucide-react';
import { mpesaApi, pollUntil, MpesaTx, increment3Api } from '../lib/api';
import { C2bPaymentPicker } from './C2bPaymentPicker';
import { useBusiness } from '../context/BusinessContext';
import { Product, PaymentMethod } from '../types';

export const POSView: React.FC = () => {
  const {
    products,
    customers,
    settings,
    cart,
    addToCart,
    removeFromCart,
    updateCartQuantity,
    cartDiscount,
    setCartDiscount,
    clearCart,
    cartSubtotal,
    cartTotal,
    processCheckout,
    setIsScannerOpen,
    setIsQuickEntryOpen,
    sendMpesaStkPush,
    isOnline,
    offlineQueueCount
  } = useBusiness();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [isCheckoutModalOpen, setIsCheckoutModalOpen] = useState(false);

  // Checkout modal states
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('CASH');
  const [cashTendered, setCashTendered] = useState<number>(0);
  const [mpesaPhone, setMpesaPhone] = useState<string>('');
  const [offlineMpesaCode, setOfflineMpesaCode] = useState<string>('');
  const [splitCash, setSplitCash] = useState<number>(0);
  const [splitMpesa, setSplitMpesa] = useState<number>(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [stkPushStatus, setStkPushStatus] = useState<string | null>(null);
  const [mpesaMode, setMpesaMode] = useState<'STK' | 'C2B'>('STK');
  const [selectedC2b, setSelectedC2b] = useState<MpesaTx | null>(null);
  const [isC2bPickerOpen, setIsC2bPickerOpen] = useState(false);
  const [recognitionBusy,setRecognitionBusy]=useState(false);
  const [recognitionCandidate,setRecognitionCandidate]=useState<any>(null);
  const [recognitionNotice,setRecognitionNotice]=useState('');

  // Extract categories
  const categories = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => set.add(p.category));
    return ['All', ...Array.from(set)];
  }, [products]);

  // Filter products
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchesSearch =
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.barcode.includes(searchQuery) ||
        p.sku.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory =
        selectedCategory === 'All' || p.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [products, searchQuery, selectedCategory]);

  const selectedCustomer = customers.find((c) => c.id === selectedCustomerId);

  const recognizePosProduct = async (file?: File) => {
    if(!file) return; if(file.size>5*1024*1024){setRecognitionNotice('Choose an image under 5 MB.');return;}
    setRecognitionBusy(true);setRecognitionNotice('Identifying product…');
    try { const base64=await new Promise<string>((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(String(r.result).split(',')[1]||'');r.onerror=reject;r.readAsDataURL(file);}); const result=await increment3Api.recognizeProducts(base64,file.type); if(!result.items?.length) throw new Error('No clear product found. Try a front-facing product photo.'); setRecognitionCandidate(result.items[0]); setRecognitionNotice('Confirm the product before adding it to the sale.'); } catch(e:any){setRecognitionNotice(e.message||'Recognition failed.');} finally{setRecognitionBusy(false);}
  };
  const confirmRecognizedSaleItem = () => { if(!recognitionCandidate)return; const found=products.find(p=>p.name.toLowerCase()===String(recognitionCandidate.name).toLowerCase() || (!!recognitionCandidate.barcode && p.barcode===recognitionCandidate.barcode)); if(found){addToCart(found);setRecognitionNotice(`${found.name} added to cart.`);} else {setRecognitionNotice('This product is not in your catalogue yet. Add it in Stock first, then return to checkout.');} setRecognitionCandidate(null); };

  // Open checkout modal
  const handleOpenCheckout = (method: PaymentMethod) => {
    setPaymentMethod(method);
    setCashTendered(cartTotal);
    setSplitCash(Math.floor(cartTotal / 2));
    setSplitMpesa(cartTotal - Math.floor(cartTotal / 2));
    setCheckoutError(null);
    setStkPushStatus(null);
    if (selectedCustomer?.phone) {
      setMpesaPhone(selectedCustomer.phone);
    }
    setIsCheckoutModalOpen(true);
  };

  // Submit checkout
  const handleFinalizeSale = async () => {
    setCheckoutError(null);
    setIsProcessing(true);

    try {
      if (paymentMethod === 'CREDIT') {
        if (!selectedCustomer) {
          throw new Error('Tafadhali chagua mteja (Select a customer) for credit purchase.');
        }
        if (selectedCustomer.currentDebt + cartTotal > selectedCustomer.creditLimit) {
          throw new Error(
            `Kukopesha Denied: Amount exceeds ${selectedCustomer.name}'s credit limit of ${settings.currency} ${selectedCustomer.creditLimit.toLocaleString()}. Current balance: ${settings.currency} ${selectedCustomer.currentDebt.toLocaleString()}`
          );
        }
      }

      let mpesaRef: string | undefined;
      let mpesaTxId: string | undefined;
      if (paymentMethod === 'MPESA') {
        if (isOnline && mpesaMode === 'STK') {
          if (!mpesaPhone) {
            throw new Error('Please enter customer M-Pesa phone number for STK Push.');
          }
          setStkPushStatus(`Prompt sent to ${mpesaPhone}. Ask the customer to enter their M-Pesa PIN...`);
          const sent = await mpesaApi.stkPush({
            phoneNumber: mpesaPhone,
            amount: cartTotal,
            accountReference: 'Sale',
            customerName: selectedCustomer?.name || 'Walk-in Mteja',
          });
          const result = await pollUntil(() => mpesaApi.stkStatus(sent.checkoutRequestId!), 120_000, 3000);
          if (result.status === 'PENDING') throw new Error('No response from customer yet. Try again or use "Customer paid to Till".');
          if (result.status !== 'SUCCESS') throw new Error('Customer cancelled or the M-Pesa payment failed.');
          setStkPushStatus(`Paid! M-Pesa code ${result.receiptNo}. Completing sale...`);
          mpesaRef = result.receiptNo;
          mpesaTxId = result.id;
        } else if (isOnline && mpesaMode === 'C2B') {
          if (!selectedC2b) throw new Error('Choose the customer payment from the list first.');
          if (selectedC2b.amount < cartTotal) throw new Error('Selected payment is less than the amount due.');
          mpesaRef = selectedC2b.receiptNo;
          mpesaTxId = selectedC2b.id;
        } else {
          if (!offlineMpesaCode.trim()) {
            throw new Error('Working offline: Please enter the customer M-Pesa transaction code from their Safaricom SMS.');
          }
          mpesaRef = offlineMpesaCode.trim();
        }
      }

      let paymentPayload: any = {
        method: paymentMethod,
        cashAmount: 0,
        mpesaAmount: 0,
        creditAmount: 0,
        customerId: selectedCustomer?.id,
        customerName: selectedCustomer?.name,
        mpesaReference: paymentMethod === 'MPESA' ? mpesaRef : undefined
      };

      if (paymentMethod === 'CASH') {
        paymentPayload.cashAmount = cartTotal;
      } else if (paymentMethod === 'MPESA') {
        paymentPayload.mpesaAmount = cartTotal;
      } else if (paymentMethod === 'CREDIT') {
        paymentPayload.creditAmount = cartTotal;
      } else if (paymentMethod === 'SPLIT') {
        if (splitCash + splitMpesa < cartTotal) {
          throw new Error(`Split total (${splitCash + splitMpesa}) does not match cart total (${cartTotal})`);
        }
        paymentPayload.cashAmount = splitCash;
        paymentPayload.mpesaAmount = splitMpesa;
      }

      const sale = await processCheckout(
        paymentPayload,
        selectedCustomer?.id,
        selectedCustomer?.name
      );

      if (mpesaTxId && sale?.id) {
        // Link the M-Pesa payment to this sale so it can't be used again.
        await mpesaApi.assign(mpesaTxId, sale.id).catch((e) => setCheckoutError(e.message));
      }
      setSelectedC2b(null);
      setStkPushStatus(null);
      setIsCheckoutModalOpen(false);
    } catch (err: any) {
      setCheckoutError(err.message || 'Payment processing error');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="dc-pos flex-1 flex flex-col lg:flex-row bg-shop-background">
      {/* Product Catalog Section */}
      <div className="dc-pos-catalog flex-1 flex flex-col p-3 sm:p-4 overflow-y-auto">
        {/* Search & Actions Bar */}
        <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_auto] items-stretch gap-2 mb-3">
          <div className="relative min-w-0">
            <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search product name, SKU, or scan barcode..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 dark:text-white shadow-xs text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="grid grid-cols-3 gap-2">
            <label className="px-3 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-sm font-semibold flex items-center gap-2 cursor-pointer"><Camera className="w-4 h-4"/><span>Identify product</span><input type="file" accept="image/jpeg,image/png,image/webp" capture="environment" className="hidden" onChange={e=>{void recognizePosProduct(e.target.files?.[0]);e.currentTarget.value='';}}/></label>
            <button
              onClick={() => setIsScannerOpen(true)}
              className="px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 text-sm font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-2 shadow-xs transition-colors shrink-0"
            >
              <QrCode className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>Scan Barcode</span>
            </button>
            <button
              onClick={() => setIsQuickEntryOpen(true)}
              className="px-3.5 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 flex items-center gap-2 shadow-xs transition-colors shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Custom Item</span>
            </button>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none mb-4">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                selectedCategory === cat
                  ? 'bg-slate-900 dark:bg-emerald-600 text-white shadow-xs'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Product Cards Grid */}
        <div className="dc-product-grid grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-2 sm:gap-3">
          {filteredProducts.map((prod) => {
            const isLowStock = prod.stock <= prod.minStockAlert && prod.stock > 0;
            const isOutOfStock = prod.stock === 0;

            return (
              <div
                key={prod.id}
                onClick={() => !isOutOfStock && addToCart(prod)}
                className={`dc-product-tile bg-white dark:bg-slate-900 border p-3 flex flex-col justify-between cursor-pointer transition-colors ${
                  isOutOfStock
                    ? 'opacity-60 border-slate-200 dark:border-slate-800 cursor-not-allowed'
                    : isLowStock
                    ? 'border-amber-300 dark:border-amber-700 hover:border-amber-400'
                    : 'border-slate-200 dark:border-slate-800 hover:border-emerald-500 dark:hover:border-emerald-500'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between text-[11px] text-slate-400 dark:text-slate-500 mb-1">
                    <span className="truncate uppercase font-mono">{prod.sku}</span>
                    <span
                      className={`font-semibold px-1.5 py-0.5 rounded text-[10px] ${
                        isOutOfStock
                          ? 'bg-rose-100 dark:bg-rose-950 text-rose-800 dark:text-rose-300'
                          : isLowStock
                          ? 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300'
                          : 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                      }`}
                    >
                      {prod.stock} {prod.unit}
                    </span>
                  </div>
                  <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm line-clamp-2 leading-tight">
                    {prod.name}
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{prod.category}</p>
                </div>

                <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <div>
                    <span className="text-xs text-slate-400 font-medium">KSh </span>
                    <span className="text-base font-extrabold text-slate-900 dark:text-white">
                      {prod.sellingPrice.toLocaleString()}
                    </span>
                  </div>
                  <button
                    disabled={isOutOfStock}
                    className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-600 hover:text-white dark:hover:bg-emerald-500 dark:hover:text-slate-950 flex items-center justify-center transition-colors font-bold disabled:opacity-40"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Cart & Quick Checkout Drawer */}
      <div className="dc-cart w-full bg-white dark:bg-slate-900 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-slate-800 flex flex-col shrink-0">
        {/* Cart Header */}
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-800/60">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <h2 className="font-bold text-slate-900 dark:text-white text-base">Shopping Cart</h2>
            <span className="bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 text-xs px-2 py-0.5 rounded-full font-bold">
              {cart.reduce((sum, i) => sum + i.quantity, 0)} items
            </span>
          </div>
          {cart.length > 0 && (
            <button
              onClick={() => clearCart()}
              className="text-xs text-rose-600 hover:text-rose-800 dark:text-rose-400 font-semibold flex items-center gap-1"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear
            </button>
          )}
        </div>

        {/* Customer Assignment (for Debtors / Receipts) */}
        <div className="px-4 py-2.5 border-b border-slate-100 dark:border-slate-800 bg-emerald-50/40 dark:bg-emerald-950/20 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300 font-medium shrink-0">
            <User className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
            <span>Mteja:</span>
          </div>
          <select
            value={selectedCustomerId}
            onChange={(e) => setSelectedCustomerId(e.target.value)}
            className="text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1 text-slate-800 dark:text-slate-200 font-medium focus:ring-1 focus:ring-emerald-500 focus:outline-none flex-1 truncate"
          >
            <option value="">Walk-in Cash Customer (Non-debtor)</option>
            {customers.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} {c.currentDebt > 0 ? `(Owes KSh ${c.currentDebt})` : ''}
              </option>
            ))}
          </select>
        </div>

        {/* Cart Items List */}
        <div className="dc-cart-items flex-1 overflow-y-auto p-3 space-y-2.5">
          {cart.length === 0 ? (
            <div className="h-48 flex flex-col items-center justify-center text-center text-slate-400 dark:text-slate-500 p-6">
              <ShoppingBag className="w-12 h-12 text-slate-200 dark:text-slate-700 mb-2" />
              <p className="text-sm font-medium">Cart is empty</p>
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
                Tap items from the shelf or scan barcode to begin sale
              </p>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={item.product.id}
                className="flex items-center justify-between p-2.5 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 hover:bg-slate-50 dark:hover:bg-slate-800/70"
              >
                <div className="flex-1 pr-2 truncate">
                  <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">
                    {item.product.name}
                  </h4>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    KSh {item.product.sellingPrice.toLocaleString()} each
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <div className="flex items-center bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg shadow-2xs">
                    <button
                      onClick={() =>
                        updateCartQuantity(item.product.id, item.quantity - 1)
                      }
                      className="p-1 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-7 text-center text-xs font-bold text-slate-900 dark:text-white">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() =>
                        updateCartQuantity(item.product.id, item.quantity + 1)
                      }
                      className="p-1 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="w-16 text-right font-extrabold text-xs text-slate-900 dark:text-white">
                    KSh{' '}
                    {(
                      (item.customPrice || item.product.sellingPrice) *
                      item.quantity
                    ).toLocaleString()}
                  </div>

                  <button
                    onClick={() => removeFromCart(item.product.id)}
                    className="text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 p-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Pricing Breakdown & Quick Actions */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 space-y-3">
          <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
            <div className="flex justify-between">
              <span>Subtotal:</span>
              <span className="font-semibold text-slate-900 dark:text-white">
                {settings.currency} {cartSubtotal.toLocaleString()}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1">
                <Tag className="w-3.5 h-3.5 text-slate-400" />
                Discount (KSh):
              </span>
              <input
                type="number"
                min="0"
                value={cartDiscount || ''}
                placeholder="0"
                onChange={(e) => setCartDiscount(Math.max(0, Number(e.target.value)))}
                className="w-20 text-right bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded px-2 py-0.5 text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>
            <div className="flex justify-between text-base font-extrabold text-slate-900 dark:text-white pt-2 border-t border-slate-200 dark:border-slate-700">
              <span>Total Payable:</span>
              <span className="text-emerald-700 dark:text-emerald-400">
                {settings.currency} {cartTotal.toLocaleString()}
              </span>
            </div>
          </div>

          {/* 4 Core Payment Buttons */}
          <div className="grid grid-cols-2 gap-2 pt-1">
            {/* Cash */}
            <button
              disabled={cart.length === 0}
              onClick={() => handleOpenCheckout('CASH')}
              className="py-3 px-3 rounded-xl bg-slate-900 dark:bg-slate-800 text-white font-bold text-xs flex items-center justify-center gap-2 hover:bg-slate-800 dark:hover:bg-slate-700 transition-colors shadow-xs disabled:opacity-50"
            >
              <Banknote className="w-4 h-4 text-emerald-400" />
              <span>Cash Pesa</span>
            </button>

            {/* M-Pesa STK Push */}
            <button
              disabled={cart.length === 0}
              onClick={() => handleOpenCheckout('MPESA')}
              className="py-3 px-3 rounded-xl bg-emerald-600 text-white font-bold text-xs flex items-center justify-center gap-2 hover:bg-emerald-700 transition-colors shadow-xs disabled:opacity-50"
            >
              <Smartphone className="w-4 h-4 text-emerald-200" />
              <span>Lipa M-Pesa</span>
            </button>

            {/* Kukopesha (Credit) */}
            <button
              disabled={cart.length === 0}
              onClick={() => handleOpenCheckout('CREDIT')}
              className="py-2.5 px-3 rounded-xl bg-amber-500 text-white font-bold text-xs flex items-center justify-center gap-2 hover:bg-amber-600 transition-colors shadow-xs disabled:opacity-50"
            >
              <BookOpen className="w-4 h-4 text-amber-200" />
              <span>Kukopesha (Deni)</span>
            </button>

            {/* Split */}
            <button
              disabled={cart.length === 0}
              onClick={() => handleOpenCheckout('SPLIT')}
              className="py-2.5 px-3 rounded-xl bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-bold text-xs flex items-center justify-center gap-2 hover:bg-slate-300 dark:hover:bg-slate-700 transition-colors disabled:opacity-50"
            >
              <Split className="w-4 h-4 text-slate-600 dark:text-slate-300" />
              <span>Split Payment</span>
            </button>
          </div>
        </div>
      </div>

      {/* Checkout Processing Modal */}
      {isCheckoutModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="dc-checkout-modal bg-white dark:bg-slate-900 rounded-lg max-w-md w-full p-4 sm:p-6 shadow-2xl border border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                {paymentMethod === 'CASH' && <Banknote className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />}
                {paymentMethod === 'MPESA' && <Smartphone className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />}
                {paymentMethod === 'CREDIT' && <BookOpen className="w-5 h-5 text-amber-600 dark:text-amber-400" />}
                {paymentMethod === 'SPLIT' && <Split className="w-5 h-5 text-blue-600 dark:text-blue-400" />}
                <h3 className="font-bold text-slate-900 dark:text-white text-base">
                  {paymentMethod === 'CASH' && 'Cash Payment Checkout'}
                  {paymentMethod === 'MPESA' && 'Lipa na M-Pesa (STK Push)'}
                  {paymentMethod === 'CREDIT' && 'Kukopesha (Credit Sale)'}
                  {paymentMethod === 'SPLIT' && 'Split Payment (Cash + M-Pesa)'}
                </h3>
              </div>
              <button
                onClick={() => setIsCheckoutModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="py-4 space-y-4">
              <div className="bg-slate-50 dark:bg-slate-800 p-3.5 rounded-xl text-center border border-slate-200 dark:border-slate-700">
                <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Total Bill:</span>
                <div className="text-2xl font-extrabold text-slate-900 dark:text-white">
                  {settings.currency} {cartTotal.toLocaleString()}
                </div>
              </div>

              {checkoutError && (
                <div className="p-3 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 rounded-xl text-xs text-rose-800 dark:text-rose-300 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                  <span>{checkoutError}</span>
                </div>
              )}

              {stkPushStatus && (
                <div className="p-3 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-900 rounded-xl text-xs text-emerald-800 dark:text-emerald-300 flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5 animate-pulse" />
                  <span>{stkPushStatus}</span>
                </div>
              )}

              {/* CASH MODE */}
              {paymentMethod === 'CASH' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Cash Tendered (Pesa Aliyotoa):
                  </label>
                  <input
                    type="number"
                    value={cashTendered || ''}
                    onChange={(e) => setCashTendered(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-lg font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                  />
                  {cashTendered > cartTotal && (
                    <div className="mt-2 p-2.5 bg-emerald-50 dark:bg-emerald-950/60 rounded-lg flex items-center justify-between text-xs text-emerald-800 dark:text-emerald-300 font-bold">
                      <span>Change to Return:</span>
                      <span className="text-sm">
                        {settings.currency} {(cashTendered - cartTotal).toLocaleString()}
                      </span>
                    </div>
                  )}
                </div>
              )}

              {/* M-PESA MODE */}
              {paymentMethod === 'MPESA' && (
                <div>
                  {isOnline ? (
                    <>
                      <div className="grid grid-cols-2 gap-2 mb-3">
                        {(['STK', 'C2B'] as const).map((m) => (
                          <button
                            key={m}
                            type="button"
                            onClick={() => setMpesaMode(m)}
                            className={`py-2 rounded-xl text-xs font-bold border ${mpesaMode === m ? 'bg-emerald-600 text-white border-emerald-600' : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'}`}
                          >
                            {m === 'STK' ? 'Send prompt (STK)' : 'Customer paid to Till'}
                          </button>
                        ))}
                      </div>
                      {mpesaMode === 'STK' ? (
                        <>
                          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                            Customer Safaricom Number (STK Push):
                          </label>
                          <input
                            type="text"
                            placeholder="e.g. 0722123456 or 2547..."
                            value={mpesaPhone}
                            onChange={(e) => setMpesaPhone(e.target.value)}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-semibold text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                          />
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                            Customer gets a PIN prompt on their phone. The sale completes when they pay.
                          </p>
                        </>
                      ) : (
                        <div className="space-y-2">
                          {selectedC2b ? (
                            <div className="p-3 rounded-xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/30 text-xs">
                              <div className="flex justify-between font-bold text-slate-900 dark:text-white">
                                <span className="font-mono">{selectedC2b.receiptNo}</span>
                                <span>{settings.currency} {selectedC2b.amount.toLocaleString()}</span>
                              </div>
                              <div className="text-slate-500 dark:text-slate-400 mt-0.5">{selectedC2b.customerName || 'Customer'}</div>
                            </div>
                          ) : null}
                          <button
                            type="button"
                            onClick={() => setIsC2bPickerOpen(true)}
                            className="w-full py-2.5 rounded-xl border-2 border-dashed border-emerald-400 text-emerald-700 dark:text-emerald-400 text-xs font-bold"
                          >
                            {selectedC2b ? 'Choose a different payment' : 'Choose customer payment'}
                          </button>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="space-y-2">
                      <div className="p-2.5 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-xl text-xs text-amber-800 dark:text-amber-300">
                        <strong>Offline M-Pesa:</strong> Customer should pay Till <strong>{settings.tillNumber}</strong> directly and provide their Safaricom SMS transaction code.
                      </div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        M-Pesa SMS Confirmation Code:
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. TLD892KL92"
                        value={offlineMpesaCode}
                        onChange={(e) => setOfflineMpesaCode(e.target.value.toUpperCase())}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-mono font-bold uppercase text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                  )}
                </div>
              )}

              {/* CREDIT (KUKOPESHA) MODE */}
              {paymentMethod === 'CREDIT' && (
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Debtor Account (Mteja wa Deni):
                    </label>
                    <select
                      value={selectedCustomerId}
                      onChange={(e) => setSelectedCustomerId(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-semibold text-slate-900 dark:text-white focus:ring-2 focus:ring-amber-500"
                    >
                      <option value="">Select registered customer...</option>
                      {customers.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name} — Current Debt: KSh {c.currentDebt.toLocaleString()} / Limit: KSh {c.creditLimit.toLocaleString()}
                        </option>
                      ))}
                    </select>
                  </div>
                  {selectedCustomer && (
                    <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 p-3 rounded-xl text-xs space-y-1">
                      <div className="flex justify-between">
                        <span className="text-slate-600 dark:text-slate-400">Debtor Name:</span>
                        <span className="font-bold text-slate-900 dark:text-white">{selectedCustomer.name}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-600 dark:text-slate-400">Credit Limit:</span>
                        <span className="dark:text-slate-200">{settings.currency} {selectedCustomer.creditLimit.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between text-amber-900 dark:text-amber-300 font-bold">
                        <span>New Balance After Sale:</span>
                        <span>{settings.currency} {(selectedCustomer.currentDebt + cartTotal).toLocaleString()}</span>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* SPLIT PAYMENT */}
              {paymentMethod === 'SPLIT' && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Cash Amount:
                    </label>
                    <input
                      type="number"
                      value={splitCash || ''}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setSplitCash(val);
                        setSplitMpesa(Math.max(0, cartTotal - val));
                      }}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-bold text-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      M-Pesa Amount:
                    </label>
                    <input
                      type="number"
                      value={splitMpesa || ''}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setSplitMpesa(val);
                        setSplitCash(Math.max(0, cartTotal - val));
                      }}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-bold text-slate-900 dark:text-white"
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-2">
              <button
                onClick={() => setIsCheckoutModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                Cancel
              </button>
              <button
                disabled={isProcessing}
                onClick={handleFinalizeSale}
                className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md transition-all flex items-center gap-2 disabled:opacity-50"
              >
                {isProcessing ? (
                  <span>Processing Sale...</span>
                ) : (
                  <>
                    <span>Confirm & Print Receipt</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
      {recognitionNotice && <div className="fixed top-20 right-4 z-[65] max-w-sm rounded-xl bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-800 shadow-xl p-3 text-xs">{recognitionBusy?'Recognizing…':recognitionNotice}</div>}
      {recognitionCandidate && <div className="fixed inset-0 z-[70] bg-slate-950/60 flex items-center justify-center p-4"><div className="w-full max-w-sm rounded-2xl bg-white dark:bg-slate-900 p-5 space-y-3"><div className="text-xs font-black text-emerald-700">AI PRODUCT MATCH — CONFIRM</div><h3 className="text-lg font-black text-slate-900 dark:text-white">{recognitionCandidate.name}</h3><p className="text-sm text-slate-500">{[recognitionCandidate.brand,recognitionCandidate.variant,recognitionCandidate.size,recognitionCandidate.category].filter(Boolean).join(' · ')}</p><p className="text-xs text-slate-500">{Math.round((recognitionCandidate.confidence||0)*100)}% confidence. Confirm only if the package matches.</p><div className="flex gap-2"><button onClick={()=>setRecognitionCandidate(null)} className="flex-1 rounded-xl border p-3 text-sm font-bold">Cancel</button><button onClick={confirmRecognizedSaleItem} className="flex-1 rounded-xl bg-emerald-700 text-white p-3 text-sm font-bold flex items-center justify-center gap-2"><Check size={16}/> Confirm & add</button></div></div></div>}
      <C2bPaymentPicker
        open={isC2bPickerOpen}
        amountDue={cartTotal}
        currency={settings.currency}
        onClose={() => setIsC2bPickerOpen(false)}
        onPick={(tx) => { setSelectedC2b(tx); setIsC2bPickerOpen(false); }}
      />
    </div>
  );
};