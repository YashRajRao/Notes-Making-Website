export const REVISION_STATUSES = ['not_started', 'revising', 'revised'];
export const REVISION_LABELS = { not_started: 'Not started', revising: 'Revising', revised: 'Revised' };

export function validateTag(value) {
  const tag = String(value || '').trim().replace(/\s+/g, ' ');
  if (!tag || tag.length > 24) throw new Error('Tags must be between 1 and 24 characters.');
  return tag;
}
export function validateFlashcard(question, answer) {
  const q = String(question || '').trim();
  const a = String(answer || '').trim();
  if (!q || !a) throw new Error('Question and answer are required.');
  if (q.length > 500 || a.length > 2000) throw new Error('Question or answer is too long.');
  return { question: q, answer: a };
}
export function isValidPlanDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value || '')) return false;
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
}
export function localDateKey(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}
export function plannerGroup(date, now = new Date()) {
  if (!isValidPlanDate(date)) return null;
  const today = localDateKey(now);
  const end = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  end.setDate(end.getDate() + (7 - (end.getDay() || 7)));
  if (date < today) return 'overdue';
  if (date === today) return 'today';
  if (date <= localDateKey(end)) return 'week';
  return 'later';
}
