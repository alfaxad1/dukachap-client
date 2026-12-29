import React, { useCallback, useEffect, useState } from 'react';
import { RefreshCw, X, Wifi } from 'lucide-react';
import { registerSW } from 'virtual:pwa-register';

/**
 * Checks for a newly deployed PWA build in the background. A new worker is
 * downloaded while the current app remains usable; it is activated only after
 * the user explicitly chooses Update now, avoiding an unexpected mid-sale reload.
 */
export const AppUpdateManager: React.FC = () => {
  const [updateAvailable, setUpdateAvailable] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [updateSW, setUpdateSW] = useState<((reloadPage?: boolean) => Promise<void>) | null>(null);

  useEffect(() => {
    const applyUpdate = registerSW({
      immediate: true,
      onNeedRefresh() {
        setUpdateAvailable(true);
        setDismissed(false);
      },
      onRegisteredSW(_swUrl, registration) {
        if (!registration) return;
        const check = () => {
          if (navigator.onLine && document.visibilityState === 'visible') {
            void registration.update().catch(() => undefined);
          }
        };
        check();
        const interval = window.setInterval(check, 60 * 60 * 1000);
        window.addEventListener('online', check);
        window.addEventListener('focus', check);
        document.addEventListener('visibilitychange', check);
        // The app shell lives for the full browser session; listeners remain
        // active so installed copies can discover releases without reinstalling.
        void interval;
      },
      onRegisterError(error) {
        console.warn('[Duka Chapchap] Service worker registration failed:', error);
      },
    });
    setUpdateSW(() => applyUpdate);
  }, []);

  const apply = useCallback(async () => {
    if (!updateSW || updating) return;
    setUpdating(true);
    try {
      await updateSW(true);
    } catch (error) {
      console.error('[Duka Chapchap] Update activation failed:', error);
      setUpdating(false);
    }
  }, [updateSW, updating]);

  if (!updateAvailable || dismissed) return null;

  return (
    <section
      role="status"
      aria-live="polite"
      className="fixed z-[100] bottom-20 left-3 right-3 sm:left-auto sm:right-5 sm:bottom-5 sm:max-w-md rounded-2xl border border-emerald-200 bg-white p-4 shadow-2xl dark:border-emerald-900 dark:bg-slate-900"
    >
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
          <RefreshCw className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-bold text-slate-900 dark:text-white">A new Duka Chapchap update is ready</p>
          <p className="mt-1 text-xs leading-5 text-slate-600 dark:text-slate-300">
            The update has downloaded in the background. Finish any sale or stock entry before applying it; the app will refresh to complete the update.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={apply}
              disabled={!updateSW || updating}
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-800 disabled:opacity-60"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${updating ? 'animate-spin' : ''}`} />
              {updating ? 'Updating…' : 'Update now'}
            </button>
            <button
              type="button"
              onClick={() => setDismissed(true)}
              className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Later
            </button>
          </div>
        </div>
        <button
          type="button"
          aria-label="Dismiss update notice"
          onClick={() => setDismissed(true)}
          className="rounded-md p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
      <p className="mt-3 flex items-center gap-1.5 text-[10px] text-slate-500 dark:text-slate-400">
        <Wifi className="h-3 w-3" /> Updates are checked automatically when you are online.
      </p>
    </section>
  );
};
