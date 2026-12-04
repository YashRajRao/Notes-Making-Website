// @vitest-environment jsdom
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import ConceptForm from '../src/components/Notes/ConceptForm';

const mocks = vi.hoisted(() => ({ upload: vi.fn(), error: vi.fn(), success: vi.fn() }));
vi.mock('../src/config/firebase', () => ({ db: {}, auth: {}, storage: {}, default: {} }));
vi.mock('../src/hooks/useUpload', () => ({ useUpload: () => ({ uploadToCloudinary: mocks.upload, uploading: false, progress: 0 }) }));
vi.mock('react-hot-toast', () => ({ default: { error: mocks.error, success: mocks.success } }));

beforeEach(() => { vi.clearAllMocks(); document.execCommand = vi.fn(); window.scrollTo = vi.fn(); window.confirm = vi.fn(() => false); });
afterEach(() => cleanup());
const fillTitle = (title = 'New concept') => fireEvent.change(screen.getByPlaceholderText('e.g., Quadratic Formula, useState Hook'), { target: { value: title } });
const save = () => fireEvent.click(screen.getByRole('button', { name: 'Create Concept' }));

describe('single-save concept editor', () => {
  it('shows the editor by default and saves a title-only concept', async () => {
    const onSubmit = vi.fn();
    render(<ConceptForm onSubmit={onSubmit} onClose={vi.fn()} />);
    expect(screen.getByText('Content Editor')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Add Content' })).toBeNull();
    fillTitle(); save();
    await waitFor(() => expect(onSubmit).toHaveBeenCalledOnce());
    expect(onSubmit.mock.calls[0][0]).toMatchObject({ title: 'New concept', content: null });
  });

  it('uses a full-width, touch-sized create action on small screens', () => {
    render(<ConceptForm onSubmit={vi.fn()} onClose={vi.fn()} />);
    const button = screen.getByRole('button', { name: 'Create Concept' });
    expect(button.className).toContain('w-full');
    expect(button.className).toContain('min-h-11');
    expect(button.className).not.toContain('flex-1');
  });

  it('saves visual notes and added attachments in one action, even after switching tabs', async () => {
    const onSubmit = vi.fn();
    const { container } = render(<ConceptForm onSubmit={onSubmit} onClose={vi.fn()} />);
    fillTitle();
    const editor = container.querySelector('[contenteditable="true"]');
    editor.innerHTML = '<p>Important study note</p>';
    fireEvent.input(editor);
    fireEvent.click(screen.getByRole('button', { name: 'Images' }));
    fireEvent.click(screen.getByTitle('Add by URL'));
    fireEvent.change(screen.getByPlaceholderText('Enter image URL...'), { target: { value: 'https://example.com/image.png' } });
    fireEvent.click(screen.getByRole('button', { name: 'Add', exact: true }));
    fireEvent.click(screen.getByRole('button', { name: 'Links' }));
    fireEvent.click(screen.getByRole('button', { name: '+ Add Link' }));
    fireEvent.change(screen.getByPlaceholderText('https://example.com'), { target: { value: 'https://example.com/reference' } });
    fireEvent.click(screen.getByRole('button', { name: 'Add Link', exact: true }));
    await waitFor(() => expect(mocks.success).toHaveBeenCalledWith('Link added successfully!'));
    fireEvent.click(screen.getByRole('button', { name: 'Code' }));
    fireEvent.click(screen.getByRole('button', { name: 'Add Snippet' }));
    fireEvent.change(screen.getByPlaceholderText('e.g., useState Hook Example'), { target: { value: 'Example' } });
    fireEvent.change(screen.getByPlaceholderText('Paste your code here...'), { target: { value: 'const x = 1;' } });
    fireEvent.click(screen.getAllByRole('button', { name: 'Add Snippet' }).at(-1));
    save();
    await waitFor(() => expect(onSubmit).toHaveBeenCalledOnce());
    const { content } = onSubmit.mock.calls[0][0];
    expect(content.content).toContain('Important study note');
    expect(content.images[0].url).toBe('https://example.com/image.png');
    expect(content.links[0].url).toBe('https://example.com/reference');
    expect(content.codeSnippets[0].code).toBe('const x = 1;');
  });

  it('preserves existing content on title-only edit', async () => {
    const onSubmit = vi.fn();
    const content = { content: '<p>Original</p>', images: [], files: [{ name: 'old.pdf', url: 'https://example.com/old.pdf' }], links: [], codeSnippets: [], metadata: { custom: 'keep' } };
    render(<ConceptForm concept={{ id: 'c1', title: 'Original', content }} onSubmit={onSubmit} onClose={vi.fn()} />);
    fillTitle('Updated');
    fireEvent.click(screen.getByRole('button', { name: 'Update Concept' }));
    await waitFor(() => expect(onSubmit).toHaveBeenCalledOnce());
    expect(onSubmit.mock.calls[0][0].content).toEqual(content);
  });

  it('prevents saving unfinished attachment drafts and warns on close', async () => {
    const onSubmit = vi.fn(); const onClose = vi.fn();
    render(<ConceptForm onSubmit={onSubmit} onClose={onClose} />);
    fillTitle();
    fireEvent.click(screen.getByRole('button', { name: 'Links' }));
    fireEvent.click(screen.getByRole('button', { name: '+ Add Link' }));
    fireEvent.change(screen.getByPlaceholderText('https://example.com'), { target: { value: 'https://example.com' } });
    fireEvent.click(screen.getByRole('button', { name: 'Editor' }));
    save();
    await waitFor(() => expect(mocks.error).toHaveBeenCalledWith(expect.stringContaining('unfinished')));
    expect(onSubmit).not.toHaveBeenCalled();
    fireEvent.click(screen.getByTitle('Close (Esc)'));
    expect(window.confirm).toHaveBeenCalled();
    expect(onClose).not.toHaveBeenCalled();
  });

  it('saves a plain-text draft and allows deleting previously saved content', async () => {
    const onSubmit = vi.fn();
    const content = { content: '<p>Original</p>', images: [], files: [], links: [], codeSnippets: [] };
    render(<ConceptForm concept={{ id: 'c1', title: 'Original', content }} onSubmit={onSubmit} onClose={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: 'Plain Text' }));
    const editor = screen.getByPlaceholderText(/Write or paste plain text/);
    fireEvent.change(editor, { target: { value: 'Updated plain text' } });
    fireEvent.click(screen.getByRole('button', { name: 'Update Concept' }));
    await waitFor(() => expect(onSubmit).toHaveBeenCalledOnce());
    expect(onSubmit.mock.calls[0][0].content.content).toContain('Updated plain text');
    onSubmit.mockClear();
    fireEvent.change(editor, { target: { value: '' } });
    fireEvent.click(screen.getByRole('button', { name: 'Update Concept' }));
    await waitFor(() => expect(onSubmit).toHaveBeenCalledOnce());
    expect(onSubmit.mock.calls[0][0].content).toBeNull();
  });

  it('keeps the single submit action available in the fullscreen editor', async () => {
    const onSubmit = vi.fn();
    render(<ConceptForm onSubmit={onSubmit} onClose={vi.fn()} />);
    fillTitle();
    fireEvent.click(screen.getByTitle('Expand Editor'));
    const buttons = screen.getAllByRole('button', { name: 'Create Concept' });
    fireEvent.click(buttons.at(-1));
    await waitFor(() => expect(onSubmit).toHaveBeenCalledOnce());
    expect(onSubmit.mock.calls[0][0].title).toBe('New concept');
  });

  it('keeps the draft after a failed save', async () => {
    const onSubmit = vi.fn().mockRejectedValue(new Error('Network failed'));
    const { container } = render(<ConceptForm onSubmit={onSubmit} onClose={vi.fn()} />);
    fillTitle();
    const editor = container.querySelector('[contenteditable="true"]');
    editor.innerHTML = '<p>Do not lose this</p>';
    fireEvent.input(editor);
    save();
    await waitFor(() => expect(mocks.error).toHaveBeenCalledWith('Network failed'));
    expect(screen.getByPlaceholderText('e.g., Quadratic Formula, useState Hook').value).toBe('New concept');
    expect(editor.innerHTML).toContain('Do not lose this');
  });

  it('blocks save until a file upload completes and retains it after tab changes', async () => {
    let finish;
    mocks.upload.mockImplementation(() => new Promise((resolve) => { finish = resolve; }));
    const onSubmit = vi.fn();
    const { container } = render(<ConceptForm onSubmit={onSubmit} onClose={vi.fn()} />);
    fillTitle();
    fireEvent.click(screen.getByRole('button', { name: 'Files' }));
    const input = container.querySelector('input[type="file"][accept*="application/pdf"]');
    fireEvent.change(input, { target: { files: [new File(['document'], 'notes.pdf', { type: 'application/pdf' })] } });
    await waitFor(() => expect(mocks.upload).toHaveBeenCalledOnce());
    expect(screen.getByRole('button', { name: 'Create Concept' }).disabled).toBe(true);
    fireEvent.click(screen.getByRole('button', { name: 'Editor' }));
    finish({ url: 'https://example.com/notes.pdf', publicId: 'id', managedAssetId: 'managed-id', bytes: 8, format: 'pdf' });
    await waitFor(() => expect(screen.getByRole('button', { name: 'Create Concept' }).disabled).toBe(false));
    save();
    await waitFor(() => expect(onSubmit).toHaveBeenCalledOnce());
    expect(onSubmit.mock.calls[0][0].content.files[0].name).toBe('notes.pdf');
    expect(onSubmit.mock.calls[0][0].content.files[0].managedAssetId).toBe('managed-id');
  });
  it('warns that removing an uploaded file from a draft does not remove the cloud copy', async () => {
    const file = { name: 'saved.pdf', publicId: 'notes-app/file', url: 'https://res.cloudinary.com/sample/raw/upload/file.pdf' };
    render(<ConceptForm concept={{ id: 'c', title: 'Example', content: { content: '', images: [], files: [file], links: [], codeSnippets: [] } }} onSubmit={vi.fn()} onClose={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: /^Files/ }));
    fireEvent.click(screen.getByTitle('Remove'));
    expect(mocks.error).toHaveBeenCalledWith(expect.stringContaining('cloud file is not deleted'));
  });

});

it.each([false, true])('jumps to the create/update actions without saving (%s)', (editing) => {
  const onSubmit = vi.fn();
  const { container } = render(<ConceptForm concept={editing ? { id: 'c', title: 'Existing' } : undefined} onSubmit={onSubmit} onClose={vi.fn()} />);
  // The modal's scroll surface owns the form; the editor has its own scroll area.
  const formSurface = container.querySelector('form').parentElement;
  formSurface.scrollTo = vi.fn();
  fireEvent.click(screen.getByRole('button', { name: editing ? 'Jump to Update Concept' : 'Jump to Create Concept' }));
  expect(formSurface.scrollTo).toHaveBeenCalledWith({ top: formSurface.scrollHeight, behavior: 'smooth' });
  expect(document.activeElement.getAttribute('aria-label')).toBe('Concept save actions');
  expect(onSubmit).not.toHaveBeenCalled();
});
