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

it('keeps long unbroken titles and action controls in separate rows on narrow cards', () => {
  const title = 'VeryLongConceptName'.repeat(15);
  const onView = vi.fn();
  const concept = { id: 'long', title, parentType: 'topic', content: { content: 'Note' } };
  const value = { data: { concepts: [] }, sort: 'default', recordRecent: vi.fn(), toggleBookmark: vi.fn(), pendingBookmarks: {} };
  render(<WorkspaceContext.Provider value={value}><ConceptCard concept={concept} onView={onView} /></WorkspaceContext.Provider>);
  const heading = screen.getByRole('heading', { name: title });
  expect(heading.className).toContain('[overflow-wrap:anywhere]');
  const eye = screen.getByTitle('Read concept notes');
  expect(eye.parentElement.className).toContain('flex-wrap');
  expect(eye.parentElement.parentElement.className).toContain('flex-col');
  expect(eye.parentElement.parentElement.className).toContain('@xl/concept:flex-row');
  fireEvent.click(eye);
  expect(onView).toHaveBeenCalledWith(concept);
});
