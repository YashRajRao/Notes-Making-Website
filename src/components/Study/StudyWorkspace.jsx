import { useEffect, useMemo, useState } from 'react';
import { FiArrowLeft, FiCalendar, FiChevronLeft, FiChevronRight, FiTrash2 } from 'react-icons/fi';
import { useWorkspace } from '../../context/useWorkspace';
import { buildWorkspaceTree } from '../../utils/workspaceTree';
import { plannerGroup } from '../../utils/studyData';
import Pagination from '../../hooks/Pagination';
import { useListPagination } from '../../hooks/useListPagination';

const titles = { planner: 'Study planner', flashcards: 'Flashcard review', offline: 'Offline notes' };
const buttonClass = 'rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50';

function Planner({ tree, onNavigate }) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => { const timer = window.setInterval(() => setNow(new Date()), 60000); return () => window.clearInterval(timer); }, []);
  const groups = { overdue: [], today: [], week: [], later: [] };
  for (const subject of tree) for (const topic of subject.topics) {
    const group = plannerGroup(topic.studyDate, now);
    if (group) groups[group].push({ subject, topic });
  }
  for (const group of Object.values(groups)) group.sort((a, b) => a.topic.studyDate.localeCompare(b.topic.studyDate));
  const labels = { overdue: 'Overdue', today: 'Today', week: 'This week', later: 'Upcoming' };
  const allItems = Object.entries(groups).flatMap(([group, items]) => items.map((item) => ({ ...item, group })));
  const { currentPage, totalPages, totalItems, itemsPerPage, pageItems, setPage } = useListPagination(allItems);
  const pageGroups = Object.fromEntries(Object.keys(groups).map((group) => [group, pageItems.filter((item) => item.group === group)]));
  return <div className="space-y-4"><p className="text-xs text-slate-500">Dates use your device’s local calendar. Open a topic and choose “Plan study” to add or change a date. This planner does not send reminders.</p>
    {Object.entries(groups).every(([, values]) => !values.length) && <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">No planned topics yet.</div>}
    {Object.entries(pageGroups).map(([group, items]) => items.length > 0 && <div key={group}><h2 className="mb-2 text-sm font-semibold text-slate-700">{labels[group]} <span className="text-slate-400">({groups[group].length})</span></h2><div className="space-y-2">{items.map(({ subject, topic }) => <button key={topic.id} type="button" onClick={() => onNavigate(subject, topic)} className="flex w-full items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 text-left hover:bg-slate-50"><FiCalendar className="shrink-0 text-slate-400" size={17} /><span className="min-w-0 flex-1"><span className="block break-words text-sm font-semibold text-slate-900">{topic.title}</span><span className="block text-xs text-slate-500">{subject.title}</span></span><span className="shrink-0 text-xs text-slate-500">{topic.studyDate}</span></button>)}</div></div>)}
    <Pagination currentPage={currentPage} totalPages={totalPages} totalItems={totalItems} itemsPerPage={itemsPerPage} itemLabel="planned topics" onPageChange={setPage} />
  </div>;
}

function Flashcards({ tree, onNavigate }) {
  const cards = useMemo(() => tree.flatMap((subject) => subject.topics.flatMap((topic) => topic.concepts.flatMap((concept) => (Array.isArray(concept.flashcards) ? concept.flashcards : []).filter((card) => card && typeof card.id === 'string' && card.question && card.answer).map((card) => ({ subject, topic, concept, card }))))), [tree]);
  const [index, setIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const current = cards[Math.min(index, Math.max(cards.length - 1, 0))];
  useEffect(() => { setShowAnswer(false); }, [current?.concept.id, current?.card.id]);
  if (!current) return <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">No flashcards yet. Open a concept’s Study tools and write a question and answer.</div>;
  const go = (next) => { setIndex(next); setShowAnswer(false); };
  const page = Math.min(index, cards.length - 1);
  return <div className="mx-auto max-w-2xl space-y-4"><p className="text-xs text-slate-500">{current.subject.title} / {current.topic.title} / {current.concept.title}</p>
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8"><p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Question {page + 1} of {cards.length}</p><p className="mt-4 whitespace-pre-wrap break-words text-lg font-semibold text-slate-900">{current.card.question}</p>{showAnswer ? <div className="mt-6 rounded-xl bg-slate-50 p-4"><p className="text-xs font-semibold text-slate-500">Answer</p><p className="mt-2 whitespace-pre-wrap break-words text-sm text-slate-900">{current.card.answer}</p></div> : <button type="button" onClick={() => setShowAnswer(true)} className="mt-6 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white">Show answer</button>}</div>
    <div className="flex flex-wrap items-center justify-between gap-2"><button type="button" className={buttonClass} disabled={page === 0} onClick={() => go(page - 1)}><FiChevronLeft className="inline" /> Previous</button><button type="button" className={buttonClass} onClick={() => onNavigate(current.subject, current.topic, current.concept)}>Open concept</button><button type="button" className={buttonClass} disabled={page >= cards.length - 1} onClick={() => go(page + 1)}>Next <FiChevronRight className="inline" /></button></div>
  </div>;
}

function OfflineNotes() {
  const { offlineNotes = [], offlineError = '', removeSelectedOffline = async () => false, online = true } = useWorkspace();
  const [selectedId, setSelectedId] = useState(null);
  const selected = offlineNotes.find((note) => note.conceptId === selectedId);
  const { currentPage, totalPages, totalItems, itemsPerPage, pageItems, setPage } = useListPagination(offlineNotes);
  return <div className="space-y-4"><div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs leading-relaxed text-slate-600">{online ? 'Offline copies are optional and stored only on this device.' : 'You are offline. Previously saved text copies are available below.'} They are read-only, not encrypted by this app, and do not include images, files or links. Sign in online at least once and keep your session signed in. Refresh a copy manually while online; changes never sync automatically.</div>
    {offlineError && <p role="alert" className="text-sm text-red-700">{offlineError}</p>}
    {!offlineError && !offlineNotes.length && <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">No offline copies. While online, open a concept’s Study tools and select “Save text offline”.</div>}
    {selected ? <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-6"><button type="button" onClick={() => setSelectedId(null)} className="mb-4 text-xs font-medium text-slate-600 underline">← All offline notes</button><h2 className="break-words text-lg font-semibold text-slate-900">{selected.title}</h2><p className="mt-1 text-xs text-slate-500">{selected.subjectTitle} / {selected.topicTitle} · Saved {new Date(selected.savedAt).toLocaleString()}</p><p className="mt-5 whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-700">{selected.text}</p></div> : <div className="space-y-2">{pageItems.map((note) => <div key={note.conceptId} className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white p-2"><button type="button" onClick={() => setSelectedId(note.conceptId)} className="min-w-0 flex-1 rounded-lg p-2 text-left hover:bg-slate-50"><span className="block break-words text-sm font-semibold text-slate-900">{note.title}</span><span className="block text-xs text-slate-500">{note.subjectTitle} / {note.topicTitle} · {new Date(note.savedAt).toLocaleDateString()}</span></button><button type="button" onClick={() => { if (window.confirm('Remove this offline copy from this device? The online note will not be deleted.')) removeSelectedOffline(note.conceptId); }} aria-label={`Remove offline copy of ${note.title}`} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"><FiTrash2 size={16} /></button></div>)}</div>}
    {!selected && <Pagination currentPage={currentPage} totalPages={totalPages} totalItems={totalItems} itemsPerPage={itemsPerPage} itemLabel="offline notes" onPageChange={setPage} />}
  </div>;
}

export default function StudyWorkspace({ view, onBack, onNavigate }) {
  const { data = {}, sort = 'default', loading, error } = useWorkspace();
  const tree = useMemo(() => buildWorkspaceTree(data, sort), [data, sort]);
  return <section className="space-y-5"><div className="flex items-center gap-3"><button type="button" onClick={onBack} aria-label="Back to subjects" className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-100"><FiArrowLeft size={17} /></button><h1 className="text-xl font-semibold text-slate-900">{titles[view]}</h1></div>
    {view !== 'offline' && loading && <p role="status" className="text-sm text-slate-500">Loading workspace...</p>}
    {view !== 'offline' && error && <p role="alert" className="text-sm text-red-700">Some study data could not be loaded. Check your connection or permissions.</p>}
    {view === 'offline' ? <OfflineNotes /> : view === 'planner' ? <Planner tree={tree} onNavigate={onNavigate} /> : <Flashcards tree={tree} onNavigate={onNavigate} />}
  </section>;
}
