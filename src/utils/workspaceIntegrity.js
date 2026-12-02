import { buildWorkspaceTree } from './workspaceTree.js';

// Diagnostics only. A missing relationship is not proof that an item was
// intentionally deleted, so this function never writes or removes data.
export function findDisconnectedItems(data) {
  const tree = buildWorkspaceTree(data);
  const subjectIds = new Set((data.subjects || []).map((subject) => subject.id));
  const topics = (data.topics || []).filter((topic) => !subjectIds.has(topic.subjectId));
  const reachable = new Set(tree.flatMap((subject) => subject.topics.flatMap((topic) => topic.concepts.map((concept) => concept.id))));
  const concepts = (data.concepts || []).filter((concept) => !reachable.has(concept.id));
  return [
    ...topics.map((item) => ({ id: item.id, type: 'topic', title: item.title || 'Untitled topic', reason: 'Subject is missing.' })),
    ...concepts.map((item) => ({ id: item.id, type: 'concept', title: item.title || 'Untitled concept', reason: 'Parent or topic is missing, or the parent chain is cyclic.' })),
  ];
}
