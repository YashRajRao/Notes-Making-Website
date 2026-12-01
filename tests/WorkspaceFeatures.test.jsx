// @vitest-environment jsdom
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { WorkspaceProvider } from '../src/context/WorkspaceContext';
import { useWorkspace } from '../src/context/useWorkspace';
import WorkspaceHub from '../src/components/Notes/WorkspaceHub';

const mock = vi.hoisted(() => ({ uid: 'u1', update: vi.fn(), toastError: vi.fn(), data: {
  subjects: [{ id: 's', title: 'Mathematics', description: 'numbers' }],
  topics: [{ id: 't', title: 'Algebra', subjectId: 's', description: 'equations' }],
  concepts: [{ id: 'c', title: 'Quadratic', description: 'roots', topicId: 't', parentId: 't', parentType: 'topic', isBookmarked: true }],
} }));
vi.mock('../src/config/firebase', () => ({ db: {}, auth: {}, storage: {}, default: {} }));
vi.mock('firebase/firestore', () => ({ doc: (_db, collection, id) => ({ collection, id }), updateDoc: mock.update }));
vi.mock('../src/context/AuthContext', () => ({ useAuth: () => ({ currentUser: mock.uid ? { uid: mock.uid } : null }) }));
vi.mock('../src/hooks/useWorkspaceNavigation', () => ({ useWorkspaceNavigation: () => ({ data: mock.data, loading: false, error: false }) }));
vi.mock('react-hot-toast', () => ({ default: { success: vi.fn(), error: mock.toastError } }));

function Controls() {
  const { theme, setTheme, sort, setSort, recent, recordRecent, toggleBookmark, clearRecent } = useWorkspace();
  return <><span data-testid="theme">{theme}</span><span data-testid="sort">{sort}</span><span data-testid="recent">{recent.map((r) => r.conceptId || r.topicId).join(',')}</span><button onClick={() => setTheme('dark')}>Dark</button><button onClick={() => setSort('name')}>Sort</button><button onClick={() => recordRecent({ id: 's' }, { id: 't' }, { id: 'c' })}>Open</button><button onClick={clearRecent}>Clear</button><button onClick={() => toggleBookmark({ id: 'c' })}>Toggle</button></>;
}
beforeEach(() => { localStorage.clear(); mock.uid = 'u1'; mock.update.mockReset(); mock.update.mockResolvedValue(); mock.toastError.mockClear(); document.documentElement.removeAttribute('data-theme'); });
afterEach(cleanup);

describe('workspace features', () => {
  it('persists theme and sort locally and keeps recent history isolated by user', async () => {
    const { rerender, unmount } = render(<WorkspaceProvider><Controls /></WorkspaceProvider>);
    fireEvent.click(screen.getByText('Dark')); fireEvent.click(screen.getByText('Sort')); fireEvent.click(screen.getByText('Open'));
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(localStorage.getItem('advanced-notes:sort')).toBe('name');
    expect(screen.getByTestId('recent').textContent).toBe('c');
    mock.uid = 'u2'; rerender(<WorkspaceProvider><Controls /></WorkspaceProvider>);
    await waitFor(() => expect(screen.getByTestId('recent').textContent).toBe(''));
    mock.uid = 'u1'; rerender(<WorkspaceProvider><Controls /></WorkspaceProvider>);
    await waitFor(() => expect(screen.getByTestId('recent').textContent).toBe('c'));
    unmount(); render(<WorkspaceProvider><Controls /></WorkspaceProvider>);
    expect(screen.getByTestId('theme').textContent).toBe('dark');
    expect(screen.getByTestId('sort').textContent).toBe('name');
  });

  it('writes only the bookmark field and reports permission failures', async () => {
    render(<WorkspaceProvider><Controls /></WorkspaceProvider>);
    fireEvent.click(screen.getByText('Toggle'));
    await waitFor(() => expect(mock.update).toHaveBeenCalledWith({ collection: 'concepts', id: 'c' }, { isBookmarked: false }));
    mock.update.mockRejectedValueOnce(new Error('permission-denied'));
    await waitFor(() => fireEvent.click(screen.getByText('Toggle')));
    await waitFor(() => expect(mock.toastError).toHaveBeenCalledWith(expect.stringContaining('Could not update bookmark')));
  });

  it('searches descriptions, filters by type and opens a concept in its path', () => {
    const onNavigate = vi.fn();
    render(<WorkspaceProvider><WorkspaceHub view="search" onNavigate={onNavigate} onBack={vi.fn()} /></WorkspaceProvider>);
    fireEvent.change(screen.getByLabelText('Search titles and descriptions'), { target: { value: 'roots' } });
    fireEvent.change(screen.getByLabelText('Filter search results'), { target: { value: 'concept' } });
    fireEvent.click(screen.getByText('Quadratic'));
    expect(onNavigate).toHaveBeenCalledWith(expect.objectContaining({ id: 's' }), expect.objectContaining({ id: 't' }), expect.objectContaining({ id: 'c' }));
  });

  it('shows bookmark and recent views and can clear recent history', async () => {
    const { rerender } = render(<WorkspaceProvider><Controls /><WorkspaceHub view="bookmarks" onNavigate={vi.fn()} onBack={vi.fn()} /></WorkspaceProvider>);
    expect(screen.getByText('Quadratic')).toBeTruthy();
    fireEvent.click(screen.getByText('Open'));
    rerender(<WorkspaceProvider><Controls /><WorkspaceHub view="recent" onNavigate={vi.fn()} onBack={vi.fn()} /></WorkspaceProvider>);
    expect(screen.getByText('Quadratic')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Clear history' }));
    await waitFor(() => expect(screen.getByText(/Open a topic or concept/)).toBeTruthy());
  });
});
