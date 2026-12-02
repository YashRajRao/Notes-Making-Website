import test from 'node:test';
import assert from 'node:assert/strict';
import { buildWorkspaceTree, buildConceptForest } from '../src/utils/workspaceTree.js';

test('groups and sorts subjects and topics and resolves legacy nested concepts', () => {
  const tree = buildWorkspaceTree({
    subjects: [{ id: 'b', title: 'B' }, { id: 'a', title: 'A' }],
    topics: [{ id: 't2', subjectId: 'a', title: 'Second', order: 2 }, { id: 't1', subjectId: 'a', title: 'First', order: 1 }],
    concepts: [
      { id: 'nested', title: 'Child', parentId: 'root', parentType: 'concept' },
      { id: 'root', title: 'Root', parentId: 't1', parentType: 'topic' },
      { id: 'other', title: 'Other', topicId: 't2' },
      { id: 'unattached', parentId: 'missing', parentType: 'concept' },
    ],
  });
  assert.deepEqual(tree.map((subject) => subject.id), ['a', 'b']);
  assert.deepEqual(tree[0].topics.map((topic) => topic.id), ['t1', 't2']);
  assert.deepEqual(tree[0].topics[0].concepts.map((concept) => concept.id).sort(), ['nested', 'root']);
  assert.deepEqual(tree[0].topics[1].concepts.map((concept) => concept.id), ['other']);
});

test('forest keeps orphans and disconnected cycles reachable', () => {
  const concepts = [
    { id: 'root', parentType: 'topic' },
    { id: 'child', parentId: 'root', parentType: 'concept' },
    { id: 'orphan', parentId: 'missing', parentType: 'concept' },
    { id: 'cycle1', parentId: 'cycle2', parentType: 'concept' },
    { id: 'cycle2', parentId: 'cycle1', parentType: 'concept' },
  ];
  const forest = buildConceptForest(concepts);
  assert.deepEqual(forest.roots.map((item) => item.id), ['root', 'orphan', 'cycle1']);
  assert.equal(forest.children.get('root')[0].id, 'child');
  assert.equal(forest.children.get('cycle1')[0].id, 'cycle2');
});

test('missing and cyclic parent links do not hang or create a false topic', () => {
  const tree = buildWorkspaceTree({ subjects: [{ id: 's', title: 'Subject' }], topics: [{ id: 't', subjectId: 's', title: 'Topic' }], concepts: [
    { id: 'a', parentType: 'concept', parentId: 'b' }, { id: 'b', parentType: 'concept', parentId: 'a' },
  ] });
  assert.deepEqual(tree[0].topics[0].concepts, []);
});

test('deleted concept parents cannot leave searchable children through their cached topicId', () => {
  const data = {
    subjects: [{ id: 's', title: 'Subject' }],
    topics: [{ id: 't', subjectId: 's', title: 'Topic' }],
    concepts: [
      { id: 'legacy', title: 'Legacy root', topicId: 't' },
      { id: 'orphan', title: 'Deleted branch child', topicId: 't', parentType: 'concept', parentId: 'gone' },
      { id: 'cycle', topicId: 't', parentType: 'concept', parentId: 'cycle' },
    ],
  };
  assert.deepEqual(buildWorkspaceTree(data)[0].topics[0].concepts.map((c) => c.id), ['legacy']);
});
