// @vitest-environment jsdom
import React from 'react';
import 'fake-indexeddb/auto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { WorkspaceContext } from '../src/context/useWorkspace';
import ConceptStudyTools from '../src/components/Study/ConceptStudyTools';
import TopicPlanControl from '../src/components/Study/TopicPlanControl';
import StudyWorkspace from '../src/components/Study/StudyWorkspace';
import WorkspaceHub from '../src/components/Notes/WorkspaceHub';
import { listOfflineNotes, saveOfflineNote, deleteOfflineNote } from '../src/utils/offlineNotes';
import { isValidPlanDate, plannerGroup, validateFlashcard, validateTag } from '../src/utils/studyData';
import { updateStudyConcept, updateTopicPlan } from '../src/utils/studyOperations';

const mock = vi.hoisted(() => ({ docs: {}, writes: [], transaction: vi.fn() }));
vi.mock('../src/config/firebase', () => ({ db: {} }));
vi.mock('firebase/firestore', () => ({
  doc: (_db, collection, id) => ({ collection, id }),
  serverTimestamp: () => 'server-time',
  runTransaction: async (_db, callback) => mock.transaction(callback),
}));
const subject = { id: 's', title: 'Math' };
const topic = { id: 't', subjectId: 's', title: 'Algebra', studyDate: '2026-12-01' };
const concept = { id: 'c', title: 'Roots', topicId: 't', parentId: 't', parentType: 'topic', tags: ['Exam'], revisionStatus: 'revising', flashcards: [{ id: 'one', question: 'What?', answer: 'This.' }] };
const data = { subjects: [subject], topics: [topic], concepts: [concept] };
let value;
const setup = (component, extra = {}) => render(<WorkspaceContext.Provider value={{ ...value, ...extra }}>{component}</WorkspaceContext.Provider>);
beforeEach(() => {
  value = { data, sort: 'default', recent: [], loading: false, error: false, online: true, pendingStudy: {}, pendingBookmarks: {}, offlineNotes: [], performStudyUpdate: vi.fn().mockResolvedValue(true), saveSelectedOffline: vi.fn().mockResolvedValue(true), removeSelectedOffline: vi.fn().mockResolvedValue(true) };
  mock.writes = []; mock.docs = { 'concepts/c': { userId: 'u1', content: 'original', tags: ['Exam'], flashcards: [] }, 'topics/t': { userId: 'u1' } };
  mock.transaction.mockImplementation((callback) => callback({ get: async (ref) => ({ exists: () => !!mock.docs[`${ref.collection}/${ref.id}`], data: () => mock.docs[`${ref.collection}/${ref.id}`] }), update: (ref, patch) => mock.writes.push({ ref, patch }) }));
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

describe('study data and transactional updates', () => {
  it('validates tags, cards and calendar dates', () => {
    expect(validateTag('  Exam   prep ')).toBe('Exam prep');
    expect(() => validateTag('x'.repeat(25))).toThrow();
    expect(() => validateFlashcard('Q', ' ')).toThrow();
    expect(validateFlashcard(' Q ', ' A ')).toEqual({ question: 'Q', answer: 'A' });
    expect(isValidPlanDate('2026-02-29')).toBe(false);
    expect(isValidPlanDate('2024-02-29')).toBe(true);
    const now = new Date(2026, 11, 1, 23);
    expect(['2026-11-30', '2026-12-01', '2026-12-06', '2026-12-07'].map((date) => plannerGroup(date, now))).toEqual(['overdue', 'today', 'week', 'later']);
  });
  it('updates only study fields after checking ownership and current data', async () => {
    await updateStudyConcept('u1', 'c', { type: 'tag-add', value: ' Important ' });
    expect(mock.writes[0].patch).toEqual({ tags: ['Exam', 'Important'], updatedAt: 'server-time' });
    await expect(updateStudyConcept('u1', 'c', { type: 'tag-add', value: 'exam' })).rejects.toThrow('already exists');
    await expect(updateStudyConcept('other', 'c', { type: 'revision', value: 'revised' })).rejects.toThrow('permission');
    await updateStudyConcept('u1', 'c', { type: 'card-save', id: 'card', question: 'Q', answer: 'A' });
    expect(mock.writes[1].patch.flashcards).toEqual([{ id: 'card', question: 'Q', answer: 'A' }]);
    await expect(updateStudyConcept('u1', 'c', { type: 'card-save', id: 'gone', edit: true, question: 'Q', answer: 'A' })).rejects.toThrow('no longer exists');
    mock.docs['concepts/c'].flashcards = [{ id: 'card', question: 'New', answer: 'A' }];
    await expect(updateStudyConcept('u1', 'c', { type: 'card-save', id: 'card', edit: true, expected: { question: 'Old', answer: 'A' }, question: 'My edit', answer: 'A' })).rejects.toThrow('another device');
    await updateTopicPlan('u1', 't', '2026-12-01');
    expect(mock.writes[2].patch).toEqual({ studyDate: '2026-12-01', updatedAt: 'server-time' });
    await expect(updateTopicPlan('u1', 't', '2026-02-30')).rejects.toThrow('valid date');
  });
  it('rejects changes offline', async () => {
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
    await expect(updateStudyConcept('u1', 'c', { type: 'revision', value: 'revised' })).rejects.toThrow('internet');
    expect(mock.transaction).not.toHaveBeenCalled();
  });
});

describe('study interfaces', () => {
  it('offers status, tags and card creation without touching note editor', async () => {
    setup(<ConceptStudyTools concept={concept} subject={subject} topic={topic} />);
    fireEvent.click(screen.getByRole('button', { name: /study tools/i }));
    fireEvent.change(screen.getByLabelText('Revision status'), { target: { value: 'revised' } });
    expect(value.performStudyUpdate).toHaveBeenCalledWith('concept', 'c', { type: 'revision', value: 'revised' });
    fireEvent.change(screen.getByLabelText('New tag'), { target: { value: 'Important' } });
    fireEvent.click(screen.getByText('Add tag'));
    await waitFor(() => expect(screen.getByLabelText('New tag').value).toBe(''));
    fireEvent.change(screen.getByLabelText('Flashcard question'), { target: { value: 'Why?' } });
    fireEvent.change(screen.getByLabelText('Flashcard answer'), { target: { value: 'Because.' } });
    fireEvent.click(screen.getByText('Add flashcard'));
    await waitFor(() => expect(value.performStudyUpdate).toHaveBeenCalledWith('concept', 'c', expect.objectContaining({ type: 'card-save', question: 'Why?', answer: 'Because.' })));
  });
  it('plans a topic and filters concepts by tag', async () => {
    setup(<><TopicPlanControl topic={topic} /><WorkspaceHub view="search" onNavigate={vi.fn()} onBack={vi.fn()} /></>);
    fireEvent.click(screen.getByText('Planned: 2026-12-01'));
    fireEvent.change(screen.getByLabelText('Study date'), { target: { value: '2026-12-02' } });
    fireEvent.click(screen.getByText('Save date'));
    expect(value.performStudyUpdate).toHaveBeenCalledWith('topic', 't', '2026-12-02');
    fireEvent.change(screen.getByLabelText('Filter by tag'), { target: { value: 'Exam' } });
    expect(screen.getByText('Roots')).toBeTruthy();
    expect(screen.queryByText('Math')).toBeNull();
  });
  it('reviews a flashcard and navigates to its source', () => {
    const onNavigate = vi.fn();
    setup(<StudyWorkspace view="flashcards" onNavigate={onNavigate} onBack={vi.fn()} />);
    expect(screen.queryByText('This.')).toBeNull();
    fireEvent.click(screen.getByText('Show answer'));
    expect(screen.getByText('This.')).toBeTruthy();
    fireEvent.click(screen.getByText('Open concept'));
    expect(onNavigate).toHaveBeenCalledWith(expect.objectContaining({ id: 's' }), expect.objectContaining({ id: 't' }), expect.objectContaining({ id: 'c' }));
  });
  it('shows a local text snapshot, not HTML, and allows removal', () => {
    const note = { userId: 'u1', conceptId: 'c', title: 'Roots', subjectTitle: 'Math', topicTitle: 'Algebra', text: '<img src=x onerror=alert(1)>', savedAt: '2026-12-01T12:00:00Z' };
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    const remove = vi.fn();
    const { container } = setup(<StudyWorkspace view="offline" onBack={vi.fn()} />, { offlineNotes: [note], removeSelectedOffline: remove, online: false });
    fireEvent.click(screen.getByText('Roots'));
    expect(screen.getByText(note.text)).toBeTruthy();
    expect(container.querySelector('img')).toBeNull();
    fireEvent.click(screen.getByText('← All offline notes'));
    fireEvent.click(screen.getByLabelText('Remove offline copy of Roots'));
    expect(remove).toHaveBeenCalledWith('c');
  });
  it('groups planned topics by local date', () => {
    vi.useFakeTimers(); vi.setSystemTime(new Date(2026, 11, 1, 12));
    const navigate = vi.fn();
    setup(<StudyWorkspace view="planner" onNavigate={navigate} onBack={vi.fn()} />);
    expect(screen.getByText(/Today/)).toBeTruthy();
    fireEvent.click(screen.getByText('Algebra'));
    expect(navigate).toHaveBeenCalledWith(expect.objectContaining({ id: 's' }), expect.objectContaining({ id: 't' }));
    vi.useRealTimers();
  });
});

describe('offline storage', () => {
  it('isolates per-user snapshots and removes only the selected copy', async () => {
    const note = { userId: 'offline-u1', conceptId: 'same', text: 'one', savedAt: '2026-01-01' };
    await saveOfflineNote(note);
    await saveOfflineNote({ ...note, userId: 'offline-u2', text: 'two' });
    expect((await listOfflineNotes('offline-u1')).map((n) => n.text)).toEqual(['one']);
    await deleteOfflineNote('offline-u1', 'same');
    expect(await listOfflineNotes('offline-u1')).toEqual([]);
    expect((await listOfflineNotes('offline-u2')).map((n) => n.text)).toEqual(['two']);
    await deleteOfflineNote('offline-u2', 'same');
  });
});
