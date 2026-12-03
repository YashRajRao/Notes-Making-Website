// @vitest-environment jsdom
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import ConceptForm from '../src/components/Notes/ConceptForm';
import ConceptViewer from '../src/components/Notes/ConceptViewer';
import SortSelect from '../src/components/Common/SortSelect';
import WorkspaceSidebar from '../src/components/Layout/WorkspaceSidebar';
import ConceptCard from '../src/components/Notes/ConceptCard';
import { WorkspaceContext } from '../src/context/useWorkspace';
import { sanitizeNoteHtml, convertNoteToEditorHtml, parseStructuredNoteBlocks } from '../src/utils/fileUtils';
import { EDITOR_SURFACE_CLASSES, getNoteTypographyClasses } from '../src/utils/noteStyles';

const useConceptsSpy = vi.fn(() => ({ concepts: [], loading: false }));

vi.mock('../src/config/firebase', () => ({ db: {}, auth: {}, storage: {}, default: {} }));
vi.mock('../src/context/AuthContext', () => ({
  useAuth: () => ({ currentUser: { uid: 'u1', email: 'test@example.com' }, logout: vi.fn() }),
}));
vi.mock('../src/hooks/useUpload', () => ({
  useUpload: () => ({ uploadToCloudinary: vi.fn(), uploading: false, progress: 0 }),
}));
vi.mock('../src/hooks/useConcepts', () => ({
  useConcepts: (...args) => useConceptsSpy(...args),
}));
vi.mock('react-hot-toast', () => ({ default: { error: vi.fn(), success: vi.fn(), loading: vi.fn() } }));

beforeEach(() => {
  vi.clearAllMocks();
  document.execCommand = vi.fn();
  window.scrollTo = vi.fn();
  window.confirm = vi.fn(() => true);
});

afterEach(() => cleanup());

describe('editor to eye-button viewer fidelity', () => {
  it('never merges nested contentEditable divs/paragraphs onto the end of line 1', () => {
    // Classic Chrome contentEditable DOM when typing Line 1 then pressing Enter for Line 2
    const nestedDivHtml = 'Line 1 in editor<div>Line 2 below line 1</div>';
    const deeplyNestedHtml = '<div>First line<div>Second line</div></div>';

    expect(sanitizeNoteHtml(nestedDivHtml)).toBe('<p>Line 1 in editor</p><p>Line 2 below line 1</p>');
    expect(sanitizeNoteHtml(deeplyNestedHtml)).toBe('<p>First line</p><p>Second line</p>');

    const blocks = parseStructuredNoteBlocks(nestedDivHtml);
    expect(blocks.map((b) => b.plainText)).toEqual(['Line 1 in editor', 'Line 2 below line 1']);
  });

  it('preserves blank lines, multiple spaces, leading spaces, and nbsp from editor save to ConceptViewer', async () => {
    const onSubmit = vi.fn();
    const { container, unmount } = render(<ConceptForm onSubmit={onSubmit} onClose={vi.fn()} />);

    fireEvent.change(screen.getByPlaceholderText('e.g., Quadratic Formula, useState Hook'), {
      target: { value: 'Formatting Fidelity' },
    });

    const editor = container.querySelector('[contenteditable="true"]');
    expect(editor.className).toContain(EDITOR_SURFACE_CLASSES);

    editor.innerHTML =
      '<div>First line&nbsp;&nbsp;&nbsp;withalignedspaces<div><br></div><div>    Indented third line</div></div>';
    fireEvent.input(editor);
    fireEvent.click(screen.getByRole('button', { name: 'Create Concept' }));

    await waitFor(() => expect(onSubmit).toHaveBeenCalledOnce());
    const savedConcept = {
      id: 'c-fidelity',
      title: 'Formatting Fidelity',
      content: onSubmit.mock.calls[0][0].content,
    };
    unmount();

    const viewerRender = render(
      <ConceptViewer concept={savedConcept} isOpen onClose={vi.fn()} onEdit={vi.fn()} />
    );

    const paragraphs = viewerRender.container.querySelectorAll('p');
    expect(paragraphs).toHaveLength(3);
    expect(paragraphs[0].textContent).toBe('First line\u00A0\u00A0\u00A0withalignedspaces');
    expect(paragraphs[1].querySelector('br')).toBeTruthy();
    expect(paragraphs[2].textContent).toBe('    Indented third line');

    // Reader surface uses the exact shared md typography classes and max-w-4xl modal width
    const typographyClassSample = getNoteTypographyClasses('md').split(' ')[0];
    expect(viewerRender.container.innerHTML).toContain(typographyClassSample);
    expect(viewerRender.container.innerHTML).toContain('max-w-4xl');
  });

  it('preserves blank lines and leading indentation in plain-text conversion', () => {
    const html = convertNoteToEditorHtml('Line A\n\n    Line B with indent', { smartHeadings: false });
    expect(html).toBe('<p>Line A</p><p><br></p><p>    Line B with indent</p>');
  });
});

describe('compact custom SortSelect dropdown (main view & sidebar)', () => {
  it('renders a compact custom listbox instead of a native full-screen select', async () => {
    const setSort = vi.fn();
    const { container } = render(
      <WorkspaceContext.Provider value={{ sort: 'default', setSort }}>
        <SortSelect />
      </WorkspaceContext.Provider>
    );

    // Must not use a native <select> element
    expect(container.querySelector('select')).toBeNull();

    const trigger = screen.getByLabelText('Sort workspace');
    expect(trigger.textContent).toContain('Default order');
    fireEvent.click(trigger);

    const listbox = screen.getByRole('listbox', { name: 'Sort options' });
    const options = within(listbox).getAllByRole('option');
    expect(options.map((opt) => opt.textContent)).toEqual([
      'Default order',
      'Name A–Z',
      'Recently updated',
      'Recently created',
    ]);

    fireEvent.click(screen.getByRole('option', { name: 'Recently updated' }));
    expect(setSort).toHaveBeenCalledWith('updated');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    await waitFor(() => expect(screen.queryByRole('listbox', { name: 'Sort options' })).toBeNull());
  });

  it('works inside WorkspaceSidebar and Escape closes the sort menu before closing the sidebar', async () => {
    const onClose = vi.fn();
    const setSort = vi.fn();
    render(
      <WorkspaceContext.Provider value={{ sort: 'name', setSort }}>
        <WorkspaceSidebar
          open
          onClose={onClose}
          data={{ subjects: [], topics: [], concepts: [] }}
          loading={false}
          error={false}
          onNavigate={vi.fn()}
          onHome={vi.fn()}
          onViewChange={vi.fn()}
          selection={null}
          activeView="home"
        />
      </WorkspaceContext.Provider>
    );

    const trigger = screen.getByLabelText('Sort workspace');
    expect(trigger.textContent).toContain('Name A–Z');
    fireEvent.click(trigger);
    expect(screen.getByRole('listbox', { name: 'Sort options' })).toBeTruthy();

    // Escape closes the compact sort popup without closing the sidebar dialog
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(onClose).not.toHaveBeenCalled();
    await waitFor(() => expect(screen.queryByRole('listbox', { name: 'Sort options' })).toBeNull());
  });
});

describe('ConceptCard listener deduplication', () => {
  it('reuses the topic allConcepts pool instead of opening a per-card Firestore listener', () => {
    const rootConcept = { id: 'root', title: 'Root', parentType: 'topic', content: null };
    const childConcept = { id: 'child', title: 'Nested child', parentType: 'concept', parentId: 'root', content: null };

    render(
      <WorkspaceContext.Provider
        value={{
          data: { concepts: [rootConcept, childConcept] },
          sort: 'default',
          recordRecent: vi.fn(),
          toggleBookmark: vi.fn(),
          pendingBookmarks: {},
        }}
      >
        <ConceptCard concept={rootConcept} allConcepts={[rootConcept, childConcept]} />
      </WorkspaceContext.Provider>
    );

    // Passes null parentId to useConcepts so zero extra Firestore listeners are opened
    expect(useConceptsSpy).toHaveBeenCalledWith(null, 'concept');
    expect(screen.getByText('1 nested')).toBeTruthy();
  });
});
