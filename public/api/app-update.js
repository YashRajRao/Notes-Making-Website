// /api/ is excluded from navigation interception by existing Notes service workers.
// Keep this recovery entry point independent of React and all app caches.
export function waitForWorker(worker, targetStates, timeoutMs = 45000) {
  if (targetStates.includes(worker.state)) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const cleanup = () => {
      clearTimeout(timeout);
      worker.removeEventListener('statechange', onChange);
    };
    const onChange = () => {
      if (targetStates.includes(worker.state)) {
        cleanup();
        resolve();
      } else if (worker.state === 'redundant') {
        cleanup();
        reject(new Error('The update could not be installed. Please retry.'));
      }
    };
    const timeout = setTimeout(() => {
      cleanup();
      reject(new Error('Update timed out. Check your connection and retry.'));
    }, timeoutMs);
    worker.addEventListener('statechange', onChange);
    onChange();
  });
}

export async function refreshApp(serviceWorker) {
  if (!serviceWorker) return;
  // Look up the registration for the application root, not this recovery page.
  const registration = await serviceWorker.getRegistration(new URL('/', location.href).href);
  if (!registration) return;
  await registration.update();
  const installing = registration.installing;
  if (installing) await waitForWorker(installing, ['installed', 'activating', 'activated']);
  const next = registration.waiting || (installing?.state !== 'redundant' ? installing : null);
  if (!next) return;
  if (next.state === 'installed') next.postMessage({ type: 'SKIP_WAITING' });
  await waitForWorker(next, ['activated']);
}

const button = document.getElementById('update');
const status = document.getElementById('status');
button?.addEventListener('click', async () => {
  if (navigator.onLine === false) {
    status.textContent = 'You are offline. Connect to the internet, then retry.';
    return;
  }
  button.disabled = true;
  status.textContent = 'Downloading the latest app. Please keep this page open…';
  try {
    await refreshApp(navigator.serviceWorker);
    status.textContent = 'Update ready. Opening Notes…';
    // No cache deletion, storage clearing, sign-out or automatic update of editor tabs.
    location.replace('/');
  } catch (error) {
    status.textContent = `${error.message || 'Update failed.'} Your saved notes have not been cleared.`;
    button.disabled = false;
  }
});
