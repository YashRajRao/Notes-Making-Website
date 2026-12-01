// @vitest-environment jsdom
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { WorkspaceContext } from '../src/context/useWorkspace';
import WorkspaceHub from '../src/components/Notes/WorkspaceHub';
import StudyWorkspace from '../src/components/Study/StudyWorkspace';
import ConceptStudyTools from '../src/components/Study/ConceptStudyTools';

const subject = { id: 's', title: 'Subject' };
const topic = { id: 't', title: 'Topic', subjectId: 's' };
const concepts = Array.from({ length: 23 }, (_, i) => ({ id: `c${i}`, title: `Concept ${String(i).padStart(2, '0')}`, topicId: 't', parentId: 't', parentType: 'topic', order: i, isBookmarked: true, tags: [i < 12 ? 'Exam' : 'Other'] }));
const recent = concepts.slice(0, 20).map((item) => ({ subjectId: 's', topicId: 't', conceptId: item.id }));
let value;
const hub = (view, provider = value, onNavigate = vi.fn()) => <WorkspaceContext.Provider value={provider}><WorkspaceHub view={view} onBack={vi.fn()} onNavigate={onNavigate} /></WorkspaceContext.Provider>;
const study = (view, provider = value, onNavigate = vi.fn()) => <WorkspaceContext.Provider value={provider}><StudyWorkspace view={view} onBack={vi.fn()} onNavigate={onNavigate} /></WorkspaceContext.Provider>;
const currentPage = () => screen.getByRole('navigation').querySelector('[aria-current="page"]')?.getAttribute('aria-label');
beforeEach(() => { value = { data: { subjects: [subject], topics: [topic], concepts }, sort: 'default', setSort: vi.fn(), recent, clearRecent: vi.fn(), toggleBookmark: vi.fn(), pendingBookmarks: {}, pendingStudy: {}, online: true, offlineNotes: [], performStudyUpdate: vi.fn().mockResolvedValue(true) }; });
afterEach(() => { cleanup(); vi.useRealTimers(); });

describe('paginated workspace lists', () => {
  it('pages bookmarks in groups of 10 and preserves navigation and bookmark actions', () => {
    const navigate = vi.fn();
    render(hub('bookmarks', value, navigate));
    expect(screen.getAllByRole('button', { name: /^Remove bookmark from/ })).toHaveLength(10);
    expect(screen.getByText('Concept 00')).toBeTruthy();
    expect(screen.queryByText('Concept 10')).toBeNull();
    expect(screen.getByText('23')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Next page' }));
    expect(currentPage()).toBe('Page 2');
    expect(screen.getAllByRole('button', { name: /^Remove bookmark from/ })).toHaveLength(10);
    fireEvent.click(screen.getByText('Concept 12'));
    expect(navigate).toHaveBeenCalledWith(expect.objectContaining({ id: 's' }), expect.objectContaining({ id: 't' }), expect.objectContaining({ id: 'c12' }));
    fireEvent.click(screen.getByRole('button', { name: 'Remove bookmark from Concept 12' }));
    expect(value.toggleBookmark).toHaveBeenCalledWith(expect.objectContaining({ id: 'c12' }));
    fireEvent.click(screen.getByRole('button', { name: 'Last page' }));
    expect(screen.getAllByRole('button', { name: /^Remove bookmark from/ })).toHaveLength(3);
    expect(screen.getByRole('button', { name: 'Next page' }).disabled).toBe(true);
  });
  it('clamps to the last valid page after bookmark deletion, even when items later grow', () => {
    const { rerender } = render(hub('bookmarks'));
    fireEvent.click(screen.getByRole('button', { name: 'Page 3' }));
    rerender(hub('bookmarks', { ...value, data: { ...value.data, concepts: concepts.slice(0, 11) } }));
    expect(currentPage()).toBe('Page 2');
    expect(screen.getByText('Concept 10')).toBeTruthy();
    rerender(hub('bookmarks'));
    expect(currentPage()).toBe('Page 2');
  });
  it('paginates recent entries in existing recent order and keeps clear history', () => {
    render(hub('recent'));
    expect(screen.getAllByRole('button', { name: /^Remove bookmark from/ })).toHaveLength(10);
    fireEvent.click(screen.getByRole('button', { name: 'Page 2' }));
    expect(screen.getByText('Concept 10')).toBeTruthy();
    expect(screen.queryByText('Concept 00')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Clear history' }));
    expect(value.clearRecent).toHaveBeenCalled();
  });
  it('searches and filters the whole dataset, resets page on filter and sort changes', () => {
    const { rerender } = render(hub('search'));
    fireEvent.change(screen.getByLabelText('Filter search results'), { target: { value: 'concept' } });
    fireEvent.click(screen.getByRole('button', { name: 'Page 3' }));
    fireEvent.change(screen.getByLabelText('Search titles and descriptions'), { target: { value: 'Concept 01' } });
    expect(screen.getByText('Concept 01')).toBeTruthy();
    expect(screen.queryByText('Concept 20')).toBeNull();
    fireEvent.change(screen.getByLabelText('Search titles and descriptions'), { target: { value: '' } });
    fireEvent.click(screen.getByRole('button', { name: 'Page 3' }));
    fireEvent.change(screen.getByLabelText('Filter by tag'), { target: { value: 'Exam' } });
    expect(currentPage()).toBe('Page 1');
    expect(screen.getAllByRole('button', { name: /^Remove bookmark from/ })).toHaveLength(10);
    fireEvent.click(screen.getByRole('button', { name: 'Page 2' }));
    expect(screen.getByText('Concept 10')).toBeTruthy();
    rerender(hub('search', { ...value, sort: 'name' }));
    expect(currentPage()).toBe('Page 1');
  });
  it('shows no controls for a single page and retains empty state', () => {
    render(hub('bookmarks', { ...value, data: { ...value.data, concepts: [] } }));
    expect(screen.getByText(/No bookmarks yet/)).toBeTruthy();
    expect(screen.queryByRole('navigation')).toBeNull();
  });
});

describe('paginated study lists', () => {
  it('limits planner to 10 topics total across date groups, retaining group counts and navigation', () => {
    vi.useFakeTimers(); vi.setSystemTime(new Date(2026, 11, 1, 12));
    const topics = Array.from({ length: 13 }, (_, i) => ({ id: `t${i}`, subjectId: 's', title: `Planned ${i}`, order: i, studyDate: i < 6 ? '2026-12-01' : '2026-12-02' }));
    const navigate = vi.fn();
    render(study('planner', { ...value, data: { subjects: [subject], topics, concepts: [] } }, navigate));
    expect(screen.getAllByText(/^Planned \d+$/)).toHaveLength(10);
    expect(screen.getByText('Today').parentElement.textContent).toContain('(6)');
    expect(screen.getByText('This week').parentElement.textContent).toContain('(7)');
    fireEvent.click(screen.getByRole('button', { name: 'Page 2' }));
    expect(screen.getAllByText(/^Planned \d+$/)).toHaveLength(3);
    fireEvent.click(screen.getByText('Planned 12'));
    expect(navigate).toHaveBeenCalledWith(expect.objectContaining({ id: 's' }), expect.objectContaining({ id: 't12' }));
  });
  it('keeps the page when opening an offline note and clamps on removal', () => {
    const notes = Array.from({ length: 11 }, (_, i) => ({ conceptId: `c${i}`, title: `Offline ${i}`, subjectTitle: 'S', topicTitle: 'T', text: 'saved text', savedAt: '2026-12-01T12:00:00Z' }));
    const { rerender } = render(study('offline', { ...value, offlineNotes: notes }));
    expect(screen.getAllByLabelText(/^Remove offline copy/)).toHaveLength(10);
    fireEvent.click(screen.getByRole('button', { name: 'Page 2' }));
    fireEvent.click(screen.getByText('Offline 10'));
    expect(screen.getByText('saved text')).toBeTruthy();
    fireEvent.click(screen.getByText('← All offline notes'));
    expect(currentPage()).toBe('Page 2');
    rerender(study('offline', { ...value, offlineNotes: notes.slice(0, 10) }));
    expect(screen.getAllByLabelText(/^Remove offline copy/)).toHaveLength(10);
    expect(screen.queryByRole('navigation')).toBeNull();
  });
  it('paginates concept flashcard management without losing the edit draft', () => {
    const cards = Array.from({ length: 11 }, (_, i) => ({ id: `f${i}`, question: `Question ${i}`, answer: `Answer ${i}` }));
    const item = { ...concepts[0], flashcards: cards };
    const provider = { ...value, data: { ...value.data, concepts: [item] } };
    render(<WorkspaceContext.Provider value={provider}><ConceptStudyTools concept={item} subject={subject} topic={topic} /></WorkspaceContext.Provider>);
    fireEvent.click(screen.getByRole('button', { name: /study tools/i }));
    expect(screen.getAllByText(/^Question \d+$/)).toHaveLength(10);
    fireEvent.click(screen.getByRole('button', { name: 'Page 2' }));
    expect(screen.getByText('Question 10')).toBeTruthy();
    fireEvent.click(screen.getByText('Edit'));
    fireEvent.click(screen.getByRole('button', { name: 'Page 1' }));
    expect(screen.getByLabelText('Flashcard question').value).toBe('Question 10');
    const nav = screen.getByRole('navigation');
    expect(within(nav).getByRole('button', { name: 'Page 1' }).getAttribute('aria-current')).toBe('page');
  });
});
