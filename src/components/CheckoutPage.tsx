import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearch } from '@tanstack/react-router';
import { ArrowRight, Check, Smartphone, CreditCard, LogOut } from 'lucide-react';
import { Button } from './ui/Button';
import { PLAN_PRICES, isBillablePlan } from '../shared/plans';
import { onboardingApi, rememberCheckout, currentCheckout, type Checkout, type PaymentInfo } from '../lib/onboarding';
import { apiClient, billingApi, pollUntil } from '../lib/api';
import { verifySession } from '../lib/session';
const names: Record<string, string> = { STARTER: 'Kiosk Starter Pack', PRO: 'Biashara Pro', MULTI_BRANCH: 'Multi Branch Enterprise' };

export function CheckoutPage({ renewal = false }: { renewal?: boolean }) {
  const navigate = useNavigate();
  const search = useSearch({ strict: false }) as { plan?: string };
  const [plan, setPlan] = useState(isBillablePlan(search.plan) ? search.plan : 'PRO');
  const [info, setInfo] = useState<PaymentInfo | null>(null);
  const [mode, setMode] = useState<'STK' | 'C2B'>('STK');
  const [checkout, setCheckout] = useState<Checkout | null>(currentCheckout());
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [paid, setPaid] = useState(false);
  const [owner, setOwner] = useState(true);
  useEffect(() => { (renewal ? billingApi.info() : onboardingApi.info()).then(setInfo).catch(() => setError('Payment details are unavailable. Please try again later.')); if (renewal) verifySession().then(s => setOwner(s?.user.role === 'OWNER')); }, [renewal]);
  useEffect(() => {
    if (!checkout || paid || renewal) return;
    const timer = window.setInterval(() => { onboardingApi.status(checkout).then(s => { if (['SUCCESS', 'RESERVED'].includes(s.status)) { setPaid(true); setMessage('Your payment is confirmed.'); } else if (s.status === 'FAILED') { setError(s.resultDesc || 'Payment was not completed.'); setBusy(false); } }).catch(() => {}); }, 3000);
    return () => window.clearInterval(timer);
  }, [checkout, paid, renewal]);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(''); setMessage('');
    const form = Object.fromEntries(new FormData(event.currentTarget)) as Record<string, string>;
    try {
      if (renewal) {
        if (mode === 'STK') { const push = await billingApi.stk(plan, 1, form.phone); setMessage('Enter your M-Pesa PIN on your phone. Waiting for confirmation…'); const payment = await pollUntil(() => billingApi.status(push.id)); if (payment.status !== 'APPLIED') throw new Error(payment.resultDesc || 'Payment is still pending. Check again before retrying.'); }
        else await billingApi.claimC2b(form.receiptNo, plan);
        await navigate({ to: '/dashboard' }); return;
      }
      let intent = checkout;
      if (!intent) { intent = await onboardingApi.create(form.email, form.phone, plan); rememberCheckout(intent); setCheckout(intent); }
      if (mode === 'STK') { await onboardingApi.stk(intent); setMessage('Enter your M-Pesa PIN on your phone. Waiting for confirmation…'); }
      else { await onboardingApi.c2b(intent, form.receiptNo); setPaid(true); setMessage('Your payment is confirmed.'); }
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not complete payment.'); }
    finally { setBusy(false); }
  }
  return <div className="dc-public"><header className="dc-public-header"><Link to="/" className="dc-brand"><img className="dc-public-brand-logo" src="/duka-chapchap-logo.png" alt="Duka Chapchap logo" /></Link>{renewal ? <Button onClick={() => { apiClient.logout(); void navigate({ to: '/login' }); }}><LogOut size={16}/> Sign out</Button> : <Link to="/login">Log in <ArrowRight size={16}/></Link>}</header><main className="dc-checkout"><div className="dc-checkout-heading"><span className="dc-kicker">{renewal ? 'SUBSCRIPTION RENEWAL' : 'LET’S GET YOUR SHOP READY'}</span><h1>{renewal ? 'Keep your biashara moving.' : 'Your next chapter starts here.'}</h1><p>{renewal ? 'Renew your monthly package to continue to your shop.' : 'Choose your package. Pay securely. Make it yours.'}</p><div className="dc-steps"><span><Check size={15}/> Package</span><span className="dc-current">2 · Payment</span><span>3 · Your account</span></div></div><div className="dc-checkout-grid"><aside className="dc-order"><CreditCard size={26}/><h2>Your monthly package</h2><label>Package<select value={plan} disabled={!!checkout} onChange={e => setPlan(e.target.value as typeof plan)}>{Object.keys(PLAN_PRICES).map(key => <option key={key} value={key}>{names[key]}</option>)}</select></label><div className="dc-order-total"><span>KES</span><strong>{PLAN_PRICES[plan].toLocaleString()}</strong><span>/ month</span></div><p>One month of access. No automatic deductions.</p><hr/><div className="dc-order-row"><span>Total to pay</span><strong>KES {PLAN_PRICES[plan].toLocaleString()}</strong></div>{checkout && <p>Payment reference: <strong>{checkout.accountReference}</strong></p>}</aside><section className="dc-payment"><h2>{paid ? 'Payment confirmed' : 'Pay with M-Pesa'}</h2>{paid ? <><div className="dc-success"><Check size={24}/> Your {names[plan]} package is paid.</div><Link to="/register" className="dc-link-button">Create your account <ArrowRight size={18}/></Link></> : !owner ? <p className="dc-error">Your shop owner must renew the subscription before you can access the shop.</p> : <><div className="dc-segment"><Button type="button" className={mode === 'STK' ? 'selected' : ''} onClick={() => setMode('STK')}><Smartphone size={17}/> Phone prompt</Button><Button type="button" className={mode === 'C2B' ? 'selected' : ''} onClick={() => setMode('C2B')}><CreditCard size={17}/> Till / Paybill</Button></div>{mode === 'C2B' && <div className="dc-payment-instructions">{info?.payTo ? <p>Pay <strong>KES {PLAN_PRICES[plan].toLocaleString()}</strong> to {info.payTo.type} <strong>{info.payTo.number}</strong>{checkout && info.payTo.type === 'paybill' ? <>. Account: <strong>{checkout.accountReference}</strong></> : null}.</p> : <p>The platform payment number is not configured yet.</p>}</div>}<form onSubmit={submit}>{!renewal && <label>Email address<input name="email" type="email" disabled={!!checkout} required placeholder="you@example.com"/></label>}<label>M-Pesa mobile number<input name="phone" type="tel" required placeholder="0712 345 678"/></label>{mode === 'C2B' && <label>M-Pesa receipt code<input name="receiptNo" required placeholder="Enter the code from your M-Pesa SMS"/></label>}{error && <p className="dc-error" role="alert">{error}</p>}{message && <p className="dc-success" role="status">{message}</p>}<Button disabled={busy || !info || (mode === 'STK' && !info.stkAvailable)} type="submit">{busy ? 'Please wait…' : mode === 'STK' ? 'Send M-Pesa prompt' : 'Verify payment'} <ArrowRight size={18}/></Button></form>{!info?.stkAvailable && mode === 'STK' && <p className="dc-muted">Phone prompts are not available yet.</p>}</>}</section></div></main><footer className="dc-public-footer">© 2026 Duka Chapchap · Monthly packages, paid with M-Pesa.</footer></div>;
}