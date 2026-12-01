// @vitest-environment jsdom
import React from 'react';
import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import ConceptCard from '../src/components/Notes/ConceptCard';
import { WorkspaceContext } from '../src/context/useWorkspace';

vi.mock('../src/config/firebase', () => ({ db: {}, auth: {}, storage: {}, default: {} }));
vi.mock('../src/hooks/useConcepts', () => ({ useConcepts: () => ({ concepts: [], loading: false }) }));
afterEach(cleanup);

it('exposes a bookmark control and records a manually opened concept', () => {
  const bookmark = vi.fn(); const recent = vi.fn();
  const subject = { id: 's' }; const topic = { id: 't' };
  const concept = { id: 'c', title: 'Important note', parentType: 'topic', content: null };
  const value = { data: { concepts: [{ id: 'c', isBookmarked: true }] }, sort: 'default', recordRecent: recent, toggleBookmark: bookmark, pendingBookmarks: {} };
  render(<WorkspaceContext.Provider value={value}><ConceptCard subject={subject} topic={topic} concept={concept} /></WorkspaceContext.Provider>);
  const button = screen.getByRole('button', { name: 'Remove bookmark from Important note' });
  expect(button.getAttribute('aria-pressed')).toBe('true');
  fireEvent.click(button);
  expect(bookmark).toHaveBeenCalledWith(concept);
  fireEvent.click(screen.getByText('Important note'));
  expect(recent).toHaveBeenCalledWith(subject, topic, concept);
});
