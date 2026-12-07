import React, { useEffect, useState } from 'react';
import { Lock, Eye, EyeOff, CheckCircle2, ShieldCheck, Copy, Loader2, Radio, Smartphone } from 'lucide-react';
import { mpesaApi, ShopMpesaConfig } from '../lib/api';
import { useBusiness } from '../context/BusinessContext';
import { Button } from './ui/Button';

const input = 'dc-mpesa-input';
const label = 'dc-mpesa-label';

const SecretField: React.FC<{ name: string; stored: boolean; value: string; onChange: (v: string) => void }> = ({ name, stored, value, onChange }) => {
  const [show, setShow] = useState(false);
  return (
    <div>
      <label className={`${label} flex items-center gap-1.5`}>
        <Lock className="w-3.5 h-3.5" /> {name}
        {stored && <span className="ml-1 px-1.5 py-0.5 rounded bg-shop-soft text-shop-primary text-[10px] flex items-center gap-1"><CheckCircle2 className="w-3 h-3" />stored</span>}
      </label>
      <div className="relative">
        <input
          type={show ? 'text' : 'password'}
          autoComplete="off"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={stored ? '•••••••••••• (leave blank to keep)' : `Enter ${name.toLowerCase()}`}
          className={`${input} pr-10`}
        />
        <Button variant="shop" type="button" onClick={() => setShow(!show)} className="absolute right-1 top-1/2 -translate-y-1/2 dc-header-icon-button" title={show ? `Hide ${name}` : `Show ${name}`} aria-label={show ? `Hide ${name}` : `Show ${name}`}>
          {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </Button>
      </div>
    </div>
  );
};

const UrlRow: React.FC<{ title: string; url: string }> = ({ title, url }) => (
  <div>
    <label className={label}>{title}</label>
    <div className="dc-mpesa-url">
      <code className="text-xs text-shop-muted truncate flex-1">{url}</code>
      <Button variant="shop" onClick={() => navigator.clipboard?.writeText(url)} className="dc-header-icon-button" title={`Copy ${title}`} aria-label={`Copy ${title}`}><Copy className="w-4 h-4" /></Button>
    </div>
  </div>
);

export const MpesaSetupView: React.FC = () => {
  const { addNotification } = useBusiness();
  const [cfg, setCfg] = useState<ShopMpesaConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [form, setForm] = useState({
    environment: 'sandbox', shortcodeType: 'till', shortcode: '', tillNumber: '',
    consumerKey: '', consumerSecret: '', passkey: '',
  });

  const load = async () => {
    try {
      const c = await mpesaApi.getConfig();
      setCfg(c);
      if (c) setForm((f) => ({ ...f, environment: c.environment, shortcodeType: c.shortcodeType, shortcode: c.shortcode, tillNumber: c.tillNumber || '' }));
    } catch (e: any) {
      addNotification('error', e.message);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { load(); }, []);

  const run = async (key: string, fn: () => Promise<any>, ok: string) => {
    setBusy(key);
    try {
      await fn();
      addNotification('success', ok);
    } catch (e: any) {
      addNotification('error', e.message);
    } finally {
      setBusy(null);
    }
  };

  const save = () => run('save', async () => {
    const c = await mpesaApi.saveConfig(form);
    setCfg(c);
    setForm((f) => ({ ...f, consumerKey: '', consumerSecret: '', passkey: '' }));
  }, 'M-Pesa settings saved');

  if (loading) return <div className="p-8 flex justify-center"><Loader2 className="w-6 h-6 animate-spin text-emerald-600" /></div>;

  const isTill = form.shortcodeType === 'till';

  return (
    <div className="dc-mpesa-setup">
      <div>
        <h1 className="text-shop-foreground">M-Pesa Setup</h1>
        <p className="dc-mpesa-note">Connect your own Till or Paybill. Customer money goes straight to your account.</p>
      </div>

      <div className="dc-mpesa-section space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <div>
            <label className={label}>Environment</label>
            <select className={input} value={form.environment} onChange={(e) => setForm({ ...form, environment: e.target.value })}>
              <option value="sandbox">Sandbox (testing)</option>
              <option value="production">Production (live)</option>
            </select>
          </div>
          <div>
            <label className={label}>Type</label>
            <select className={input} value={form.shortcodeType} onChange={(e) => setForm({ ...form, shortcodeType: e.target.value })}>
              <option value="till">Till Number (Buy Goods)</option>
              <option value="paybill">Paybill</option>
            </select>
          </div>
          <div>
            <label className={label}>{isTill ? 'Store Number (API Shortcode)' : 'Paybill Number (Shortcode)'}</label>
            <input className={input} inputMode="numeric" value={form.shortcode} onChange={(e) => setForm({ ...form, shortcode: e.target.value.replace(/\D/g, '') })} placeholder={isTill ? 'e.g. 127164' : 'e.g. 400200'} />
          </div>
          {isTill && (
            <div>
              <label className={label}>Store Till Number</label>
              <input className={input} inputMode="numeric" value={form.tillNumber} onChange={(e) => setForm({ ...form, tillNumber: e.target.value.replace(/\D/g, '') })} placeholder="e.g. 131571" />
            </div>
          )}
        </div>
        <p className="dc-mpesa-note">
          {isTill ? 'Till needs both the store number (from Daraja) and the till number customers pay to.' : 'Paybill only needs the paybill number.'}
          {' '}Sandbox test paybill: 174379.
        </p>

        {cfg && (
          <div className="flex items-center gap-2 text-xs">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span className="text-shop-muted">Your shop number: <strong className="font-mono">{cfg.shopNumber}</strong></span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <SecretField name="Consumer Key" stored={!!cfg?.hasConsumerKey} value={form.consumerKey} onChange={(v) => setForm({ ...form, consumerKey: v })} />
          <SecretField name="Consumer Secret" stored={!!cfg?.hasConsumerSecret} value={form.consumerSecret} onChange={(v) => setForm({ ...form, consumerSecret: v })} />
        </div>
        <SecretField name="Passkey" stored={!!cfg?.hasPasskey} value={form.passkey} onChange={(v) => setForm({ ...form, passkey: v })} />

        <div className="flex flex-wrap gap-2 pt-2">
          <Button variant="shop" onClick={save} disabled={!!busy} className="h-10 px-4 bg-shop-primary text-shop-on-primary">
            {busy === 'save' && <Loader2 className="w-4 h-4 animate-spin" />} Save settings
          </Button>
          {cfg && (
            <Button variant="shop" onClick={() => run('test', mpesaApi.testConfig, 'Safaricom accepted your credentials')} disabled={!!busy} className="h-10 px-4 border border-shop-border text-shop-foreground bg-shop-surface">
              {busy === 'test' && <Loader2 className="w-4 h-4 animate-spin" />} Test connection
            </Button>
          )}
        </div>
      </div>

      {cfg && (
        <div className="dc-mpesa-section space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
            <div>
              <h2 className="font-extrabold text-shop-foreground flex items-center gap-2"><Radio className="w-4 h-4" /> Payment notification links</h2>
              <p className="dc-mpesa-note">Managed for you — Safaricom sends payment alerts here.</p>
            </div>
            {cfg.c2bRegisteredAt ? (
              <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400 flex items-center gap-1"><CheckCircle2 className="w-4 h-4" /> Till/Paybill payments registered {new Date(cfg.c2bRegisteredAt).toLocaleDateString()}</span>
            ) : (
              <span className="text-xs font-bold text-amber-700 dark:text-amber-400">Not registered yet</span>
            )}
          </div>
          <UrlRow title="STK callback URL" url={cfg.callbackUrls.stk} />
          <UrlRow title="C2B confirmation URL" url={cfg.callbackUrls.c2bConfirmation} />
          <UrlRow title="C2B validation URL" url={cfg.callbackUrls.c2bValidation} />
          <Button variant="shop" onClick={() => run('c2b', async () => { await mpesaApi.registerC2b(); await load(); }, 'Confirmation URL registered with Safaricom')} disabled={!!busy} className="h-10 px-4 bg-shop-primary text-shop-on-primary">
            {busy === 'c2b' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Smartphone className="w-4 h-4" />}
            {cfg.c2bRegisteredAt ? 'Register again' : 'Register C2B URLs'}
          </Button>
          <p className="dc-mpesa-note">
            Register once so payments customers make directly to your {cfg.shortcodeType === 'till' ? 'till' : 'paybill'} appear at the till for the cashier to pick. In production, Safaricom allows registering only once per shortcode — contact Safaricom to change it later.
          </p>
        </div>
      )}
    </div>
  );
};
