// @vitest-environment jsdom
import React from 'react';
import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import ConceptViewer from '../src/components/Notes/ConceptViewer';

vi.mock('../src/config/firebase', () => ({ db: {}, auth: {}, storage: {}, default: {} }));
vi.mock('react-hot-toast', () => ({ default: { success: vi.fn(), error: vi.fn() } }));
import toast from 'react-hot-toast';
afterEach(() => { cleanup(); vi.unstubAllGlobals(); vi.restoreAllMocks(); vi.clearAllMocks(); });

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


it('copies the entire note as readable text next to the reader controls', async () => {
  const writeText = vi.fn().mockResolvedValue(undefined);
  vi.stubGlobal('navigator', { clipboard: { writeText } });
  const ending = 'Last paragraph. '.repeat(300);
  const concept = { id: 'c', title: 'Concept', content: {
    content: `<h1>Heading</h1><p>Hello <strong>world</strong> &amp; everyone</p><ul><li>First</li><li>Second</li></ul><pre><code>const x = 1;\nconsole.log(x);</code></pre><p>${ending}</p>`,
  } };
  render(<ConceptViewer concept={concept} isOpen onClose={vi.fn()} />);
  const copy = screen.getByRole('button', { name: 'Copy all' });
  expect(copy.parentElement.parentElement.contains(screen.getByRole('button', { name: 'A+' }))).toBe(true);
  fireEvent.click(copy);
  await waitFor(() => expect(screen.getByRole('button', { name: 'Copied!' })).toBeTruthy());
  expect(writeText).toHaveBeenCalledWith(`Heading\nHello world & everyone\nFirst\nSecond\nconst x = 1;\nconsole.log(x);\n${ending.trim()}`);
  expect(toast.success).toHaveBeenCalledOnce();
});

it.each(['rejected', 'unavailable'])('reports %s clipboard access without showing success', async (mode) => {
  vi.stubGlobal('navigator', mode === 'rejected'
    ? { clipboard: { writeText: vi.fn().mockRejectedValue(new Error('Denied')) } }
    : {});
  render(<ConceptViewer concept={{ id: 'c', content: { content: 'Plain notes' } }} isOpen onClose={vi.fn()} />);
  fireEvent.click(screen.getByRole('button', { name: 'Copy all' }));
  await waitFor(() => expect(toast.error).toHaveBeenCalledOnce());
  expect(toast.success).not.toHaveBeenCalled();
  expect(screen.queryByRole('button', { name: 'Copied!' })).toBeNull();
});

it('resets copy feedback and copies fresh content when the concept changes', async () => {
  const writeText = vi.fn().mockResolvedValue(undefined);
  vi.stubGlobal('navigator', { clipboard: { writeText } });
  const props = { isOpen: true, onClose: vi.fn() };
  const { rerender } = render(<ConceptViewer {...props} concept={{ id: 'a', content: { content: 'First note' } }} />);
  fireEvent.click(screen.getByRole('button', { name: 'Copy all' }));
  await screen.findByRole('button', { name: 'Copied!' });
  rerender(<ConceptViewer {...props} concept={{ id: 'b', content: { content: 'नया note\nComplete text' } }} />);
  fireEvent.click(screen.getByRole('button', { name: 'Copy all' }));
  await waitFor(() => expect(writeText).toHaveBeenLastCalledWith('नया note\nComplete text'));
});

it('places the jump shortcut below Copy all and reaches the end without closing', () => {
  const onClose = vi.fn();
  const { container } = render(<ConceptViewer concept={{ id: 'c', title: 'LongTitle'.repeat(40), content: { content: 'Long note' } }} isOpen onClose={onClose} />);
  const copy = screen.getByRole('button', { name: 'Copy all' });
  const jump = screen.getByRole('button', { name: 'Jump to bottom' });
  expect(copy.parentElement).toBe(jump.parentElement);
  expect(copy.parentElement.className).toContain('flex-col');
  const scrollSurface = container.querySelector('.overflow-y-auto');
  scrollSurface.scrollTo = vi.fn();
  fireEvent.click(jump);
  expect(scrollSurface.scrollTo).toHaveBeenCalledWith({ top: scrollSurface.scrollHeight, behavior: 'smooth' });
  expect(document.activeElement.getAttribute('aria-label')).toBe('End of concept content');
  expect(onClose).not.toHaveBeenCalled();
});

it('keeps the jump icon outside scrolling content and available on attachment-only concepts', () => {
  const { container } = render(<ConceptViewer concept={{ id: 'images-only', title: 'Images', content: { images: [{ url: 'https://example.com/image.png', caption: 'Example' }] } }} isOpen onClose={vi.fn()} />);
  const jump = screen.getByRole('button', { name: 'Jump to bottom' });
  expect(container.querySelector('.overflow-y-auto').contains(jump)).toBe(false);
  expect(jump.textContent).toBe('');
  expect(screen.queryByRole('button', { name: 'Copy all' })).toBeNull();
});
