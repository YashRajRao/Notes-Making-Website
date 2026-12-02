// @vitest-environment jsdom
import React from 'react';
import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import WorkspaceIntegrity from '../src/components/Notes/WorkspaceIntegrity';
import { WorkspaceContext } from '../src/context/useWorkspace';

afterEach(cleanup);
const value = { data: { subjects: [{ id: 's' }], topics: [{ id: 't', subjectId: 's' }], concepts: [{ id: 'lost', title: 'Old note', topicId: 't', parentId: 'gone', parentType: 'concept' }] }, loading: false, error: false, online: true, synced: { subjects: true, topics: true, concepts: true } };
it('lists disconnected items without a destructive action', () => {
  render(<WorkspaceContext.Provider value={value}><WorkspaceIntegrity onBack={vi.fn()} /></WorkspaceContext.Provider>);
  expect(screen.getByText('Old note')).toBeTruthy();
  expect(screen.getByText(/Nothing is deleted or changed/)).toBeTruthy();
  expect(screen.queryByRole('button', { name: /delete/i })).toBeNull();
});
it('does not claim an audit result from a cached or offline snapshot', () => {
  render(<WorkspaceContext.Provider value={{ ...value, synced: { ...value.synced, concepts: false } }}><WorkspaceIntegrity onBack={vi.fn()} /></WorkspaceContext.Provider>);
  expect(screen.queryByText('Old note')).toBeNull();
  expect(screen.getByRole('status').textContent).toMatch(/sync/);
});
