import { createElement } from 'react';
import { FiArrowLeft, FiBook, FiLayers, FiFolder } from 'react-icons/fi';

export default function WorkspaceAnalytics({ data, loading, error, onBack }) {
  const cards = [
    { label: 'Subjects', count: data.subjects?.length, Icon: FiFolder },
    { label: 'Topics', count: data.topics?.length, Icon: FiBook },
    { label: 'Concepts', count: data.concepts?.length, Icon: FiLayers },
  ];
  return <section className="space-y-5">
    <div className="flex items-center gap-3"><button type="button" onClick={onBack} aria-label="Back to subjects" className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-100"><FiArrowLeft size={17} /></button><div><h1 className="text-xl font-semibold text-slate-900">Workspace analytics</h1><p className="text-xs text-slate-500">A count of everything in your workspace.</p></div></div>
    {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">Some counts could not be loaded. Check your connection and try again.</p>}
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">{cards.map(({ label, count, Icon }) => <div key={label} className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs"><div className="flex items-center justify-between text-sm font-medium text-slate-500"><span>{label}</span>{createElement(Icon, { size: 17 })}</div><p className="mt-3 text-3xl font-semibold tabular-nums text-slate-900">{count ?? (loading ? '…' : '—')}</p></div>)}</div>
  </section>;
}
