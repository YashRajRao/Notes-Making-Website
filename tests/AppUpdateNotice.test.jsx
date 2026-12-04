// @vitest-environment jsdom
import React from 'react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import AppUpdateNotice from '../src/components/Common/AppUpdateNotice';

let serviceWorker;
let registration;
let worker;
beforeEach(() => {
  worker = Object.assign(new EventTarget(), { postMessage: vi.fn(), state: 'installed' });
  registration = Object.assign(new EventTarget(), { waiting: worker, installing: null, update: vi.fn().mockResolvedValue(undefined) });
  serviceWorker = Object.assign(new EventTarget(), { getRegistration: vi.fn().mockResolvedValue(registration), ready: Promise.resolve(registration) });
  vi.stubGlobal('navigator', { serviceWorker, onLine: true });
  vi.spyOn(window, 'confirm').mockReturnValue(false);
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });

it('shows an existing waiting update without activating or reloading it automatically', async () => {
  render(<AppUpdateNotice />);
  await screen.findByRole('button', { name: 'Reload to update' });
  expect(screen.getByText(/Save your work in all open tabs/)).toBeTruthy();
  expect(registration.update).toHaveBeenCalledOnce();
  expect(worker.postMessage).not.toHaveBeenCalled();
});

it('requires explicit confirmation before activating an update', async () => {
  render(<AppUpdateNotice />);
  const button = await screen.findByRole('button', { name: 'Reload to update' });
  fireEvent.click(button);
  expect(worker.postMessage).not.toHaveBeenCalled();
  window.confirm.mockReturnValue(true);
  fireEvent.click(button);
  expect(worker.postMessage).toHaveBeenCalledWith({ type: 'SKIP_WAITING' });
  expect(screen.getByRole('button', { name: 'Updating…' }).disabled).toBe(true);
});

it('reloads only the tab which explicitly accepted the update', async () => {
  const reload = vi.fn();
  vi.stubGlobal('window', Object.assign(new EventTarget(), { location: { reload }, confirm: vi.fn(() => true) }));
  render(<AppUpdateNotice />);
  const button = await screen.findByRole('button', { name: 'Reload to update' });
  act(() => serviceWorker.dispatchEvent(new Event('controllerchange')));
  expect(reload).not.toHaveBeenCalled();
  fireEvent.click(button);
  act(() => serviceWorker.dispatchEvent(new Event('controllerchange')));
  expect(reload).toHaveBeenCalledOnce();
});

it('detects an update which finishes installing after the app mounts', async () => {
  registration.waiting = null;
  render(<AppUpdateNotice />);
  await waitFor(() => expect(registration.update).toHaveBeenCalledOnce());
  expect(screen.queryByRole('button', { name: 'Reload to update' })).toBeNull();
  registration.installing = worker;
  act(() => registration.dispatchEvent(new Event('updatefound')));
  registration.waiting = worker;
  act(() => worker.dispatchEvent(new Event('statechange')));
  expect(screen.getByRole('button', { name: 'Reload to update' })).toBeTruthy();
  expect(worker.postMessage).not.toHaveBeenCalled();
});

it('allows deferring the update without touching saved data', async () => {
  render(<AppUpdateNotice />);
  fireEvent.click(await screen.findByRole('button', { name: 'Remind me next visit' }));
  expect(screen.queryByRole('button', { name: 'Reload to update' })).toBeNull();
  expect(worker.postMessage).not.toHaveBeenCalled();
});

it('ignores unsupported service workers and unavailable registrations', async () => {
  serviceWorker.getRegistration.mockRejectedValue(new Error('Unavailable'));
  const { unmount } = render(<AppUpdateNotice />);
  await act(async () => {});
  expect(screen.queryByRole('button')).toBeNull();
  unmount();
  vi.stubGlobal('navigator', {});
  render(<AppUpdateNotice />);
  expect(screen.queryByRole('button')).toBeNull();
});

it('removes worker and page listeners when unmounted', async () => {
  const removeServiceListener = vi.spyOn(serviceWorker, 'removeEventListener');
  const removeRegistrationListener = vi.spyOn(registration, 'removeEventListener');
  const { unmount } = render(<AppUpdateNotice />);
  await screen.findByRole('button', { name: 'Reload to update' });
  unmount();
  expect(removeServiceListener).toHaveBeenCalledWith('controllerchange', expect.any(Function));
  expect(removeRegistrationListener).toHaveBeenCalledWith('updatefound', expect.any(Function));
});
