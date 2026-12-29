import React, { useEffect, useState } from 'react';
import { Camera, CreditCard, Landmark, Smartphone, Trash2, Upload, ShieldCheck, AlertCircle, CheckCircle2 } from 'lucide-react';
import { increment3Api } from '../lib/api';
import { DeviceAccessPanel, GuidedOnboarding } from './DeviceAndGuidePanel';

type Connection = { id: string; channel: string; provider: string; displayName: string; status: string };
type Candidate = { name: string; brand: string; size: string; category: string; barcode: string; confidence: number };

export const Increment3HubView: React.FC = () => {
  const [tab, setTab] = useState<'payments' | 'recognition'>('payments');
  const [connections, setConnections] = useState<Connection[]>([]);
  const [channel, setChannel] = useState<'POCHI' | 'BANK'>('POCHI');
  const [provider, setProvider] = useState('Safaricom Pochi la Biashara');
  const [displayName, setDisplayName] = useState('');
  const [destination, setDestination] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [recognizing, setRecognizing] = useState(false);
  const [voiceDraft, setVoiceDraft] = useState('');
  const [listening, setListening] = useState(false);

  const load = async () => { try { setConnections(await increment3Api.paymentConnections()); } catch (e: any) { setMessage(e.message); } };
  useEffect(() => { void load(); }, []);

  const saveConnection = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true); setMessage('');
    try {
      const result = await increment3Api.addPaymentConnection({ channel, provider, displayName, destination });
      setMessage(result.note || 'Payment destination saved.'); setDisplayName(''); setDestination(''); await load();
    } catch (e: any) { setMessage(e.message); } finally { setLoading(false); }
  };

  const startVoiceEntry = () => {
    const w = window as any;
    const Speech = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Speech) { setMessage('Voice input is not supported by this browser. You can type the product description instead.'); return; }
    const recognition = new Speech(); recognition.lang = 'en-KE'; recognition.interimResults = false; recognition.maxAlternatives = 1;
    recognition.onstart = () => setListening(true); recognition.onend = () => setListening(false);
    recognition.onerror = () => { setListening(false); setMessage('Voice capture could not start. Check microphone permission or type the description.'); };
    recognition.onresult = (event: any) => setVoiceDraft(event.results?.[0]?.[0]?.transcript || '');
    recognition.start();
  };

  const recognize = async () => {
    if (!file) return;
    setRecognizing(true); setCandidates([]); setMessage('');
    try {
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader(); reader.onload = () => resolve(String(reader.result).split(',')[1] || ''); reader.onerror = reject; reader.readAsDataURL(file);
      });
      const result = await increment3Api.recognizeProducts(base64, file.type);
      setCandidates(result.items); setMessage(result.notice);
    } catch (e: any) { setMessage(e.message); } finally { setRecognizing(false); }
  };

  return <div className="flex-1 min-w-0 overflow-y-auto bg-slate-50 dark:bg-slate-950 p-4 sm:p-6 space-y-5">
    <header className="rounded-2xl bg-emerald-900 text-white p-5 sm:p-6">
      <div className="flex items-center gap-2 text-emerald-200 text-xs font-bold uppercase"><ShieldCheck size={16}/> Increment 3</div>
      <h1 className="text-2xl font-black mt-2">Payment Connections & Product Recognition</h1>
      <p className="text-sm text-emerald-100 mt-1 max-w-2xl">Connect business payment destinations and use AI to identify products from photos. All record changes remain under your control.</p>
    </header>
    <div className="flex gap-2">
      <button onClick={() => setTab('payments')} className={`px-4 py-2 rounded-xl text-sm font-bold ${tab === 'payments' ? 'bg-emerald-700 text-white' : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300'}`}><CreditCard className="inline mr-2" size={16}/>Payment connections</button>
      <button onClick={() => setTab('recognition')} className={`px-4 py-2 rounded-xl text-sm font-bold ${tab === 'recognition' ? 'bg-emerald-700 text-white' : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300'}`}><Camera className="inline mr-2" size={16}/>Product recognition</button>
    </div>
    {message && <div className="rounded-xl border border-amber-200 bg-amber-50 text-amber-900 dark:bg-amber-950/40 dark:text-amber-100 dark:border-amber-900 p-3 text-sm flex gap-2"><AlertCircle size={18} className="shrink-0"/><span>{message}</span></div>}
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 p-4"><div><h2 className="font-bold text-slate-900 dark:text-white">Learn Duka Chapchap</h2><p className="text-xs text-slate-500">Take the guided, game-style tour to learn setup and key features.</p></div><GuidedOnboarding/></div>
    {tab === 'payments' ? <div className="grid lg:grid-cols-2 gap-5">
      <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
        <h2 className="font-bold text-slate-900 dark:text-white">Add a payment destination</h2>
        <p className="text-xs text-slate-500">M-Pesa Till/Paybill and STK Push remain in the existing Daraja setup. Add Pochi or bank destination details here.</p>
        <form onSubmit={saveConnection} className="space-y-3">
          <label className="block text-xs font-semibold">Payment channel<select value={channel} onChange={e => { const v = e.target.value as 'POCHI'|'BANK'; setChannel(v); setProvider(v === 'POCHI' ? 'Safaricom Pochi la Biashara' : 'Bank / Pesalink'); }} className="mt-1 w-full rounded-xl border p-3 bg-white dark:bg-slate-800 dark:border-slate-700"><option value="POCHI">Pochi la Biashara</option><option value="BANK">Bank / Pesalink</option></select></label>
          <label className="block text-xs font-semibold">Provider<input required value={provider} onChange={e => setProvider(e.target.value)} className="mt-1 w-full rounded-xl border p-3 bg-white dark:bg-slate-800 dark:border-slate-700"/></label>
          <label className="block text-xs font-semibold">Account label<input required value={displayName} onChange={e => setDisplayName(e.target.value)} placeholder="e.g. Main business account" className="mt-1 w-full rounded-xl border p-3 bg-white dark:bg-slate-800 dark:border-slate-700"/></label>
          <label className="block text-xs font-semibold">Destination details<input required value={destination} onChange={e => setDestination(e.target.value)} placeholder={channel === 'POCHI' ? 'Business phone number' : 'Bank account / Pesalink receiving details'} className="mt-1 w-full rounded-xl border p-3 bg-white dark:bg-slate-800 dark:border-slate-700"/></label>
          <button disabled={loading} className="w-full rounded-xl bg-emerald-700 text-white p-3 font-bold disabled:opacity-50">{loading ? 'Saving…' : 'Save destination securely'}</button>
        </form>
        <p className="text-[11px] text-slate-500">Details are encrypted at rest and scoped to this business. Saving an account does not activate an external API.</p>
      </section>
      <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-3">
        <h2 className="font-bold text-slate-900 dark:text-white">Connected destinations</h2>
        {connections.length === 0 && <p className="text-sm text-slate-500">No Pochi or bank destinations added yet.</p>}
        {connections.map(c => <div key={c.id} className="border border-slate-200 dark:border-slate-700 rounded-xl p-3 flex items-center gap-3"><div className="rounded-lg bg-emerald-50 dark:bg-emerald-950 p-2 text-emerald-700">{c.channel === 'BANK' ? <Landmark size={20}/> : <Smartphone size={20}/>}</div><div className="min-w-0 flex-1"><div className="font-bold text-sm text-slate-900 dark:text-white">{c.displayName}</div><div className="text-xs text-slate-500">{c.provider} · {c.status.replaceAll('_',' ')}</div></div><button aria-label="Remove destination" onClick={async () => { if (confirm('Remove this payment destination?')) { await increment3Api.removePaymentConnection(c.id); await load(); } }} className="p-2 text-rose-600"><Trash2 size={17}/></button></div>)}
        <div className="rounded-xl bg-slate-50 dark:bg-slate-800 p-3 text-xs text-slate-600 dark:text-slate-300">Automated Pochi and bank collection requires the relevant provider's approved API access and credentials. Until then, these destinations support manual transaction reconciliation. Customer funds are not routed through Duka Chapchap.</div>
      </section>
    </div> : <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
      <div><h2 className="font-bold text-slate-900 dark:text-white">Identify products from a photo</h2><p className="text-xs text-slate-500 mt-1">Take or upload a clear product photo. AI suggests a name, brand, size and category for you to verify.</p></div>
      <label className="block border-2 border-dashed border-emerald-300 dark:border-emerald-800 rounded-2xl p-6 text-center cursor-pointer"><Upload className="mx-auto text-emerald-700" size={28}/><span className="block text-sm font-bold mt-2">Choose or take a product photo</span><span className="block text-xs text-slate-500 mt-1">JPEG, PNG or WebP · max 5 MB</span><input type="file" accept="image/jpeg,image/png,image/webp" capture="environment" className="hidden" onChange={e => setFile(e.target.files?.[0] || null)}/></label>
      {file && <p className="text-xs text-slate-600 dark:text-slate-300">Selected: {file.name}</p>}
      <button onClick={recognize} disabled={!file || recognizing} className="rounded-xl bg-emerald-700 text-white px-5 py-3 font-bold disabled:opacity-50">{recognizing ? 'Recognizing…' : 'Recognize products'}</button>
      <div className="border-t border-slate-200 dark:border-slate-700 pt-4 space-y-2"><h3 className="font-bold text-sm text-slate-900 dark:text-white">Voice-assisted product description</h3><p className="text-xs text-slate-500">Speak a product name or description. Duka will prepare a draft for you to review; it will not save anything automatically.</p><button type="button" onClick={startVoiceEntry} className="rounded-xl border border-emerald-600 text-emerald-700 dark:text-emerald-300 px-4 py-2 text-sm font-bold">{listening ? 'Listening…' : 'Start voice entry'}</button><textarea value={voiceDraft} onChange={e => setVoiceDraft(e.target.value)} placeholder="Spoken product description appears here; you can edit it…" className="w-full min-h-20 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-3 text-sm"/><p className="text-[11px] text-slate-500">Review and copy this description into the normal product form when ready.</p></div>
      {candidates.length > 0 && <div className="space-y-2"><h3 className="font-bold text-sm">Suggested matches — review before adding</h3>{candidates.map((c,i)=><div key={i} className="rounded-xl border border-slate-200 dark:border-slate-700 p-3"><div className="flex justify-between gap-3"><strong className="text-sm">{c.name}</strong><span className="text-xs text-emerald-700">{Math.round(c.confidence*100)}% confidence</span></div><p className="text-xs text-slate-500">{[c.brand,c.size,c.category,c.barcode].filter(Boolean).join(' · ')}</p></div>)}<p className="text-xs text-amber-700 dark:text-amber-300 flex gap-2"><CheckCircle2 size={15}/> Suggestions only. Nothing is saved and stock is not changed automatically.</p></div>}
    </section>}
    <DeviceAccessPanel/>
  </div>;
};
