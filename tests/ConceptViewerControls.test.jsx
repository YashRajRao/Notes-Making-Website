// @vitest-environment jsdom
import React from 'react';
import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import ConceptViewer from '../src/components/Notes/ConceptViewer';

vi.mock('../src/config/firebase', () => ({ db: {}, auth: {}, storage: {}, default: {} }));
afterEach(cleanup);

it('keeps the top edit and close actions without duplicate footer buttons', () => {
  const onClose = vi.fn(); const onEdit = vi.fn();
  const concept = { id: 'c', title: 'Concept', content: { content: '<p>A note</p>' } };
  render(<ConceptViewer concept={concept} isOpen onClose={onClose} onEdit={onEdit} />);
  expect(screen.queryByRole('button', { name: 'Edit Content' })).toBeNull();
  expect(screen.getAllByTitle('Close')).toHaveLength(1);
  fireEvent.click(screen.getByTitle('Edit concept'));
  expect(onClose).toHaveBeenCalledOnce();
  expect(onEdit).toHaveBeenCalledWith(concept);
});

it('closes from the top button and still offers add content for an empty concept', () => {
  const onClose = vi.fn(); const onEdit = vi.fn();
  const concept = { id: 'c', title: 'Empty' };
  render(<ConceptViewer concept={concept} isOpen onClose={onClose} onEdit={onEdit} />);
  fireEvent.click(screen.getByTitle('Close'));
  expect(onClose).toHaveBeenCalledOnce();
  fireEvent.click(screen.getByRole('button', { name: 'Add Content' }));
  expect(onEdit).toHaveBeenCalledWith(concept);
});
