import { useEffect } from 'react';
import { createRootRoute, createRoute, createRouter, Outlet, redirect, useRouter, useRouterState } from '@tanstack/react-router';
import { IndexPage, head as indexHead } from './routes/index';
import { LandingPage } from './components/LandingPage';
import { AuthPage } from './components/AuthPage';
import { IndustryOnboardingPage } from './components/IndustryOnboardingPage';
import { CheckoutPage } from './components/CheckoutPage';
import { DashboardPage } from './components/DashboardPage';
import { MainLayout } from './App';
import { BusinessProvider } from './context/BusinessContext';
import { verifySession, activeSubscription } from './lib/session';
import { POSView } from './components/POSView';
import { InventoryView } from './components/InventoryView';
import { CustomersView } from './components/CustomersView';
import { MpesaHubView } from './components/MpesaHubView';
import { Increment3HubView } from './components/Increment3HubView';
import { InvoicesView } from './components/InvoicesView';
import { ExpensesView } from './components/ExpensesView';
import { AnalyticsView } from './components/AnalyticsView';
import { WhatsAppMarketingView } from './components/WhatsAppMarketingView';
import { SettingsView } from './components/SettingsView';
import { MpesaSetupView } from './components/MpesaSetupView';
import { AdminDashboardView } from './components/AdminDashboardView';

const pageHead = (title: string, description: string) => () => ({ meta: [{ title: `${title} | Duka Chapchap` }, { name: 'description', content: description }, { property: 'og:title', content: `${title} | Duka Chapchap` }, { property: 'og:description', content: description }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' }] });
function Root() {
  const router = useRouter();
  const matches = useRouterState({ select: state => state.matches });
  useEffect(() => {
    const leaf = matches.at(-1);
    if (leaf?.meta) for (const meta of leaf.meta) {
      if ('title' in meta && meta.title) document.title = meta.title;
      const key = 'name' in meta ? 'name' : 'property' in meta ? 'property' : null;
      if (key && 'content' in meta) {
        const value = meta[key as keyof typeof meta];
        let tag = document.head.querySelector(`meta[${key}="${value}"]`);
        if (!tag) { tag = document.createElement('meta'); tag.setAttribute(key, String(value)); document.head.append(tag); }
        tag.setAttribute('content', String(meta.content));
      }
    }
  }, [matches]);
  useEffect(() => {
    const expired = () => { void router.navigate({ to: '/login', replace: true }); };
    const billing = () => { void router.navigate({ to: '/billing', replace: true }); };
    const recheck = () => { void router.invalidate(); };
    const timer = window.setInterval(recheck, 60000);
    window.addEventListener('duka-session-expired', expired); window.addEventListener('duka-subscription-expired', billing); window.addEventListener('focus', recheck);
    return () => { clearInterval(timer); window.removeEventListener('duka-session-expired', expired); window.removeEventListener('duka-subscription-expired', billing); window.removeEventListener('focus', recheck); };
  }, [router]);
  return <Outlet/>;
}
const root = createRootRoute({ component: Root, notFoundComponent: () => <div className="dc-public dc-not-found"><h1>Page not found</h1><a href="/">Back to Duka Chapchap</a></div> });
const index = createRoute({ getParentRoute: () => root, path: '/', component: IndexPage, head: indexHead });
const publicPages = ['features', 'platform', 'how-it-works', 'pricing'].map(section => createRoute({ getParentRoute: () => root, path: section, head: pageHead(section === 'pricing' ? 'Monthly packages' : section.replaceAll('-', ' '), 'Explore Duka Chapchap, the workspace for your business.'), component: () => <LandingPage section={section}/> }));
const start = createRoute({ getParentRoute: () => root, path: 'start', head: pageHead('Start your free trial', 'Choose your business industry and start a 21-day Duka Chapchap trial.'), component: IndustryOnboardingPage });
const login = createRoute({ getParentRoute: () => root, path: 'login', head: pageHead('Log in', 'Sign in to your Duka Chapchap shop.'), beforeLoad: async () => { const session = await verifySession(); if (session) throw redirect({ to: session.isAdmin || activeSubscription(session.business) ? '/dashboard' : '/billing' }); }, component: () => <AuthPage/> });
const register = createRoute({ getParentRoute: () => root, path: 'register', head: pageHead('Create your account', 'Set up your shop after your package payment is confirmed.'), component: () => <AuthPage register/> });
const checkout = createRoute({ getParentRoute: () => root, path: 'checkout', validateSearch: (search: Record<string, unknown>): { plan?: string } => ({ plan: typeof search.plan === 'string' ? search.plan : undefined }), head: pageHead('Package payment', 'Pay for your monthly Duka Chapchap package with M-Pesa.'), component: () => <CheckoutPage/> });
const billing = createRoute({ getParentRoute: () => root, path: 'billing', head: pageHead('Renew subscription', 'Renew your monthly shop subscription securely with M-Pesa.'), beforeLoad: async () => { const session = await verifySession(); if (!session) throw redirect({ to: '/login' }); return { session }; }, component: () => <CheckoutPage renewal/> });
const protectedRoute = createRoute({ getParentRoute: () => root, id: '_authenticated', beforeLoad: async () => { const session = await verifySession(); if (!session) throw redirect({ to: '/login' }); if (!session.isAdmin && !activeSubscription(session.business)) throw redirect({ to: '/billing' }); return { session }; }, component: ShopLayout });
function ShopLayout() { const { session } = protectedRoute.useRouteContext(); return <BusinessProvider session={session}><MainLayout/></BusinessProvider>; }
const shopPages = [
  ['dashboard', DashboardPage], ['pos', POSView], ['inventory', InventoryView], ['customers', CustomersView], ['mpesa', MpesaHubView], ['payments', Increment3HubView], ['invoices', InvoicesView], ['expenses', ExpensesView], ['analytics', AnalyticsView], ['whatsapp', WhatsAppMarketingView], ['settings', SettingsView], ['mpesa-setup', MpesaSetupView],
] as const;
const children = shopPages.map(([path, component]) => createRoute({ getParentRoute: () => protectedRoute, path, head: pageHead(path.replaceAll('-', ' '), `Manage your shop ${path} in Duka Chapchap.`), component }));
const admin = createRoute({ getParentRoute: () => protectedRoute, path: 'admin', head: pageHead('Platform admin', 'Manage Duka Chapchap shops and package payments.'), beforeLoad: ({ context }) => { if (!context.session.isAdmin) throw redirect({ to: '/dashboard' }); }, component: AdminDashboardView });
const routeTree = root.addChildren([index, ...publicPages, start, login, register, checkout, billing, protectedRoute.addChildren([...children, admin])]);
export const router = createRouter({ routeTree, scrollRestoration: true, defaultPendingComponent: () => <div className="dc-verifying" role="status">Checking your account…</div> });