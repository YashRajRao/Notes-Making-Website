import { useState } from 'react';
import { FiBookOpen, FiChevronDown, FiChevronUp, FiDownload, FiTag, FiX } from 'react-icons/fi';
import { useWorkspace } from '../../context/useWorkspace';
import { REVISION_LABELS, REVISION_STATUSES } from '../../utils/studyData';
import Pagination from '../../hooks/Pagination';
import { useListPagination } from '../../hooks/useListPagination';

export default function ConceptStudyTools({ concept, subject, topic, disabled = false }) {
  const { data = {}, performStudyUpdate = async () => false, pendingStudy = {}, online = true, offlineNotes = [], saveSelectedOffline = async () => false } = useWorkspace();
  const current = data.concepts?.find((item) => item.id === concept.id) || concept;
  const status = REVISION_STATUSES.includes(current.revisionStatus) ? current.revisionStatus : 'not_started';
  const tags = Array.isArray(current.tags) ? current.tags.filter((tag) => typeof tag === 'string') : [];
  const cards = Array.isArray(current.flashcards) ? current.flashcards.filter((card) => card && typeof card.id === 'string' && typeof card.question === 'string' && typeof card.answer === 'string') : [];
  const { currentPage, totalPages, totalItems, itemsPerPage, pageItems, setPage } = useListPagination(cards);
  const pending = disabled || !!pendingStudy[`concept:${concept.id}`];
  const savedOffline = offlineNotes.some((note) => note.conceptId === concept.id);
  const [open, setOpen] = useState(false);
  const [tag, setTag] = useState('');
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editingOriginal, setEditingOriginal] = useState(null);
  const [savingOffline, setSavingOffline] = useState(false);
  const draft = !!(tag.trim() || question.trim() || answer.trim());
  const toggle = () => { if (open && draft && !window.confirm('Discard unfinished study details?')) return; setOpen(!open); if (open) { setTag(''); setQuestion(''); setAnswer(''); setEditingId(null); setEditingOriginal(null); } };
  const addTag = async () => { if (await performStudyUpdate('concept', concept.id, { type: 'tag-add', value: tag })) setTag(''); };
  const saveCard = async () => {
    const id = editingId || globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    if (await performStudyUpdate('concept', concept.id, { type: 'card-save', id, edit: !!editingId, expected: editingOriginal, question, answer })) { setQuestion(''); setAnswer(''); setEditingId(null); setEditingOriginal(null); }
  };
  const saveOffline = async () => {
    if (!window.confirm('Save a read-only text copy on this device? It is not encrypted by the app; images, files and links need internet. Avoid shared devices.')) return;
    setSavingOffline(true);
    try { await saveSelectedOffline(subject, topic, concept); } finally { setSavingOffline(false); }
  };
  return <div className="mt-3 border-t border-slate-100 pt-3" onClick={(event) => event.stopPropagation()}>
    <div className="flex flex-wrap items-center gap-2">
      <button type="button" onClick={toggle} aria-expanded={open} className="inline-flex min-h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-100"><FiBookOpen size={13} /> Study tools {open ? <FiChevronUp size={13} /> : <FiChevronDown size={13} />}</button>
      <span className="rounded-md bg-slate-100 px-2 py-1 text-[11px] text-slate-600">{REVISION_LABELS[status]}</span>
      {tags.map((item) => <span key={item} className="rounded-md bg-slate-100 px-2 py-1 text-[11px] text-slate-600">#{item}</span>)}
      {cards.length > 0 && <span className="text-[11px] text-slate-500">{cards.length} flashcard{cards.length === 1 ? '' : 's'}</span>}
    </div>
    {open && <div className="mt-3 space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-3 sm:p-4">
      {!online && <p role="status" className="text-xs text-slate-500">Study changes and refreshing offline copies require internet.</p>}
      <label className="block text-xs font-semibold text-slate-700">Revision status
        <select value={status} disabled={pending || !online} onChange={(event) => performStudyUpdate('concept', concept.id, { type: 'revision', value: event.target.value })} className="mt-1.5 block min-h-9 w-full rounded-lg border border-slate-200 bg-white px-2 text-sm text-slate-700 sm:w-auto">{REVISION_STATUSES.map((item) => <option key={item} value={item}>{REVISION_LABELS[item]}</option>)}</select>
      </label>
      <div><h4 className="flex items-center gap-1.5 text-xs font-semibold text-slate-700"><FiTag size={13} /> Tags</h4>
        <div className="mt-2 flex flex-wrap gap-1.5">{tags.map((item) => <span key={item} className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-xs text-slate-700">{item}<button type="button" disabled={pending || !online} onClick={() => performStudyUpdate('concept', concept.id, { type: 'tag-remove', value: item })} aria-label={`Remove tag ${item}`} className="rounded p-0.5 hover:bg-slate-100 disabled:opacity-50"><FiX size={12} /></button></span>)}</div>
        <div className="mt-2 flex gap-2"><input value={tag} maxLength={24} onChange={(event) => setTag(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') { event.preventDefault(); addTag(); } }} aria-label="New tag" placeholder="Important, Exam..." className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs text-slate-900" /><button type="button" onClick={addTag} disabled={pending || !online || !tag.trim()} className="rounded-lg bg-slate-900 px-3 py-2 text-xs text-white disabled:opacity-50">Add tag</button></div>
      </div>
      <div><h4 className="text-xs font-semibold text-slate-700">Flashcards <span className="font-normal text-slate-500">(write questions and answers from your notes)</span></h4>
        <div className="mt-2 space-y-2">{pageItems.map((card) => <div key={card.id} className="rounded-lg border border-slate-200 bg-white p-2.5"><p className="break-words text-xs font-semibold text-slate-900">{card.question}</p><p className="mt-1 whitespace-pre-wrap break-words text-xs text-slate-500">{card.answer}</p><div className="mt-2 flex gap-3"><button type="button" disabled={pending || !online} onClick={() => { setEditingId(card.id); setEditingOriginal({ question: card.question, answer: card.answer }); setQuestion(card.question); setAnswer(card.answer); }} className="text-xs text-slate-700 underline">Edit</button><button type="button" disabled={pending || !online} onClick={() => { if (window.confirm('Delete this flashcard?')) performStudyUpdate('concept', concept.id, { type: 'card-delete', id: card.id, expected: { question: card.question, answer: card.answer } }); }} className="text-xs text-red-600 underline">Delete</button></div></div>)}</div>
        <Pagination currentPage={currentPage} totalPages={totalPages} totalItems={totalItems} itemsPerPage={itemsPerPage} itemLabel="flashcards" onPageChange={setPage} />
        <div className="mt-2 space-y-2"><input value={question} onChange={(event) => setQuestion(event.target.value)} maxLength={500} aria-label="Flashcard question" placeholder="Question" className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs text-slate-900" /><textarea value={answer} onChange={(event) => setAnswer(event.target.value)} maxLength={2000} aria-label="Flashcard answer" placeholder="Answer" rows={2} className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs text-slate-900" /><div className="flex flex-wrap gap-2"><button type="button" onClick={saveCard} disabled={pending || !online || !question.trim() || !answer.trim()} className="rounded-lg bg-slate-900 px-3 py-2 text-xs text-white disabled:opacity-50">{editingId ? 'Update flashcard' : 'Add flashcard'}</button>{editingId && <button type="button" onClick={() => { setEditingId(null); setEditingOriginal(null); setQuestion(''); setAnswer(''); }} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700">Cancel edit</button>}</div></div>
      </div>
      <div className="border-t border-slate-200 pt-3"><button type="button" onClick={saveOffline} disabled={pending || !online || savingOffline} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50"><FiDownload size={14} />{savingOffline ? 'Saving...' : savedOffline ? 'Refresh offline copy' : 'Save text offline'}</button><p className="mt-1.5 text-[11px] text-slate-500">Optional, read-only text on this device. Refresh manually after changes.</p></div>
    </div>}
  </div>;
}
