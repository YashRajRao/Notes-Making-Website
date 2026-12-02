import test from 'node:test';
import assert from 'node:assert/strict';
import { findDisconnectedItems } from '../src/utils/workspaceIntegrity.js';
import { hasUnmanagedAttachment } from '../src/utils/deletionSafety.js';

test('read-only audit detects missing parents and cycles while retaining legacy reachable concepts', () => {
  const data = { subjects: [{ id: 's' }], topics: [{ id: 't', subjectId: 's' }, { id: 'lost-topic', subjectId: 'gone' }], concepts: [
    { id: 'valid', topicId: 't' }, { id: 'legacy', parentType: 'concept', parentId: 'valid' },
    { id: 'orphan', topicId: 't', parentType: 'concept', parentId: 'gone' },
    { id: 'cycle', parentType: 'concept', parentId: 'cycle' },
  ] };
  const original = structuredClone(data);
  assert.deepEqual(findDisconnectedItems(data).map((item) => item.id).sort(), ['cycle', 'lost-topic', 'orphan']);
  assert.deepEqual(data, original);
});

test('uploaded and embedded remote assets block unsafe note deletion', () => {
  assert.equal(hasUnmanagedAttachment(JSON.stringify({ files: [{ publicId: 'x' }] })), true);
  assert.equal(hasUnmanagedAttachment({ images: [{ url: 'https://res.cloudinary.com/acct/image/upload/a' }] }), true);
  assert.equal(hasUnmanagedAttachment({ content: '<img src="https://firebasestorage.googleapis.com/v0/b/x">' }), true);
  assert.equal(hasUnmanagedAttachment({ images: [{ url: 'https://example.com/picture.jpg', publicId: null }] }), false);
  assert.equal(hasUnmanagedAttachment('Plain text'), false);
});
