import { useState } from 'react';
import { Link, useNavigate } from '@tanstack/react-router';
import { ArrowRight, ShieldCheck, Eye, EyeOff } from 'lucide-react';
import { Button } from './ui/Button';
import { apiClient } from '../lib/api';
import { activeSubscription, verifySession } from '../lib/session';
import { onboardingApi, currentCheckout, rememberCheckout } from '../lib/onboarding';

export function AuthPage({ register = false }: { register?: boolean }) {
  const navigate = useNavigate();
  const checkout = currentCheckout();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError('');
    const form = Object.fromEntries(new FormData(event.currentTarget)) as Record<string, string>;
    try {
      if (register) {
        if (!checkout) throw new Error('Choose and pay for a package first.');
        if (form.password !== form.confirmPassword) throw new Error('Passwords do not match.');
        await onboardingApi.register({ ...form, intentId: checkout.id, checkoutToken: checkout.token });
        rememberCheckout(null); setDone(true);
      } else {
        await apiClient.login(form.email, form.password);
        const session = await verifySession();
        if (!session) throw new Error('Unable to verify your account. Please try again.');
        await navigate({ to: session.isAdmin || activeSubscription(session.business) ? '/dashboard' : '/billing' });
      }
    } catch (e) { setError(e instanceof Error ? e.message : 'Unable to continue.'); }
    finally { setBusy(false); }
  }
  return <div className="dc-public dc-auth"><header className="dc-public-header"><Link to="/" className="dc-brand"><img className="dc-public-brand-logo" src="/duka-chapchap-logo.png" alt="Duka Chapchap logo" /></Link><Link to={register ? '/login' : '/pricing'}>{register ? 'Already a member? Log in' : 'Choose a package'} <ArrowRight size={16}/></Link></header><main className="dc-auth-main"><aside className="dc-auth-aside"><span className="dc-kicker">YOUR BUSINESS, CONNECTED</span><h1>More control.<br/>Less paperwork.</h1><p>Sales, stock and M-Pesa. A clearer view of your business, every day.</p><div className="dc-auth-proof"><ShieldCheck size={24}/><span>One secure workspace.<br/>Built for your biashara.</span></div></aside><section className="dc-auth-form"><span className="dc-kicker">{register ? 'PAYMENT CONFIRMED' : 'WELCOME BACK'}</span><h2>{done ? 'Karibu to Duka Chapchap' : register ? 'Create your account' : 'Log in to your shop'}</h2>{done ? <><p>Your account is ready. Log in with the email and password you chose.</p><Link className="dc-link-button" to="/login">Continue to log in <ArrowRight size={17}/></Link></> : <><p>{register ? 'Your shop details, all in one place.' : 'Good to see you. Let’s get down to business.'}</p><form onSubmit={submit}>{register && <><label>Full name<input name="ownerName" autoComplete="name" required maxLength={120} placeholder="Your full name"/></label><div className="dc-form-grid"><label>Shop name<input name="businessName" required maxLength={160} placeholder="Your business name"/></label><label>Location<input name="town" required maxLength={240} placeholder="Town / street"/></label></div><label>Mobile number<input name="phone" type="tel" autoComplete="tel" required placeholder="0712 345 678"/></label></>}<label>Email address<input name="email" type="email" autoComplete="email" required placeholder="you@example.com"/></label><label>Password<div className="dc-password"><input name="password" type={showPassword ? 'text' : 'password'} autoComplete={register ? 'new-password' : 'current-password'} minLength={register ? 8 : undefined} maxLength={128} required placeholder={register ? 'At least 8 characters' : 'Enter your password'}/><Button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff size={18}/> : <Eye size={18}/>}</Button></div></label>{register && <label>Confirm password<input name="confirmPassword" type="password" autoComplete="new-password" required minLength={8} placeholder="Re-enter your password"/></label>}{error && <p className="dc-error" role="alert">{error}</p>}<Button type="submit" disabled={busy || (register && !checkout)}>{busy ? 'Please wait…' : register ? 'Create account' : 'Log in'} <ArrowRight size={18}/></Button></form>{register && !checkout && <Link to="/pricing">Choose and pay for a package first →</Link>}<p className="dc-auth-foot">{register ? 'Already have an account?' : 'New to Duka Chapchap?'} <Link to={register ? '/login' : '/pricing'}>{register ? 'Log in' : 'Find your package'}</Link></p></>}</section></main><footer className="dc-public-footer">© 2026 Duka Chapchap · Built for your biashara.</footer></div>;
}