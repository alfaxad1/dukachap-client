import { createRoot } from 'react-dom/client';
import { RouterProvider } from '@tanstack/react-router';
import { router } from './router';
import './index.css';
import { registerSW } from 'virtual:pwa-register';

// Register Service Worker for offline capabilities (POS, Inventory, App Shell)
registerSW({
  immediate: true,
  onNeedRefresh() {
    console.log('[SW] New version of Duka Chapchap available.');
  },
  onOfflineReady() {
    console.log('[SW] Duka Chapchap is ready to operate offline.');
  },
});

const root = document.getElementById('root');
if (root) createRoot(root).render(<RouterProvider router={router} />);
