import { useEffect, useState } from 'react';
import { FiCalendar } from 'react-icons/fi';
import { useWorkspace } from '../../context/useWorkspace';

export default function TopicPlanControl({ topic, disabled = false }) {
  const { data = {}, performStudyUpdate = async () => false, pendingStudy = {}, online = true } = useWorkspace();
  const current = data.topics?.find((item) => item.id === topic.id) || topic;
  const [open, setOpen] = useState(false);
  const [date, setDate] = useState(current.studyDate || '');
  const busy = disabled || !online || !!pendingStudy[`topic:${topic.id}`];
  useEffect(() => { setDate(current.studyDate || ''); }, [current.studyDate]);
  const save = async (value) => { if (await performStudyUpdate('topic', topic.id, value)) setOpen(false); };
  return <div className="mt-3" onClick={(event) => event.stopPropagation()}>
    <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="inline-flex min-h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-700 hover:bg-slate-100"><FiCalendar size={13} />{current.studyDate ? `Planned: ${current.studyDate}` : 'Plan study'}</button>
    {open && <div className="mt-2 flex flex-wrap items-end gap-2 rounded-lg border border-slate-200 bg-slate-50 p-3"><label className="text-xs font-medium text-slate-700">Study date<input type="date" value={date} onChange={(event) => setDate(event.target.value)} className="mt-1 block min-h-9 rounded-lg border border-slate-200 bg-white px-2 text-xs" /></label><button type="button" onClick={() => save(date)} disabled={busy || !date} className="rounded-lg bg-slate-900 px-3 py-2 text-xs text-white disabled:opacity-50">Save date</button>{current.studyDate && <button type="button" onClick={() => save('')} disabled={busy} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 disabled:opacity-50">Remove date</button>}{!online && <p className="w-full text-xs text-slate-500">Connect to edit your planner.</p>}</div>}
  </div>;
}
