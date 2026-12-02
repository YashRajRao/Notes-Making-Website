// @vitest-environment jsdom
import React from 'react';
import { act, cleanup, fireEvent, render, renderHook, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { useNestedNotes } from '../src/hooks/useNestedNotes';
import DeletionStatus from '../src/components/Common/DeletionStatus';

const mock = vi.hoisted(() => ({ run: vi.fn(), cancel: vi.fn(), get: vi.fn(), snap: null, success: vi.fn(), error: vi.fn() }));
vi.mock('../src/utils/backendDeletion', () => ({ backendDeletionEnabled: true, deleteWithBackend: mock.run, cancelBackendDeletion: mock.cancel }));
vi.mock('../src/config/firebase', () => ({ db: {} }));
vi.mock('../src/context/AuthContext', () => ({ useAuth: () => ({ currentUser: { uid: 'user' } }) }));
vi.mock('react-hot-toast', () => ({ default: { success: mock.success, error: mock.error } }));
vi.mock('firebase/firestore', () => ({
  collection: (_db, name) => name, doc: (_db, name, id) => ({ name, id }), where: vi.fn(), query: vi.fn(),
  getDocFromServer: mock.get, getDocsFromServer: vi.fn(), getDoc: vi.fn(), getDocs: vi.fn(),
  onSnapshot: (_ref, next) => { mock.snap = next; return () => {}; },
  writeBatch: vi.fn(), updateDoc: vi.fn(), addDoc: vi.fn(), deleteDoc: vi.fn(), serverTimestamp: vi.fn(),
}));
beforeEach(() => { mock.run.mockReset().mockResolvedValue({ completed: true }); mock.cancel.mockReset().mockResolvedValue({ canceled: true }); mock.get.mockReset(); mock.success.mockClear(); mock.error.mockClear(); mock.snap = null; });
afterEach(cleanup);

it('routes deletion to backend without falling back to client writes', async () => {
  const { result } = renderHook(() => useNestedNotes());
  await act(() => result.current.deleteSubject('s'));
  expect(mock.run).toHaveBeenCalledWith('subject', 's');
  expect(mock.get).not.toHaveBeenCalled();
  mock.run.mockRejectedValueOnce(new Error('network error'));
  await expect(act(() => result.current.deleteConcept('c'))).rejects.toThrow('network error');
  expect(mock.get).not.toHaveBeenCalled();
  expect(mock.error).toHaveBeenCalledWith('network error');
});

it('shows resumable batch progress and retries the same deletion', async () => {
  render(<DeletionStatus />);
  act(() => mock.snap({ exists: () => true, data: () => ({ kind: 'topic', targetId: 't', phase: 'deleting', nextPage: 2, totalPages: 5, error: 'Deletion paused.' }) }));
  expect(screen.getByText(/2 of 5 batches/)).toBeTruthy();
  expect(screen.queryByRole('button', { name: /cancel/i })).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
  await waitFor(() => expect(mock.run).toHaveBeenCalledWith('topic', 't'));
});

it('offers safe cancellation during preparation only', async () => {
  render(<DeletionStatus />);
  act(() => mock.snap({ exists: () => true, data: () => ({ kind: 'subject', targetId: 's', phase: 'preparing' }) }));
  fireEvent.click(screen.getByRole('button', { name: /cancel preparation/i }));
  await waitFor(() => expect(mock.cancel).toHaveBeenCalledTimes(1));
});

it('shows Cloudinary cleanup progress and disallows cancel after it begins', () => {
  render(<DeletionStatus />);
  act(() => mock.snap({ exists: () => true, data: () => ({ kind: 'subject', targetId: 's', phase: 'deletingAssets', doneAssets: 1, totalAssets: 3 }) }));
  expect(screen.getByText(/removing uploaded files: 1 of 3/)).toBeTruthy();
  expect(screen.queryByRole('button', { name: /cancel/i })).toBeNull();
});
