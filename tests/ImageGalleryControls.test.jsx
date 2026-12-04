// @vitest-environment jsdom
import React from 'react';
import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import ImageGallery from '../src/components/Notes/ImageGallery';

vi.mock('../src/hooks/useUpload', () => ({ useUpload: () => ({ uploadToCloudinary: vi.fn(), uploading: false, progress: 0 }) }));
vi.mock('react-hot-toast', () => ({ default: { success: vi.fn(), error: vi.fn() } }));
afterEach(cleanup);

it('opens the compact URL control and adds an image with Enter without uploading', () => {
  const onImagesChange = vi.fn();
  render(<ImageGallery images={[]} onImagesChange={onImagesChange} />);
  const toggle = screen.getByRole('button', { name: 'Add URL' });
  expect(toggle.className).toContain('self-start');
  expect(toggle.getAttribute('aria-expanded')).toBe('false');
  fireEvent.click(toggle);
  expect(toggle.getAttribute('aria-expanded')).toBe('true');
  const input = screen.getByRole('textbox', { name: 'Image URL' });
  expect(document.getElementById(toggle.getAttribute('aria-controls')).contains(input)).toBe(true);
  fireEvent.change(input, { target: { value: 'example.com/photo.png' } });
  fireEvent.keyDown(input, { key: 'Enter' });
  expect(onImagesChange).toHaveBeenCalledWith([expect.objectContaining({ url: 'https://example.com/photo.png' })]);
  expect(toggle.getAttribute('aria-expanded')).toBe('false');
});

it('cancels the URL draft without changing existing images', () => {
  const onImagesChange = vi.fn();
  const onDraftChange = vi.fn();
  render(<ImageGallery images={[]} onImagesChange={onImagesChange} onDraftChange={onDraftChange} />);
  fireEvent.click(screen.getByRole('button', { name: 'Add URL' }));
  fireEvent.change(screen.getByRole('textbox', { name: 'Image URL' }), { target: { value: 'example.com/test.png' } });
  expect(onDraftChange).toHaveBeenLastCalledWith(true);
  fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
  expect(onDraftChange).toHaveBeenLastCalledWith(false);
  expect(onImagesChange).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('button', { name: 'Add URL' }));
  expect(screen.getByRole('textbox', { name: 'Image URL' }).value).toBe('');
});
