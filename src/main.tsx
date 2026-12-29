import { createRoot } from 'react-dom/client';
import { RouterProvider } from '@tanstack/react-router';
import { router } from './router';
import './index.css';
import { LanguageProvider } from './i18n';
import { AppUpdateManager } from './components/AppUpdateManager';

const root = document.getElementById('root');
if (root) createRoot(root).render(<LanguageProvider><RouterProvider router={router} /><AppUpdateManager /></LanguageProvider>);
