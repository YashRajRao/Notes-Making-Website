import { useEffect, useMemo, useState } from 'react';
import { FiArrowLeft, FiBookmark, FiClock, FiSearch, FiX } from 'react-icons/fi';
import { useWorkspace } from '../../context/useWorkspace';
import { buildWorkspaceTree } from '../../utils/workspaceTree';
import { indexWorkspace, matchesWorkspaceEntry, sortWorkspaceItems } from '../../utils/workspaceFeatures';
import SortSelect from '../Common/SortSelect';
import Pagination from '../../hooks/Pagination';
import { useListPagination } from '../../hooks/useListPagination';

const labels = { search: 'Search workspace', recent: 'Recently opened', bookmarks: 'Bookmarked concepts' };

export default function WorkspaceHub({ view, onNavigate, onBack }) {
  const { data, loading, error, sort, recent, clearRecent, toggleBookmark, pendingBookmarks } = useWorkspace();
  const [query, setQuery] = useState('');
  const [type, setType] = useState('all');
  const [tag, setTag] = useState('');
  const tree = useMemo(() => buildWorkspaceTree(data, sort), [data, sort]);
  const index = useMemo(() => indexWorkspace(tree), [tree]);
  const tags = useMemo(() => [...new Set(index.flatMap((entry) => entry.type === 'concept' && Array.isArray(entry.item.tags) ? entry.item.tags.filter((item) => typeof item === 'string') : []))].sort((a, b) => a.localeCompare(b)), [index]);
  const entries = useMemo(() => {
    if (view === 'recent') {
      const lookup = new Map(index.filter((entry) => entry.type !== 'subject').map((entry) => [`${entry.type}:${entry.item.id}`, entry]));
      return recent.map((item) => lookup.get(item.conceptId ? `concept:${item.conceptId}` : `topic:${item.topicId}`)).filter(Boolean);
    }
    let result = index.filter((entry) => view === 'bookmarks' ? entry.type === 'concept' && entry.item.isBookmarked : (type === 'all' || entry.type === type) && (!tag || (entry.type === 'concept' && Array.isArray(entry.item.tags) && entry.item.tags.includes(tag))) && matchesWorkspaceEntry(entry, query));
    if (sort !== 'default') {
      const sorted = sortWorkspaceItems(result.map((entry) => ({ ...entry.item, entry })), sort);
      result = sorted.map((item) => item.entry);
    }
    return result;
  }, [view, recent, index, type, query, sort, tag]);
  const { currentPage, totalPages, totalItems, itemsPerPage, pageItems, setPage } = useListPagination(entries);
  useEffect(() => { setPage(1); }, [view, query, type, tag, sort, setPage]);
  const noText = view === 'bookmarks' ? 'No bookmarks yet. Use the bookmark icon on any concept to save it here.' : view === 'recent' ? 'Open a topic or concept to find it here. Recent items stay on this device.' : 'No matches found. Try a different search or filter.';

  return <section className="space-y-4">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-3"><button type="button" onClick={onBack} aria-label="Back to subjects" className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-100"><FiArrowLeft size={17} /></button><div><h1 className="text-xl font-semibold text-slate-900">{labels[view]}</h1><p className="text-xs text-slate-500">{view === 'recent' ? 'Recent activity is stored only on this device.' : view === 'bookmarks' ? 'Your saved concepts across your account.' : 'Find subjects, topics and concepts by title or description.'}</p></div></div>
      {view === 'recent' ? <button type="button" onClick={clearRecent} disabled={!recent.length} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600 hover:bg-slate-100 disabled:opacity-50">Clear history</button> : <SortSelect align="right" />}
    </div>
    {view === 'search' && <div className="flex flex-col gap-2 sm:flex-row"><div className="relative flex-1"><FiSearch size={16} className="absolute left-3 top-3 text-slate-400" /><input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search titles and descriptions..." aria-label="Search titles and descriptions" className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-10 pr-9 text-sm outline-none focus:border-slate-700" />{query && <button type="button" aria-label="Clear search" onClick={() => setQuery('')} className="absolute right-2 top-2 rounded p-1 text-slate-500"><FiX size={16} /></button>}</div><select value={type} onChange={(event) => setType(event.target.value)} aria-label="Filter search results" className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700"><option value="all">All types</option><option value="subject">Subjects</option><option value="topic">Topics</option><option value="concept">Concepts</option></select><select value={tag} onChange={(event) => setTag(event.target.value)} aria-label="Filter by tag" className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700"><option value="">All tags</option>{tags.map((item) => <option key={item} value={item}>{item}</option>)}</select></div>}
    {loading && <p role="status" className="text-sm text-slate-500">Loading workspace...</p>}
    {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">Some workspace data could not be loaded. Check your connection or permissions.</p>}
    {!loading && !error && !entries.length && <div className="rounded-xl border border-slate-200 bg-white px-5 py-12 text-center text-sm text-slate-500">{noText}</div>}
    <div className="space-y-2">{pageItems.map((entry) => <div key={`${entry.type}:${entry.item.id}`} className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white p-2 shadow-2xs">
      <button type="button" onClick={() => onNavigate(entry.subject, entry.topic, entry.type === 'concept' ? entry.item : undefined)} className="flex min-w-0 flex-1 items-start gap-3 rounded-lg p-2 text-left hover:bg-slate-50">
        <span className="mt-0.5 rounded-lg bg-slate-100 p-2 text-slate-600">{entry.type === 'concept' ? <FiBookmark size={15} /> : entry.type === 'topic' ? <FiClock size={15} /> : <FiSearch size={15} />}</span>
        <span className="min-w-0 flex-1"><span className="block break-words text-sm font-semibold text-slate-900">{entry.item.title || 'Untitled'}</span><span className="mt-0.5 block break-words text-xs text-slate-500">{[...entry.path, entry.type].filter(Boolean).join(' / ')}</span>{entry.item.description && <span className="mt-1 block line-clamp-2 break-words text-xs text-slate-500">{entry.item.description}</span>}</span>
      </button>
      {entry.type === 'concept' && <button type="button" onClick={() => toggleBookmark(entry.item)} disabled={!!pendingBookmarks[entry.item.id]} aria-label={`${entry.item.isBookmarked ? 'Remove bookmark from' : 'Bookmark'} ${entry.item.title}`} aria-pressed={!!entry.item.isBookmarked} className="rounded-lg p-2.5 text-slate-600 hover:bg-slate-100 disabled:opacity-50"><FiBookmark size={17} fill={entry.item.isBookmarked ? 'currentColor' : 'none'} /></button>}
    </div>)}</div>
    <Pagination currentPage={currentPage} totalPages={totalPages} totalItems={totalItems} itemsPerPage={itemsPerPage} itemLabel="results" onPageChange={setPage} />
  </section>;
}
