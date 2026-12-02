import { useMemo } from 'react';
import { FiArrowLeft } from 'react-icons/fi';
import { useWorkspace } from '../../context/useWorkspace';
import { findDisconnectedItems } from '../../utils/workspaceIntegrity';
import { useListPagination } from '../../hooks/useListPagination';
import Pagination from '../../hooks/Pagination';

export default function WorkspaceIntegrity({ onBack }) {
  const { data, loading, error, synced, online } = useWorkspace();
  const ready = online && !loading && !error && ['subjects', 'topics', 'concepts'].every((name) => synced?.[name]);
  const items = useMemo(() => ready ? findDisconnectedItems(data) : [], [data, ready]);
  const { currentPage, totalPages, totalItems, itemsPerPage, pageItems, setPage } = useListPagination(items);
  return <section className="space-y-4">
    <div className="flex items-center gap-3">
      <button type="button" onClick={onBack} aria-label="Back to subjects" className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600"><FiArrowLeft size={17} /></button>
      <h1 className="text-xl font-semibold text-slate-900">Review disconnected notes</h1>
    </div>
    <p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">This is a read-only check. Disconnected items may be valuable old data, not deleted notes. Nothing is deleted or changed. Review before deciding what to do.</p>
    {!ready ? <p role="status" className="text-sm text-slate-600">Connect to the internet and wait for all workspace data to sync before running this check.</p> : items.length === 0 ? <p className="text-sm text-slate-600">No disconnected topics or concepts found.</p> : <>
      <p className="text-sm text-slate-600">{items.length} item(s) need review. IDs are shown to help identify records safely.</p>
      <ul className="space-y-2">{pageItems.map((item) => <li key={`${item.type}:${item.id}`} className="rounded-lg border border-slate-200 bg-white p-3"><p className="break-words text-sm font-semibold text-slate-900">{item.title}</p><p className="mt-1 text-xs text-slate-600">{item.type} · {item.reason}</p><p className="mt-1 break-all text-xs text-slate-500">ID: {item.id}</p></li>)}</ul>
      <Pagination currentPage={currentPage} totalPages={totalPages} totalItems={totalItems} itemsPerPage={itemsPerPage} itemLabel="items" onPageChange={setPage} />
    </>}
  </section>;
}
