// @vitest-environment jsdom
import React from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import ConceptCard from '../src/components/Notes/ConceptCard';
vi.mock('../src/config/firebase', () => ({ db: {}, auth: {}, storage: {}, default: {} }));
vi.mock('../src/hooks/useConcepts', () => ({ useConcepts: () => ({ concepts: [], loading: false }) }));
vi.mock('../src/context/useWorkspace', () => ({ useWorkspace: () => ({ data: {}, sort: 'default', pendingBookmarks: {}, recordRecent: vi.fn(), toggleBookmark: vi.fn() }) }));
vi.mock('../src/components/Study/ConceptStudyTools', () => ({ default: () => null }));

afterEach(() => { cleanup(); vi.restoreAllMocks(); });

it('asks the user to acknowledge retained cloud files before deleting a concept', () => {
  const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false);
  const remove = vi.fn();
  render(<ConceptCard concept={{ id: 'c', title: 'Example' }} onDelete={remove} />);
  fireEvent.click(screen.getByTitle('Delete concept'));
  expect(confirm).toHaveBeenCalledWith(expect.stringMatching(/NOT deleted from Cloudinary/));
  expect(remove).not.toHaveBeenCalled();
  confirm.mockReturnValue(true);
  fireEvent.click(screen.getByTitle('Delete concept'));
  expect(remove).toHaveBeenCalledWith('c');
});
