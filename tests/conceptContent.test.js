import test from 'node:test';
import assert from 'node:assert/strict';
import { createConceptContent } from '../src/utils/conceptContent.js';

const empty = () => ({ html: '', plainText: '', images: [], files: [], links: [], codeSnippets: [] });
test('empty content is optional', () => assert.equal(createConceptContent(empty()), null));
test('saves every attachment and preserves metadata', () => {
  const note = createConceptContent({ ...empty(), html: '<p>hello world</p>', plainText: 'hello world', images: [{ url: 'https://example.com/a.png' }], files: [{ url: 'https://example.com/a.pdf', name: 'a.pdf' }], links: [{ url: 'https://example.com' }], codeSnippets: [{ title: 'sample', code: 'let a = 1' }], metadata: { custom: 'keep' } });
  assert.equal(note.content, '<p>hello world</p>');
  assert.equal(note.metadata.wordCount, 2);
  assert.equal(note.metadata.custom, 'keep');
  assert.deepEqual([note.images.length, note.files.length, note.links.length, note.codeSnippets.length], [1, 1, 1, 1]);
});
test('rejects invalid attachments and oversized payloads', () => {
  assert.throws(() => createConceptContent({ ...empty(), images: [{ url: '' }] }), /invalid URLs/);
  assert.throws(() => createConceptContent({ ...empty(), files: [{ url: 'x' }] }), /files are invalid/);
  assert.throws(() => createConceptContent({ ...empty(), codeSnippets: [{ title: 'x' }] }), /incomplete/);
  assert.throws(() => createConceptContent({ ...empty(), plainText: 'x', html: 'a'.repeat(900001) }), /too large/);
});
