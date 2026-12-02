import { useWorkspace } from '../../context/useWorkspace';

export default function SortSelect() {
  const { sort, setSort } = useWorkspace();
  return <label className="flex min-w-0 items-center gap-1.5 text-xs font-medium text-slate-500">
    <span>Sort</span>
    <select aria-label="Sort workspace" value={sort} onChange={(event) => setSort(event.target.value)} className="h-10 min-w-0 w-full max-w-40 sm:w-auto rounded-lg border border-slate-200 bg-white px-2 text-xs font-medium text-slate-700 outline-none focus-visible:ring-2 focus-visible:ring-slate-400">
      <option value="default">Default order</option>
      <option value="name">Name A–Z</option>
      <option value="updated">Recently updated</option>
      <option value="created">Recently created</option>
    </select>
  </label>;
}
