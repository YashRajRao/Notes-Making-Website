import { sortWorkspaceItems } from './workspaceFeatures.js';

const byOrder = (a, b) => (a.order || 0) - (b.order || 0) || (a.title || '').localeCompare(b.title || '');

// Older concepts may have no topicId. Follow their parent chain to the topic,
// without looping forever if old data contains a cycle.
export function buildWorkspaceTree({ subjects = [], topics = [], concepts = [] }, sort = 'default') {
  const topicsById = new Map(topics.map((topic) => [topic.id, topic]));
  const conceptsById = new Map(concepts.map((concept) => [concept.id, concept]));
  const grouped = new Map();
  for (const concept of concepts) {
    let current = concept;
    const seen = new Set();
    let topicId = null;
    while (current && !seen.has(current.id)) {
      seen.add(current.id);
      // A cached topicId alone must not resurrect a child whose parent was deleted.
      // Legacy root records without parent metadata may still use topicId.
      if (current.parentType === 'concept') {
        current = conceptsById.get(current.parentId);
        continue;
      }
      if (current.parentType === 'topic') {
        if (topicsById.has(current.parentId)) topicId = current.parentId;
        else if (!current.parentId && topicsById.has(current.topicId)) topicId = current.topicId;
        break;
      }
      if (topicsById.has(current.topicId)) { topicId = current.topicId; break; }
      current = conceptsById.get(current.parentId);
    }
    if (topicId) {
      if (!grouped.has(topicId)) grouped.set(topicId, []);
      grouped.get(topicId).push(concept);
    }
  }
  return sortWorkspaceItems([...subjects].sort(byOrder), sort).map((subject) => ({
    ...subject,
    topics: sortWorkspaceItems(topics.filter((topic) => topic.subjectId === subject.id).sort(byOrder), sort).map((topic) => {
      const list = (grouped.get(topic.id) || []).sort(byOrder);
      return { ...topic, concepts: sortWorkspaceItems(list, sort) };
    }),
  }));
}

// Promote orphans and disconnected cycles to roots so old malformed data is
// still visible. Traversal guards in the UI prevent cyclic data from looping.
export function buildConceptForest(concepts) {
  const children = new Map();
  const ids = new Set(concepts.map((concept) => concept.id));
  const roots = [];
  for (const concept of concepts) {
    if (concept.parentType !== 'concept' || !ids.has(concept.parentId)) {
      roots.push(concept);
    } else {
      if (!children.has(concept.parentId)) children.set(concept.parentId, []);
      children.get(concept.parentId).push(concept);
    }
  }
  const reached = new Set();
  const visit = (concept) => {
    if (reached.has(concept.id)) return;
    reached.add(concept.id);
    (children.get(concept.id) || []).forEach(visit);
  };
  roots.forEach(visit);
  concepts.forEach((concept) => {
    if (!reached.has(concept.id)) { roots.push(concept); visit(concept); }
  });
  return { roots, children };
}
