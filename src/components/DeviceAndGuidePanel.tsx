import React, { useState } from 'react';
import { Camera, Mic, Users, MessageSquare, Printer, Bluetooth, Usb, ChevronLeft, ChevronRight, CheckCircle2, Sparkles, Package, ShoppingCart, BarChart3, Settings } from 'lucide-react';

export const DeviceAccessPanel: React.FC = () => {
  const [status, setStatus] = useState<Record<string,string>>({});
  const set = (k:string,v:string) => setStatus(s=>({...s,[k]:v}));
  const requestMedia = async (kind:'camera'|'microphone') => {
    try { const stream = await navigator.mediaDevices.getUserMedia(kind==='camera'?{video:true}:{audio:true}); stream.getTracks().forEach(t=>t.stop()); set(kind,'Permission granted for this session.'); }
    catch { set(kind,'Permission denied or unavailable. You can allow it in your browser/site settings.'); }
  };
  const connectBluetooth = async () => {
    const nav:any=navigator;
    if(!nav.bluetooth){set('bluetooth','Bluetooth device pairing is not supported in this browser/device.');return;}
    try { const device=await nav.bluetooth.requestDevice({acceptAllDevices:true,optionalServices:[]}); set('bluetooth',`Selected: ${device.name||'Bluetooth device'}. A compatible driver/protocol is still required.`); }
    catch { set('bluetooth','Pairing cancelled or unavailable.'); }
  };
  const connectUsb = async () => {
    const nav:any=navigator;
    if(!nav.usb){set('usb','USB device access is not supported here.');return;}
    try { const device=await nav.usb.requestDevice({filters:[]}); set('usb',`Selected: ${device.productName||'USB device'}. A compatible driver/protocol is still required.`); }
    catch { set('usb','USB selection cancelled or unavailable.'); }
  };
  const chooseContact = async () => {
    const nav:any=navigator;
    if(!nav.contacts?.select){set('contacts','Contact Picker is not supported. Use your device share/contact chooser instead.');return;}
    try { const people=await nav.contacts.select(['name','tel'],{multiple:false}); set('contacts',people?.[0]?.name?.[0]||'Contact selected.'); }
    catch { set('contacts','Contact selection cancelled.'); }
  };
  const share = async () => { try { if(navigator.share) await navigator.share({title:'Duka Chapchap',text:'Manage your business with Duka Chapchap'}); set('messages','System share sheet opened. Duka does not read private SMS.'); } catch { set('messages','Sharing cancelled or unavailable.'); } };
  const cards = [
    {key:'camera',label:'Camera / visual recognition',icon:<Camera size={18}/>,action:()=>requestMedia('camera')},
    {key:'microphone',label:'Microphone / voice stock taking',icon:<Mic size={18}/>,action:()=>requestMedia('microphone')},
    {key:'contacts',label:'Contacts picker',icon:<Users size={18}/>,action:chooseContact},
    {key:'messages',label:'Messages / share',icon:<MessageSquare size={18}/>,action:share},
    {key:'bluetooth',label:'Bluetooth scanner / printer',icon:<Bluetooth size={18}/>,action:connectBluetooth},
    {key:'usb',label:'USB scanner / printer',icon:<Usb size={18}/>,action:connectUsb}
  ];
  return <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4">
    <div><h2 className="font-black text-slate-900 dark:text-white">Device & permission centre</h2><p className="text-xs text-slate-500 mt-1">Duka asks for access only when a feature needs it. Permissions are controlled by your device/browser.</p></div>
    <div className="grid sm:grid-cols-2 gap-3">{cards.map(card=><div key={card.key} className="rounded-xl border border-slate-200 dark:border-slate-700 p-3 flex gap-3 items-start"><div className="text-emerald-700 dark:text-emerald-300">{card.icon}</div><div className="min-w-0 flex-1"><div className="text-sm font-bold text-slate-900 dark:text-white">{card.label}</div><button onClick={card.action} className="mt-2 text-xs font-bold text-emerald-700 dark:text-emerald-300 underline">Enable / connect</button>{status[card.key]&&<p className="mt-1 text-[11px] text-slate-500">{status[card.key]}</p>}</div></div>)}</div>
    <div className="rounded-xl bg-amber-50 dark:bg-amber-950/30 p-3 text-xs text-amber-900 dark:text-amber-200">Important: web apps cannot silently obtain contacts or read SMS/messages. Contact selection and sharing are user-initiated. Bluetooth/USB pairing alone does not guarantee every printer/scanner is compatible; keyboard-emulating barcode scanners work as keyboard input, and receipt printers can use the browser print dialog or a supported vendor bridge.</div>
    <button onClick={()=>window.print()} className="rounded-xl bg-emerald-700 text-white px-4 py-2 text-xs font-bold flex items-center gap-2"><Printer size={15}/> Test receipt / print dialog</button>
  </section>;
};

const steps=[
 {title:'Welcome to your business cockpit',body:'Your dashboard gives you a quick view of sales, stock, expenses and business performance.',icon:<Sparkles size={30}/>},
 {title:'Set up your business',body:'Confirm your business type, branch details, currency, staff roles and payment destinations.',icon:<Settings size={30}/>},
 {title:'Build your product catalogue',body:'Add products manually, use the camera to recognise packaging, or use a barcode scanner as an optional shortcut.',icon:<Package size={30}/>},
 {title:'Take stock with voice or camera',body:'Use the green microphone to dictate a stock note. Photograph product fronts to get AI suggestions, then confirm quantities and carton conversions.',icon:<Mic size={30}/>},
 {title:'Sell at the POS',body:'Find products or identify them with the camera, add quantities, choose a payment method and confirm the sale.',icon:<ShoppingCart size={30}/>},
 {title:'Understand your business',body:'Review expenses, reports, low-stock alerts and trends. AI suggestions never change your records without confirmation.',icon:<BarChart3 size={30}/>}
];
export const GuidedOnboarding: React.FC = () => {
 const [open,setOpen]=useState(false); const [step,setStep]=useState(0);
 return <><button onClick={()=>{setStep(0);setOpen(true);}} className="rounded-xl bg-emerald-700 text-white px-4 py-3 text-sm font-bold flex items-center gap-2"><Sparkles size={17}/> Start interactive app tour</button>
 {open&&<div className="fixed inset-0 z-[80] bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4"><div className="w-full max-w-lg overflow-hidden rounded-3xl bg-white dark:bg-slate-900 shadow-2xl border border-emerald-300 dark:border-emerald-800"><div className="h-2 bg-emerald-100 dark:bg-emerald-950"><div className="h-full bg-emerald-600 transition-all duration-500" style={{width:`${((step+1)/steps.length)*100}%`}}/></div><div className="p-6 sm:p-8 text-center"><div className="mx-auto mb-4 h-16 w-16 rounded-2xl bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 flex items-center justify-center animate-bounce">{steps[step].icon}</div><div className="text-[11px] uppercase tracking-widest font-black text-emerald-700">Duka Chapchap • Level {step+1} of {steps.length}</div><h2 className="mt-3 text-2xl font-black text-slate-900 dark:text-white">{steps[step].title}</h2><p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">{steps[step].body}</p><div className="mt-6 flex justify-center gap-1.5">{steps.map((_,i)=><span key={i} className={`h-2 rounded-full transition-all ${i===step?'w-7 bg-emerald-600':'w-2 bg-slate-200 dark:bg-slate-700'}`}/>)}</div><div className="mt-7 flex items-center justify-between gap-3"><button onClick={()=>setOpen(false)} className="text-xs font-bold text-slate-500">Exit tour</button><div className="flex gap-2"><button disabled={step===0} onClick={()=>setStep(s=>s-1)} className="rounded-xl border p-3 disabled:opacity-30"><ChevronLeft size={18}/></button><button onClick={()=>step===steps.length-1?setOpen(false):setStep(s=>s+1)} className="rounded-xl bg-emerald-700 text-white px-5 py-3 text-sm font-bold flex items-center gap-2">{step===steps.length-1?'Finish tour':'Continue'}{step===steps.length-1?<CheckCircle2 size={17}/>:<ChevronRight size={17}/>}</button></div></div></div></div></div>}</>;
};
