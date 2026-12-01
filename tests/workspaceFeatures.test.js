import test from 'node:test';
import assert from 'node:assert/strict';
import { addRecent, sortWorkspaceItems, indexWorkspace, matchesWorkspaceEntry } from '../src/utils/workspaceFeatures.js';
import { buildWorkspaceTree } from '../src/utils/workspaceTree.js';

test('sorts names and dates without mutating the original or losing missing-date items', () => {
  const entries = [{ id: 'c', title: 'Zebra', updatedAt: { seconds: 20 } }, { id: 'b', title: 'Alpha' }, { id: 'a', title: 'Beta', updatedAt: { toMillis: () => 1000 } }];
  assert.deepEqual(sortWorkspaceItems(entries, 'name').map((x) => x.id), ['b', 'a', 'c']);
  assert.deepEqual(sortWorkspaceItems(entries, 'updated').map((x) => x.id), ['c', 'a', 'b']);
  assert.deepEqual(sortWorkspaceItems(entries, 'default').map((x) => x.id), ['c', 'b', 'a']);
  assert.deepEqual(entries.map((x) => x.id), ['c', 'b', 'a']);
});
test('global search finds descriptions and nested concept paths', () => {
  const tree = buildWorkspaceTree({ subjects: [{ id: 's', title: 'Math' }], topics: [{ id: 't', title: 'Algebra', subjectId: 's' }], concepts: [{ id: 'a', title: 'Equations', topicId: 't', parentType: 'topic', parentId: 't' }, { id: 'b', title: 'Quadratic', description: 'roots', topicId: 't', parentType: 'concept', parentId: 'a', content: 'secret' }] });
  const entry = indexWorkspace(tree).find((x) => x.item.id === 'b');
  assert.deepEqual(entry.path, ['Math', 'Algebra', 'Equations']);
  assert.equal(matchesWorkspaceEntry(entry, 'math roots'), true);
  assert.equal(matchesWorkspaceEntry(entry, 'not found'), false);
});
test('recent history deduplicates by type and is limited', () => {
  let recent = [];
  for (let i = 0; i < 25; i++) recent = addRecent(recent, { subjectId: 's', topicId: `t${i}` });
  assert.equal(recent.length, 20);
  recent = addRecent(recent, { subjectId: 's', topicId: 't5' });
  assert.equal(recent[0].topicId, 't5');
  assert.equal(recent.filter((x) => x.topicId === 't5').length, 1);
  recent = addRecent(recent, { subjectId: 's', topicId: 't5', conceptId: 'c1' });
  assert.equal(recent[0].conceptId, 'c1');
  assert.equal(recent[1].topicId, 't5');
});
