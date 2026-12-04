import { useEffect, useRef, useState } from 'react';
import { FiRefreshCw, FiX } from 'react-icons/fi';

export default function AppUpdateNotice() {
  const [waitingWorker, setWaitingWorker] = useState(null);
  const [dismissedWorker, setDismissedWorker] = useState(null);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState('');
  const requestedUpdate = useRef(false);

  useEffect(() => {
    const serviceWorker = navigator.serviceWorker;
    if (!serviceWorker) return;

    let disposed = false;
    let registration;
    let installingWorker;
    let lastCheck = 0;
    const syncWaiting = () => {
      if (!disposed) setWaitingWorker(registration?.waiting || null);
    };
    const watchInstalling = () => {
      installingWorker?.removeEventListener('statechange', syncWaiting);
      installingWorker = registration?.installing;
      installingWorker?.addEventListener('statechange', syncWaiting);
      syncWaiting();
    };
    const checkForUpdate = () => {
      if (!registration || navigator.onLine === false || Date.now() - lastCheck < 60000) return;
      lastCheck = Date.now();
      // Download an available update, but never activate it or reload an editor automatically.
      registration.update().catch(() => {});
    };
    const onVisible = () => {
      if (document.visibilityState === 'visible') checkForUpdate();
    };
    const onControllerChange = () => {
      if (requestedUpdate.current) window.location.reload();
    };

    serviceWorker.addEventListener('controllerchange', onControllerChange);
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('online', checkForUpdate);

    serviceWorker.getRegistration()
      .then((existing) => existing || serviceWorker.ready)
      .then((current) => {
        if (disposed || !current) return;
        registration = current;
        registration.addEventListener('updatefound', watchInstalling);
        watchInstalling();
        checkForUpdate();
      })
      .catch(() => {});

    return () => {
      disposed = true;
      registration?.removeEventListener('updatefound', watchInstalling);
      installingWorker?.removeEventListener('statechange', syncWaiting);
      serviceWorker.removeEventListener('controllerchange', onControllerChange);
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('online', checkForUpdate);
    };
  }, []);

  const applyUpdate = () => {
    if (!waitingWorker || updating) return;
    if (!window.confirm('Save your work in ALL open Notes tabs before updating. Reload this tab now?')) return;
    try {
      setError('');
      requestedUpdate.current = true;
      setUpdating(true);
      waitingWorker.postMessage({ type: 'SKIP_WAITING' });
    } catch {
      requestedUpdate.current = false;
      setUpdating(false);
      setError('Could not apply the update. Close all Notes tabs, then reopen while online.');
    }
  };

  if (!waitingWorker || waitingWorker === dismissedWorker) return null;

  return (
    <aside aria-label="App update available" className="fixed bottom-4 left-4 right-4 z-[200] rounded-2xl border border-indigo-200 bg-white p-4 text-slate-900 shadow-xl sm:left-auto sm:w-96">
      <div className="flex items-start gap-3">
        <FiRefreshCw aria-hidden="true" size={20} className="mt-0.5 shrink-0 text-indigo-600" />
        <div className="min-w-0 flex-1">
          <p role="status" className="text-sm font-semibold">New version available</p>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">Save your work in all open tabs, then reload for the latest changes. Saved offline notes will not be cleared.</p>
          {error && <p role="alert" className="mt-2 text-xs text-red-700">{error}</p>}
          <button type="button" onClick={applyUpdate} disabled={updating} className="mt-3 min-h-11 rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 disabled:opacity-60">
            {updating ? 'Updating…' : 'Reload to update'}
          </button>
        </div>
        <button type="button" aria-label="Remind me next visit" title="Remind me next visit" disabled={updating} onClick={() => setDismissedWorker(waitingWorker)} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:opacity-50"><FiX aria-hidden="true" size={18} /></button>
      </div>
    </aside>
  );
}
