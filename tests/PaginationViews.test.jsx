// @vitest-environment jsdom
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import SubjectsView from '../src/components/Notes/SubjectsView';
import TopicsView from '../src/components/Notes/TopicsView';
import { WorkspaceContext } from '../src/context/useWorkspace';

const data = vi.hoisted(() => ({ subjects: [], topics: [] }));
vi.mock('../src/config/firebase', () => ({ db: {}, auth: {}, storage: {}, default: {} }));
vi.mock('../src/context/AuthContext', () => ({ useAuth: () => ({ currentUser: { uid: 'test' } }) }));
vi.mock('../src/hooks/useNestedNotes', () => ({ useNestedNotes: () => ({ subjects: data.subjects, loading: false }) }));
vi.mock('../src/hooks/useTopics', () => ({ useTopics: () => ({ topics: data.topics, loading: false, error: null }) }));
vi.mock('../src/components/Notes/SubjectCard', () => ({ default: ({ subject }) => <div data-testid="subject-card">{subject.title}</div> }));
vi.mock('../src/components/Notes/TopicCard', () => ({ default: ({ topic, navigationTarget }) => <div data-testid="topic-card">{topic.title}{navigationTarget?.conceptId && `: ${navigationTarget.conceptId}`}</div> }));
vi.mock('../src/components/Notes/SubjectForm', () => ({ default: () => null }));
vi.mock('../src/components/Notes/TopicForm', () => ({ default: () => null }));
vi.mock('../src/components/Notes/ConceptForm', () => ({ default: () => null }));
vi.mock('../src/components/Notes/ConceptViewer', () => ({ default: () => null }));
vi.mock('react-hot-toast', () => ({ default: { error: vi.fn(), success: vi.fn() } }));

beforeEach(() => {
  window.scrollTo = vi.fn();
  data.subjects = Array.from({ length: 7 }, (_, i) => ({ id: `s${i}`, title: `Subject ${i}`, statistics: {} }));
  data.topics = Array.from({ length: 5 }, (_, i) => ({ id: `t${i}`, subjectId: 's0', title: `Topic ${i}` }));
});
afterEach(cleanup);

describe('workspace pagination', () => {
  it('shows all three subject filters and switches between them', () => {
    render(<SubjectsView onSelectSubject={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: /all subjects/i }));
    expect(within(screen.getByRole('listbox', { name: 'Subject filters' })).getAllByRole('option').map((option) => option.textContent)).toEqual(['All Subjects', 'Favorites', 'Archived']);
    fireEvent.click(screen.getByRole('option', { name: /favorites/i }));
    expect(screen.getByRole('button', { name: /favorites/i })).toBeTruthy();
    expect(screen.getByLabelText('Sort workspace')).toBeTruthy();
  });

  it('shows three subjects per page, resets for search, and clamps after deletion', async () => {
    const { rerender } = render(<SubjectsView onSelectSubject={vi.fn()} />);
    expect(screen.getAllByTestId('subject-card')).toHaveLength(3);
    fireEvent.click(screen.getByRole('button', { name: 'Page 3' }));
    await waitFor(() => expect(screen.getAllByTestId('subject-card')).toHaveLength(1));
    data.subjects = data.subjects.slice(0, 4);
    rerender(<SubjectsView onSelectSubject={vi.fn()} />);
    await waitFor(() => expect(screen.getByRole('button', { name: 'Page 2' }).getAttribute('aria-current')).toBe('page'));
    await waitFor(() => expect(screen.getAllByTestId('subject-card')).toHaveLength(1));
    fireEvent.change(screen.getByPlaceholderText('Filter subjects by title or description...'), { target: { value: 'Subject 1' } });
    await waitFor(() => expect(screen.getAllByTestId('subject-card')).toHaveLength(1));
    expect(screen.getByTestId('subject-card').textContent).toBe('Subject 1');
  });

  it('opens sidebar targets on the correct page with a non-default sort', async () => {
    data.topics = [
      { id: 'z', subjectId: 's0', title: 'Zebra' }, { id: 'a', subjectId: 's0', title: 'Apple' },
      { id: 'b', subjectId: 's0', title: 'Banana' }, { id: 'c', subjectId: 's0', title: 'Coconut' },
      { id: 'd', subjectId: 's0', title: 'Date' },
    ];
    render(<WorkspaceContext.Provider value={{ sort: 'name', setSort: vi.fn(), recordRecent: vi.fn() }}><TopicsView subject={data.subjects[0]} onBack={vi.fn()} navigationTarget={{ topicId: 'z', conceptId: 'nested' }} /></WorkspaceContext.Provider>);
    await waitFor(() => expect(screen.getByTestId('topic-card').textContent).toBe('Zebra: nested'));
    expect(screen.getByRole('button', { name: 'Page 3' }).getAttribute('aria-current')).toBe('page');
  });

  it('shows two topics per page and opens a sidebar target on its correct page', async () => {
    const { rerender } = render(<TopicsView subject={data.subjects[0]} onBack={vi.fn()} />);
    expect(screen.getAllByTestId('topic-card')).toHaveLength(2);
    fireEvent.click(screen.getByRole('button', { name: 'Page 2' }));
    await waitFor(() => expect(screen.getAllByTestId('topic-card').map((el) => el.textContent)).toEqual(['Topic 2', 'Topic 3']));
    fireEvent.change(screen.getByPlaceholderText('Search topics by title or description...'), { target: { value: 'Topic 0' } });
    await waitFor(() => expect(screen.getAllByTestId('topic-card')).toHaveLength(1));
    rerender(<TopicsView subject={data.subjects[0]} onBack={vi.fn()} navigationTarget={{ topicId: 't4', conceptId: 'concept-4' }} />);
    await waitFor(() => expect(screen.getByTestId('topic-card').textContent).toBe('Topic 4: concept-4'));
    expect(screen.getByRole('button', { name: 'Page 3' }).getAttribute('aria-current')).toBe('page');
  });
});
