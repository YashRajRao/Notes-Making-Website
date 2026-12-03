import { useEffect, useMemo, useRef, useState, createElement } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { FiBarChart2, FiBook, FiChevronDown, FiChevronRight, FiHome, FiLayers, FiLogOut, FiSearch, FiUser, FiX, FiBookmark, FiClock, FiCalendar, FiBookOpen, FiDownload } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import { useWorkspace } from '../../context/useWorkspace';
import SortSelect from '../Common/SortSelect';
import { buildWorkspaceTree, buildConceptForest } from '../../utils/workspaceTree';

const matches = (title, search) => (title || '').toLowerCase().includes(search);

function ConceptBranch({ concept, childrenByParent, onSelect, selectedId, visited = new Set() }) {
  if (visited.has(concept.id)) return null;
  const nextVisited = new Set(visited).add(concept.id);
  const children = childrenByParent.get(concept.id) || [];
  return (
    <div>
      <button type="button" onClick={() => onSelect(concept)} aria-current={selectedId === concept.id ? 'true' : undefined}
        className={`w-full text-left rounded-md px-2 py-1.5 text-xs break-words hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-slate-900 ${selectedId === concept.id ? 'bg-slate-900 text-white hover:bg-slate-800' : 'text-slate-600'}`}>
        <span className="mr-2 text-slate-400">•</span>{concept.title || 'Untitled concept'}
      </button>
      {children.length > 0 && <div className="ml-3 border-l border-slate-200 pl-2">
        {children.map((child) => <ConceptBranch key={child.id} concept={child} childrenByParent={childrenByParent} onSelect={onSelect} selectedId={selectedId} visited={nextVisited} />)}
      </div>}
    </div>
  );
}

function TopicRow({ topic, subject, search, onNavigate, selection }) {
  const [expanded, setExpanded] = useState(false);
  const forest = useMemo(() => buildConceptForest(topic.concepts), [topic.concepts]);
  // A matching descendant keeps its ancestors visible in search results.
  const visibleIds = useMemo(() => {
    if (!search || matches(subject.title, search) || matches(topic.title, search)) return null;
    const ids = new Set();
    const byId = new Map(topic.concepts.map((item) => [item.id, item]));
    topic.concepts.filter((item) => matches(item.title, search)).forEach((item) => {
      let current = item;
      while (current && !ids.has(current.id)) {
        ids.add(current.id);
        current = byId.get(current.parentId);
      }
    });
    return ids;
  }, [topic, subject.title, search]);
  if (search && !matches(subject.title, search) && !matches(topic.title, search) && !visibleIds?.size) return null;
  const filteredChildren = visibleIds ? new Map([...forest.children].map(([id, items]) => [id, items.filter((item) => visibleIds.has(item.id))])) : forest.children;
  const roots = visibleIds ? forest.roots.filter((item) => visibleIds.has(item.id)) : forest.roots;
  const open = expanded || !!search;
  return <div>
    <div className="flex items-center gap-0.5">
      <button type="button" onClick={() => setExpanded(!expanded)} aria-expanded={open} aria-label={`${open ? 'Collapse' : 'Expand'} ${topic.title}`} className="p-1.5 rounded hover:bg-slate-100 text-slate-400">{open ? <FiChevronDown size={14} /> : <FiChevronRight size={14} />}</button>
      <button type="button" onClick={() => onNavigate(subject, topic)} aria-current={selection?.topicId === topic.id && !selection?.conceptId ? 'true' : undefined} className={`flex-1 text-left rounded-md px-2 py-1.5 text-xs font-medium break-words hover:bg-slate-100 ${selection?.topicId === topic.id && !selection?.conceptId ? 'bg-slate-900 text-white hover:bg-slate-800' : 'text-slate-700'}`}>{topic.title || 'Untitled topic'}</button>
    </div>
    {open && <div className="ml-4 pl-2 border-l border-slate-200">
      {roots.map((concept) => <ConceptBranch key={concept.id} concept={concept} childrenByParent={filteredChildren} selectedId={selection?.conceptId} onSelect={(selected) => onNavigate(subject, topic, selected)} />)}
      {topic.concepts.length === 0 && <p className="px-2 py-1.5 text-xs text-slate-400">No concepts yet</p>}
    </div>}
  </div>;
}

function SubjectRow({ subject, search, onNavigate, selection }) {
  const [expanded, setExpanded] = useState(false);
  const matching = !search || matches(subject.title, search) || subject.topics.some((topic) => matches(topic.title, search) || topic.concepts.some((concept) => matches(concept.title, search)));
  if (!matching) return null;
  const open = expanded || !!search;
  return <div>
    <div className="flex items-center gap-0.5">
      <button type="button" onClick={() => setExpanded(!expanded)} aria-expanded={open} aria-label={`${open ? 'Collapse' : 'Expand'} ${subject.title}`} className="p-1.5 rounded hover:bg-slate-100 text-slate-400">{open ? <FiChevronDown size={15} /> : <FiChevronRight size={15} />}</button>
      <button type="button" onClick={() => onNavigate(subject)} aria-current={selection?.subjectId === subject.id && !selection?.topicId ? 'true' : undefined} className={`flex flex-1 min-w-0 items-center gap-2 text-left rounded-md px-2 py-2 text-xs font-semibold hover:bg-slate-100 ${selection?.subjectId === subject.id && !selection?.topicId ? 'bg-slate-900 text-white hover:bg-slate-800' : 'text-slate-800'}`}><FiBook size={14} className="shrink-0" /><span className="break-words">{subject.title || 'Untitled subject'}</span></button>
    </div>
    {open && <div className="ml-4 pl-2 border-l border-slate-200 space-y-0.5">
      {subject.topics.length ? subject.topics.map((topic) => <TopicRow key={topic.id} topic={topic} subject={subject} search={search} onNavigate={onNavigate} selection={selection} />) : <p className="px-2 py-2 text-xs text-slate-400">No topics yet</p>}
    </div>}
  </div>;
}

export default function WorkspaceSidebar({ open, onClose, data, loading, error, onNavigate, onHome, onViewChange, selection, activeView }) {
  const { currentUser, logout } = useAuth();
  const { sort } = useWorkspace();
  const [search, setSearch] = useState('');
  const closeRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();
  const tree = useMemo(() => buildWorkspaceTree(data, sort), [data, sort]);
  const queryText = search.trim().toLowerCase();
  const hasMatches = tree.some((subject) => matches(subject.title, queryText) || subject.topics.some((topic) => matches(topic.title, queryText) || topic.concepts.some((concept) => matches(concept.title, queryText))));

  useEffect(() => {
    if (!open) return undefined;
    const previous = document.activeElement;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
      if (event.key === 'Tab') {
        const dialog = closeRef.current?.closest('[role="dialog"]');
        const focusable = dialog?.querySelectorAll('button:not(:disabled), input:not(:disabled), [href], [tabindex]:not([tabindex="-1"])');
        if (!focusable?.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => { document.body.style.overflow = originalOverflow; document.removeEventListener('keydown', onKeyDown); previous?.focus?.({ preventScroll: true }); };
  }, [open, onClose]);

  const navigate = (...args) => { onNavigate(...args); onClose(); };
  return <AnimatePresence>
    {open && <div className="fixed inset-0 z-[100]">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="absolute inset-0 bg-slate-950/50" />
      <motion.aside role="dialog" aria-modal="true" aria-labelledby="workspace-menu-title" initial={{ x: prefersReducedMotion ? 0 : '-100%' }} animate={{ x: 0 }} exit={{ x: prefersReducedMotion ? 0 : '-100%' }} transition={{ duration: prefersReducedMotion ? 0 : 0.22 }} className="absolute inset-y-0 left-0 flex w-[min(88vw,340px)] flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 p-4">
          <div className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-xl bg-slate-900 text-white"><FiLayers size={18} /></span><div><h2 id="workspace-menu-title" className="text-sm font-semibold text-slate-900">Your workspace</h2><p className="text-xs text-slate-500">Navigate your notes</p></div></div>
          <button ref={closeRef} type="button" onClick={onClose} aria-label="Close workspace menu" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"><FiX size={19} /></button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto p-3">
          <nav aria-label="Workspace navigation" className="space-y-1">
            <button type="button" onClick={() => { onHome(); onClose(); }} className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-slate-700 hover:bg-slate-100"><FiHome size={16} /> All subjects</button>
            {[
              { view: 'search', label: 'Global search', Icon: FiSearch },
              { view: 'recent', label: 'Recently opened', Icon: FiClock },
              { view: 'bookmarks', label: 'Bookmarks', Icon: FiBookmark },
              { view: 'analytics', label: 'Analytics', Icon: FiBarChart2 },
              { view: 'integrity', label: 'Review disconnected notes', Icon: FiLayers },
              { view: 'planner', label: 'Study planner', Icon: FiCalendar },
              { view: 'flashcards', label: 'Flashcards', Icon: FiBookOpen },
              { view: 'offline', label: 'Offline notes', Icon: FiDownload },
            ].map(({ view, label, Icon }) => <button key={view} type="button" onClick={() => { onViewChange(view); onClose(); }} aria-current={activeView === view ? 'page' : undefined} className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium hover:bg-slate-100 ${activeView === view ? 'bg-slate-100 text-slate-900' : 'text-slate-700'}`}>{createElement(Icon, { size: 16 })} {label}</button>)}
            <div className="px-3 pt-5 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">Subjects</div>
            <div className="px-2 pb-3"><SortSelect fullWidth /></div>
            <div className="relative mb-3"><FiSearch className="absolute left-3 top-3 text-slate-400" size={14} /><input value={search} onChange={(event) => setSearch(event.target.value)} aria-label="Search subjects, topics and concepts" placeholder="Search your workspace..." className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-xs outline-none focus:border-slate-600 focus:bg-white" /></div>
            {loading && <p className="px-3 py-2 text-xs text-slate-500" role="status">Loading workspace...</p>}
            {error && <p className="px-3 py-2 text-xs text-red-700" role="alert">Could not load all workspace data. Check your connection and try again.</p>}
            {!loading && !error && tree.length === 0 && <p className="px-3 py-2 text-xs text-slate-500">No subjects yet. Create one in your workspace.</p>}
            {!loading && !error && tree.length > 0 && !hasMatches && <p className="px-3 py-2 text-xs text-slate-500">No matches found.</p>}
            {tree.map((subject) => <SubjectRow key={subject.id} subject={subject} search={queryText} onNavigate={navigate} selection={selection} />)}
          </nav>
        </div>
        <div className="border-t border-slate-200 bg-slate-50 p-4">
          <div className="flex items-center gap-3"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-slate-900 text-white"><FiUser size={16} /></span><div className="min-w-0"><p className="truncate text-sm font-semibold text-slate-900">{currentUser?.displayName || currentUser?.email?.split('@')[0] || 'User'}</p><p className="truncate text-xs text-slate-500" title={currentUser?.email}>{currentUser?.email}</p></div></div>
          <button type="button" onClick={async () => { try { await logout(); onClose(); } catch { /* Auth context shows an error toast. */ } }} className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-900 hover:text-white"><FiLogOut size={14} /> Sign out</button>
        </div>
      </motion.aside>
    </div>}
  </AnimatePresence>;
}
