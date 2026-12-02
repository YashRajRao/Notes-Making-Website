// Pure planning helpers. This module is deployed with the functions and is also
// testable without a Firebase project.
import { inspectAssets } from './managedAssets.js';

// Root existence/ownership is verified separately by the caller. A job is
// planned only after a server-enforced account lock prevents concurrent writes.
export function planDeletion({ kind, id, root, topics, concepts }) {
  if (!['subject', 'topic', 'concept'].includes(kind) || !id || !root) throw new Error('Invalid deletion target.');
  const selectedTopics = kind === 'subject' ? topics.filter((t) => t.data.subjectId === id) : kind === 'topic' ? topics.filter((t) => t.id === id) : [];
  const topicIds = new Set(selectedTopics.map((topic) => topic.id));
  const byId = new Map(concepts.map((concept) => [concept.id, concept]));
  const children = new Map();
  for (const concept of concepts) {
    if (concept.data.parentId && (concept.data.parentType === 'concept' || !concept.data.parentType)) {
      const list = children.get(concept.data.parentId) || [];
      list.push(concept.id);
      children.set(concept.data.parentId, list);
    }
  }
  const pending = kind === 'concept' ? [id] : concepts.filter((c) => topicIds.has(c.data.topicId) || (c.data.parentType === 'topic' && topicIds.has(c.data.parentId))).map((c) => c.id);
  const selectedIds = new Set();
  while (pending.length) {
    const target = pending.pop();
    if (selectedIds.has(target) || !byId.has(target)) continue;
    selectedIds.add(target);
    pending.push(...(children.get(target) || []));
  }
  if ((kind === 'topic' && !topicIds.has(id)) || (kind === 'concept' && !selectedIds.has(id))) throw new Error('Deletion target changed; retry.');
  const selectedConcepts = [...selectedIds].map((conceptId) => byId.get(conceptId));
  // Conflicting legacy links are not proof of ownership by either topic.
  // Pause for review instead of silently deleting potentially unrelated data.
  const ambiguous = selectedConcepts.some(({ data }) => {
    if (!data.topicId) return false;
    if (data.parentType === 'topic' && data.parentId) return data.parentId !== data.topicId;
    if (data.parentType === 'concept') {
      const parent = byId.get(data.parentId)?.data;
      return !!(parent?.topicId && parent.topicId !== data.topicId);
    }
    return false;
  });
  if (ambiguous) {
    const error = new Error('Conflicting topic links need review. Nothing was deleted.');
    error.code = 'ambiguous-hierarchy';
    throw error;
  }
  const assets = inspectAssets([root, ...selectedTopics.map((t) => t.data), ...selectedConcepts.map((c) => c.data)]);
  // Plans are persisted before the first delete, so retries never rediscover a
  // partial hierarchy. Keep the target itself until the last batch.
  const items = selectedConcepts.filter((c) => kind !== 'concept' || c.id !== id).map((c) => ({ collection: 'concepts', id: c.id }));
  items.push(...selectedTopics.filter((t) => kind !== 'topic' || t.id !== id).map((t) => ({ collection: 'topics', id: t.id })));
  items.push({ collection: `${kind}s`, id });
  return { items, assets };
}

export function buildDeletionPlan(input) { return planDeletion(input).items; }

export function paginatePlan(items, pageSize = 150) {
  const pages = [];
  for (let i = 0; i < items.length; i += pageSize) pages.push(items.slice(i, i + pageSize));
  return pages;
}

export function findAffectedSubject(kind, root, topics, concepts) {
  if (kind === 'subject') return null;
  if (kind === 'topic') return root.subjectId || null;
  const byId = new Map(concepts.map((item) => [item.id, item.data]));
  const byTopic = new Map(topics.map((item) => [item.id, item.data]));
  let current = root;
  const seen = new Set();
  while (current) {
    const topicId = current.topicId || (current.parentType === 'topic' ? current.parentId : null);
    if (topicId && byTopic.has(topicId)) return byTopic.get(topicId).subjectId || null;
    if (!current.parentId || seen.has(current.parentId)) break;
    seen.add(current.parentId);
    current = byId.get(current.parentId);
  }
  return null;
}

export function subjectStatistics(subjectId, topics, concepts) {
  const belonging = topics.filter((topic) => topic.data.subjectId === subjectId);
  const topicIds = new Set(belonging.map((topic) => topic.id));
  const children = new Map();
  for (const concept of concepts) {
    if (concept.data.parentId && (concept.data.parentType === 'concept' || !concept.data.parentType)) {
      const list = children.get(concept.data.parentId) || [];
      list.push(concept.id);
      children.set(concept.data.parentId, list);
    }
  }
  const ids = new Set();
  const queue = concepts.filter((c) => topicIds.has(c.data.topicId) || (c.data.parentType === 'topic' && topicIds.has(c.data.parentId))).map((c) => c.id);
  while (queue.length) {
    const id = queue.pop();
    if (ids.has(id)) continue;
    ids.add(id);
    queue.push(...(children.get(id) || []));
  }
  return { totalTopics: belonging.length, completedTopics: belonging.filter((t) => t.data.status === 'completed').length, totalConcepts: ids.size };
}
