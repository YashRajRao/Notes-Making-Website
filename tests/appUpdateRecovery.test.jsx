// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { refreshApp, waitForWorker } from '../public/api/app-update.js';

const worker = (state = 'installed') => Object.assign(new EventTarget(), { state, postMessage: vi.fn() });
const change = (target, state) => { target.state = state; target.dispatchEvent(new Event('statechange')); };
afterEach(() => { vi.restoreAllMocks(); vi.useRealTimers(); });

it('activates a waiting update without clearing saved data or unregistering the worker', async () => {
  const waiting = worker();
  const unregister = vi.fn();
  const registration = { waiting, update: vi.fn().mockResolvedValue(), unregister };
  const serviceWorker = { getRegistration: vi.fn().mockResolvedValue(registration) };
  const promise = refreshApp(serviceWorker);
  await vi.waitFor(() => expect(waiting.postMessage).toHaveBeenCalledWith({ type: 'SKIP_WAITING' }));
  expect(serviceWorker.getRegistration).toHaveBeenCalledWith(new URL('/', location.href).href);
  change(waiting, 'activated');
  await promise;
  expect(unregister).not.toHaveBeenCalled();
});

it('waits for downloading and activation before completing', async () => {
  const installing = worker('installing');
  const registration = { installing, waiting: null, update: vi.fn().mockResolvedValue() };
  const promise = refreshApp({ getRegistration: vi.fn().mockResolvedValue(registration) });
  await vi.waitFor(() => expect(registration.update).toHaveBeenCalledOnce());
  expect(installing.postMessage).not.toHaveBeenCalled();
  registration.waiting = installing;
  change(installing, 'installed');
  await vi.waitFor(() => expect(installing.postMessage).toHaveBeenCalledOnce());
  change(installing, 'activated');
  await promise;
});

it('handles browsers without service workers and installations already current', async () => {
  await refreshApp(undefined);
  await refreshApp({ getRegistration: vi.fn().mockResolvedValue(undefined) });
  const update = vi.fn().mockResolvedValue();
  await refreshApp({ getRegistration: vi.fn().mockResolvedValue({ update }) });
  expect(update).toHaveBeenCalledOnce();
});

it('reports installation failures and timeouts rather than deleting app data', async () => {
  const installing = worker('installing');
  const failed = waitForWorker(installing, ['installed']);
  change(installing, 'redundant');
  await expect(failed).rejects.toThrow('could not be installed');
  vi.useFakeTimers();
  const timedOut = expect(waitForWorker(worker('installing'), ['installed'], 100)).rejects.toThrow('timed out');
  await vi.advanceTimersByTimeAsync(100);
  await timedOut;
});

it('propagates network failures without activating a partial update', async () => {
  const waiting = worker();
  await expect(refreshApp({ getRegistration: vi.fn().mockResolvedValue({ waiting, update: vi.fn().mockRejectedValue(new Error('Network error')) }) })).rejects.toThrow('Network error');
  expect(waiting.postMessage).not.toHaveBeenCalled();
});

it('serves recovery outside the existing navigation fallback and disables entry-page caching', () => {
  const vite = readFileSync('vite.config.js', 'utf8');
  expect(vite).toContain('/^\\/api(?:\\/|$)/');
  const hosting = JSON.parse(readFileSync('firebase.json', 'utf8')).hosting;
  for (const path of ['/', '/index.html', '/registerSW.js']) {
    expect(hosting.headers.find((entry) => entry.source === path).headers[0].value).toContain('no-cache');
  }
  expect(hosting.headers.find((entry) => entry.source === '/api/app-update.@(html|js)').headers[0].value).toContain('no-store');
  expect(readFileSync('public/api/app-update.html', 'utf8')).toContain('/api/app-update.js');
});
