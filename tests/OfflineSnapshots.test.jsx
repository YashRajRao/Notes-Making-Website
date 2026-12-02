// @vitest-environment jsdom
import React from 'react';
import 'fake-indexeddb/auto';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { WorkspaceProvider } from '../src/context/WorkspaceContext';
import { useWorkspace } from '../src/context/useWorkspace';
import { deleteOfflineNote, listOfflineNotes, saveOfflineNote } from '../src/utils/offlineNotes';
const mock = vi.hoisted(() => ({ uid: 'owner', get: vi.fn(), error: vi.fn(), nav: { data: {}, loading: false, error: false } }));
vi.mock('../src/config/firebase', () => ({ db: {} }));
vi.mock('firebase/firestore', () => ({ doc: (_db, collection, id) => ({ collection, id }), getDocFromServer: mock.get, updateDoc: vi.fn(), runTransaction: vi.fn(), serverTimestamp: vi.fn() }));
vi.mock('../src/context/AuthContext', () => ({ useAuth: () => ({ currentUser: { uid: mock.uid } }) }));
vi.mock('../src/hooks/useWorkspaceNavigation', () => ({ useWorkspaceNavigation: () => mock.nav }));
vi.mock('react-hot-toast', () => ({ default: { success: vi.fn(), error: mock.error } }));
function Controls() {
  const { saveSelectedOffline, offlineNotes } = useWorkspace();
  return <><button onClick={() => saveSelectedOffline({ title: 'Subject' }, { title: 'Topic' }, { id: 'c' })}>Save snapshot</button><div>{offlineNotes.map((note) => <p key={note.conceptId}>{note.text}</p>)}</div></>;
}
beforeEach(async () => { mock.uid = 'owner'; mock.nav = { data: {}, loading: false, error: false }; mock.error.mockReset(); mock.get.mockReset(); await deleteOfflineNote('owner', 'c'); });
afterEach(cleanup);
it('reads the server, extracts note text, and keeps the old copy on a failed refresh', async () => {
  mock.get.mockResolvedValueOnce({ exists: () => true, data: () => ({ userId: 'owner', title: 'Concept', content: JSON.stringify({ content: '<p>Original <strong>note</strong></p>', images: [{ url: 'private-url' }], files: [], links: [], codeSnippets: [] }) }) });
  render(<WorkspaceProvider><Controls /></WorkspaceProvider>);
  fireEvent.click(screen.getByText('Save snapshot'));
  await waitFor(() => expect(screen.getByText('Original note')).toBeTruthy());
  expect(mock.get).toHaveBeenCalledWith({ collection: 'concepts', id: 'c' });
  const [note] = await listOfflineNotes('owner');
  expect(JSON.stringify(note)).not.toContain('private-url');
  mock.get.mockRejectedValueOnce(new Error('network failure'));
  fireEvent.click(screen.getByText('Save snapshot'));
  await waitFor(() => expect(mock.error).toHaveBeenCalledWith('network failure'));
  expect((await listOfflineNotes('owner'))[0].text).toBe('Original note');
});
it('rejects another user’s note', async () => {
  mock.get.mockResolvedValueOnce({ exists: () => true, data: () => ({ userId: 'other', content: 'secret' }) });
  render(<WorkspaceProvider><Controls /></WorkspaceProvider>);
  fireEvent.click(screen.getByText('Save snapshot'));
  await waitFor(() => expect(mock.error).toHaveBeenCalledWith('Concept not found or permission denied.'));
  expect(await listOfflineNotes('owner')).toEqual([]);
});

it('removes a deleted offline copy after authoritative server verification', async () => {
  await saveOfflineNote({ userId: 'owner', conceptId: 'c', text: 'old', savedAt: new Date().toISOString() });
  mock.nav = { data: { concepts: [] }, synced: { concepts: true }, loading: false, error: false };
  mock.get.mockResolvedValue({ exists: () => false });
  render(<WorkspaceProvider><Controls /></WorkspaceProvider>);
  await waitFor(async () => expect(await listOfflineNotes('owner')).toEqual([]));
});
it('preserves offline copies when the server cannot confirm deletion', async () => {
  await saveOfflineNote({ userId: 'owner', conceptId: 'c', text: 'old', savedAt: new Date().toISOString() });
  mock.nav = { data: { concepts: [] }, synced: { concepts: true }, loading: false, error: false };
  mock.get.mockRejectedValue(new Error('network error'));
  render(<WorkspaceProvider><Controls /></WorkspaceProvider>);
  await waitFor(() => expect(mock.get).toHaveBeenCalled());
  expect((await listOfflineNotes('owner'))[0].text).toBe('old');
});
