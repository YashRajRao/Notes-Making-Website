// @vitest-environment jsdom
import React from 'react';
import { act, renderHook, cleanup } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { useNestedNotes } from '../src/hooks/useNestedNotes';

const mock = vi.hoisted(() => ({ get: vi.fn(), getMany: vi.fn(), commit: vi.fn(), deletes: [], errors: vi.fn() }));
vi.mock('../src/config/firebase', () => ({ db: {} }));
vi.mock('../src/context/AuthContext', () => ({ useAuth: () => ({ currentUser: { uid: 'user' } }) }));
vi.mock('react-hot-toast', () => ({ default: { error: mock.errors, success: vi.fn() } }));
vi.mock('firebase/firestore', () => ({
  collection: (_db, name) => name,
  doc: (_db, collection, id) => ({ collection, id }),
  where: (field, _op, value) => ({ field, value }),
  query: (collection, ...conditions) => ({ collection, conditions }),
  getDocFromServer: mock.get,
  getDocsFromServer: mock.getMany,
  getDocs: vi.fn(), getDoc: vi.fn(),
  writeBatch: () => ({ delete: (ref) => mock.deletes.push(ref), commit: mock.commit }),
  onSnapshot: () => () => {},
  addDoc: vi.fn(), updateDoc: vi.fn(), deleteDoc: vi.fn(), serverTimestamp: vi.fn(),
}));
const document = (id, data = {}) => ({ id, ref: { collection: 'topics', id }, data: () => data, exists: () => true });
const snapshot = (docs) => ({ docs, size: docs.length });
beforeEach(() => { mock.get.mockReset(); mock.getMany.mockReset(); mock.commit.mockReset().mockResolvedValue(); mock.deletes.length = 0; mock.errors.mockClear(); });
afterEach(cleanup);

it('deletes legacy descendants without a topicId as part of a subject atomically', async () => {
  mock.get.mockResolvedValue(document('s', { userId: 'user' }));
  const records = [
    document('root', { topicId: 't', parentId: 't', parentType: 'topic', userId: 'user' }),
    document('legacy', { parentId: 'root', parentType: 'concept', userId: 'user' }),
    document('nested', { parentId: 'legacy', parentType: 'concept', userId: 'user' }),
  ];
  mock.getMany.mockImplementation(async ({ collection, conditions }) => {
    if (collection === 'topics') return snapshot([document('t')]);
    return snapshot(records.filter((item) => conditions.every(({ field, value }) => item.data()[field] === value)));
  });
  const { result } = renderHook(() => useNestedNotes());
  await act(() => result.current.deleteSubject('s'));
  expect(mock.commit).toHaveBeenCalledTimes(1);
  expect(mock.deletes.map((d) => `${d.collection}:${d.id}`).sort()).toEqual(['concepts:legacy', 'concepts:nested', 'concepts:root', 'subjects:s', 'topics:t']);
});

it('does not commit any deletion when a descendant lookup fails', async () => {
  mock.get.mockResolvedValue(document('s', { userId: 'user' }));
  mock.getMany.mockImplementation(async ({ collection, conditions }) => {
    if (collection === 'topics') return snapshot([document('t')]);
    if (conditions.some((c) => c.field === 'parentId' && c.value === 'root')) throw new Error('network error');
    if (conditions.some((c) => c.field === 'topicId')) return snapshot([document('root')]);
    return snapshot([]);
  });
  const { result } = renderHook(() => useNestedNotes());
  await expect(act(() => result.current.deleteSubject('s'))).rejects.toThrow('network error');
  expect(mock.commit).not.toHaveBeenCalled();
  expect(mock.errors).toHaveBeenCalledWith('network error');
});

it('rejects deletion of another user’s concept', async () => {
  mock.get.mockResolvedValue(document('c', { userId: 'someone-else' }));
  const { result } = renderHook(() => useNestedNotes());
  await expect(act(() => result.current.deleteConcept('c'))).rejects.toThrow('permission denied');
  expect(mock.commit).not.toHaveBeenCalled();
});

it('deletes nested concepts and handles a cycle without looping', async () => {
  mock.get.mockResolvedValue(document('c', { userId: 'user' }));
  const records = [
    document('child', { parentId: 'c', userId: 'user' }),
    document('c', { parentId: 'child', userId: 'user' }),
  ];
  mock.getMany.mockImplementation(async ({ conditions }) => snapshot(records.filter((item) => conditions.every(({ field, value }) => item.data()[field] === value))));
  const { result } = renderHook(() => useNestedNotes());
  await act(() => result.current.deleteConcept('c'));
  expect(mock.deletes.map((d) => d.id).sort()).toEqual(['c', 'child']);
  expect(mock.commit).toHaveBeenCalledTimes(1);
});

it('deletes note records with attachments without claiming remote cleanup', async () => {
  mock.get.mockImplementation(async ({ collection, id }) => collection === 'subjects'
    ? document(id, { userId: 'user' })
    : document(id, { userId: 'user', content: JSON.stringify({ images: [{ publicId: 'old-upload', url: 'https://res.cloudinary.com/example/image/upload/old-upload' }] }) }));
  mock.getMany.mockImplementation(async ({ collection, conditions }) => {
    if (collection === 'topics') return snapshot([document('t')]);
    if (conditions.some((c) => c.field === 'topicId')) return snapshot([document('c')]);
    return snapshot([]);
  });
  const { result } = renderHook(() => useNestedNotes());
  await act(() => result.current.deleteSubject('s'));
  expect(mock.commit).toHaveBeenCalledTimes(1);
  expect(mock.deletes.map((d) => d.id).sort()).toEqual(['c', 's', 't']);
});

it('deletes a topic and nested concepts even when they have remote attachments', async () => {
  const records = [
    document('root', { userId: 'user', topicId: 't', parentId: 't', parentType: 'topic' }),
    document('child', { userId: 'user', parentId: 'root', parentType: 'concept' }),
  ];
  mock.get.mockImplementation(async ({ collection, id }) => collection === 'topics'
    ? document(id, { userId: 'user' })
    : document(id, { userId: 'user', content: 'https://res.cloudinary.com/example/image/upload/child.jpg' }));
  mock.getMany.mockImplementation(async ({ conditions }) => snapshot(records.filter((item) => conditions.every(({ field, value }) => item.data()[field] === value))));
  const { result } = renderHook(() => useNestedNotes());
  await act(() => result.current.deleteTopic('t'));
  expect(mock.commit).toHaveBeenCalledTimes(1);
  expect(mock.deletes.map((d) => `${d.collection}:${d.id}`).sort()).toEqual(['concepts:child', 'concepts:root', 'topics:t']);
});

it('deletes a concept with uploaded content and its descendants', async () => {
  mock.get.mockImplementation(async ({ id }) => document(id, { userId: 'user', content: '{"files":[{"publicId":"notes-app/test"}]}' }));
  mock.getMany.mockImplementation(async ({ conditions }) => snapshot(conditions.some((c) => c.field === 'parentId' && c.value === 'root') ? [document('child')] : []));
  const { result } = renderHook(() => useNestedNotes());
  await act(() => result.current.deleteConcept('root'));
  expect(mock.commit).toHaveBeenCalledTimes(1);
  expect(mock.deletes.map((d) => d.id).sort()).toEqual(['child', 'root']);
});

it('does not partially commit when a deletion exceeds the batch limit', async () => {
  mock.get.mockResolvedValue(document('s', { userId: 'user' }));
  mock.getMany.mockImplementation(async ({ collection }) => collection === 'topics'
    ? snapshot(Array.from({ length: 500 }, (_, i) => document(`t${i}`)))
    : snapshot([]));
  const { result } = renderHook(() => useNestedNotes());
  await expect(act(() => result.current.deleteSubject('s'))).rejects.toThrow('Too many items');
  expect(mock.commit).not.toHaveBeenCalled();
});
