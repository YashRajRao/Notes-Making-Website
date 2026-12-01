export const SORT_OPTIONS = ['default', 'name', 'created', 'updated'];

export function timestampMillis(value) {
  if (!value) return null;
  if (typeof value.toMillis === 'function') return value.toMillis();
  if (typeof value.seconds === 'number') return value.seconds * 1000;
  if (value instanceof Date) return value.getTime();
  if (typeof value === 'number') return value;
  if (typeof value === 'string') { const time = Date.parse(value); return Number.isNaN(time) ? null : time; }
  return null;
}

// Keep existing order untouched for "default". Dated items with missing dates
// appear last; original order is retained for ties.
export function sortWorkspaceItems(items, sort = 'default') {
  if (sort === 'default' || !SORT_OPTIONS.includes(sort)) return [...items];
  const dateField = sort === 'created' ? 'createdAt' : 'updatedAt';
  return [...items].sort((a, b) => {
    if (sort === 'name') return (a.title || '').localeCompare(b.title || '', undefined, { sensitivity: 'base', numeric: true });
    const left = timestampMillis(a[dateField]);
    const right = timestampMillis(b[dateField]);
    if (left === null) return right === null ? 0 : 1;
    if (right === null) return -1;
    return right - left;
  });
}

// Flatten only reachable objects; never include private note contents in this index.
export function indexWorkspace(tree) {
  const results = [];
  for (const subject of tree) {
    results.push({ type: 'subject', subject, item: subject, path: [] });
    for (const topic of subject.topics) {
      results.push({ type: 'topic', subject, topic, item: topic, path: [subject.title] });
      const byId = new Map(topic.concepts.map((concept) => [concept.id, concept]));
      for (const concept of topic.concepts) {
        const parents = [];
        const visited = new Set([concept.id]);
        let parent = byId.get(concept.parentId);
        while (parent && !visited.has(parent.id)) {
          visited.add(parent.id);
          parents.unshift(parent.title);
          parent = byId.get(parent.parentId);
        }
        results.push({ type: 'concept', subject, topic, item: concept, path: [subject.title, topic.title, ...parents] });
      }
    }
  }
  return results;
}

export function matchesWorkspaceEntry(entry, query) {
  const words = query.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
  const text = [entry.item.title, entry.item.description, ...entry.path].filter(Boolean).join(' ').toLocaleLowerCase();
  return words.every((word) => text.includes(word));
}

export function addRecent(items, entry, limit = 20) {
  if (!entry?.subjectId || !entry?.topicId) return items;
  const kind = entry.conceptId ? 'concept' : 'topic';
  const id = entry.conceptId || entry.topicId;
  return [{ subjectId: entry.subjectId, topicId: entry.topicId, ...(entry.conceptId ? { conceptId: entry.conceptId } : {}) },
    ...items.filter((item) => (item.conceptId ? 'concept' : 'topic') !== kind || (item.conceptId || item.topicId) !== id),
  ].slice(0, limit);
}
