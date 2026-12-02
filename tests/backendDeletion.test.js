import test from 'node:test';
import assert from 'node:assert/strict';
import { buildDeletionPlan, paginatePlan, subjectStatistics } from '../functions/deletionCore.js';
import { createDeletionService } from '../functions/deletionService.js';

import { HttpsError, FakeFirestore } from './helpers/fakeFirestore.js';
const service = (db, overrides = {}) => createDeletionService({ db, HttpsError, serverTimestamp: () => 1, ...overrides });
const make = (db, path, data) => db.docs.set(path, data);

test('server plan includes old descendants and puts target last, without modifying inputs', () => {
  const topics = [{ id: 't', data: { subjectId: 's' } }];
  const concepts = [{ id: 'root', data: { parentType: 'topic', parentId: 't', topicId: 't' } }, { id: 'old', data: { parentType: 'concept', parentId: 'root' } }, { id: 'child', data: { parentType: 'concept', parentId: 'old' } }, { id: 'other', data: { topicId: 'other' } }];
  const plan = buildDeletionPlan({ kind: 'subject', id: 's', root: { userId: 'u' }, topics, concepts });
  assert.deepEqual(new Set(plan.map((x) => x.id)), new Set(['s', 't', 'root', 'old', 'child']));
  assert.deepEqual(plan.at(-1), { collection: 'subjects', id: 's' });
  assert.equal(paginatePlan(Array.from({ length: 501 }, (_, i) => i)).length, 4);
  assert.equal(subjectStatistics('s', topics, concepts).totalConcepts, 3);
});

test('backend completes more than 500 records and leaves another user untouched', async () => {
  const db = new FakeFirestore();
  make(db, 'subjects/s', { userId: 'u' }); make(db, 'topics/t', { userId: 'u', subjectId: 's' });
  for (let i = 0; i < 650; i++) make(db, `concepts/c${i}`, { userId: 'u', topicId: 't' });
  make(db, 'concepts/other', { userId: 'other', topicId: 't' });
  assert.deepEqual(await service(db).processDeletion('u', { kind: 'subject', id: 's' }), { completed: true });
  assert.equal(db.docs.has('subjects/s'), false); assert.equal(db.docs.has('topics/t'), false);
  assert.equal([...db.docs.keys()].filter((key) => key.startsWith('concepts/')).length, 1);
  assert.equal(db.docs.has('concepts/other'), true); assert.equal(db.docs.has('deletionLocks/u'), false);
  assert.equal([...db.docs.keys()].some((key) => key.startsWith('deletionLocks/u/pages/')), false);
});

test('a failed page pauses durably and retry completes without re-discovering deleted children', async () => {
  const db = new FakeFirestore();
  make(db, 'subjects/s', { userId: 'u', statistics: {} }); make(db, 'topics/t', { userId: 'u', subjectId: 's' });
  for (let i = 0; i < 320; i++) make(db, `concepts/c${i}`, { userId: 'u', topicId: 't' });
  db.failPage = 2;
  const api = service(db);
  await assert.rejects(api.processDeletion('u', { kind: 'topic', id: 't' }), /Deletion paused/);
  assert.equal(db.docs.get('deletionLocks/u').nextPage, 1);
  assert.equal(db.docs.has('topics/t'), true);
  assert.equal(db.docs.get('deletionLocks/u').leaseUntil, 0);
  await assert.rejects(api.cancelDeletion('u'), /retry it/);
  await api.processDeletion('u', { kind: 'topic', id: 't' });
  assert.equal(db.docs.has('topics/t'), false);
  assert.equal(db.docs.get('subjects/s').statistics.totalTopics, 0);
  assert.equal(db.docs.has('deletionLocks/u'), false);
});

test('refuses unverified remote assets and other users before any deletion', async () => {
  const db = new FakeFirestore(); make(db, 'subjects/s', { userId: 'u' }); make(db, 'topics/t', { userId: 'u', subjectId: 's' });
  make(db, 'concepts/c', { userId: 'u', topicId: 't', content: JSON.stringify({ files: [{ publicId: 'not-trusted' }] }) });
  const api = service(db);
  await assert.rejects(api.processDeletion('u', { kind: 'subject', id: 's' }), /verified ownership/);
  assert.equal(db.docs.has('deletionLocks/u'), false);
  assert.equal(db.docs.has('concepts/c'), true); assert.equal(db.docs.has('subjects/s'), true);
  await assert.rejects(api.processDeletion('other', { kind: 'subject', id: 's' }), /permission denied/);
});

test('failed preparation can be canceled without deleting notes', async () => {
  const db = new FakeFirestore(); make(db, 'subjects/s', { userId: 'u' });
  db.failQueries = true;
  const api = service(db);
  await assert.rejects(api.processDeletion('u', { kind: 'subject', id: 's' }), /Deletion paused/);
  assert.equal(db.docs.get('deletionLocks/u').phase, 'preparing');
  assert.deepEqual(await api.cancelDeletion('u'), { canceled: true });
  assert.equal(db.docs.has('subjects/s'), true); assert.equal(db.docs.has('deletionLocks/u'), false);
});


test('conflicting legacy topic links stop the job without deleting either branch', async () => {
  const db = new FakeFirestore();
  make(db, 'subjects/s', { userId: 'u' });
  make(db, 'topics/t', { userId: 'u', subjectId: 's' });
  make(db, 'concepts/root', { userId: 'u', topicId: 't', parentType: 'topic', parentId: 't' });
  make(db, 'concepts/conflict', { userId: 'u', topicId: 'other-topic', parentType: 'concept', parentId: 'root' });
  await assert.rejects(service(db).processDeletion('u', { kind: 'subject', id: 's' }), /Conflicting topic links/);
  assert.equal(db.docs.has('subjects/s'), true);
  assert.equal(db.docs.has('concepts/conflict'), true);
  assert.equal(db.docs.has('deletionLocks/u'), false);
});

const assetId = '12345678-1234-4234-8234-123456789012';
const ownedAsset = { userId: 'u', state: 'verified', publicId: `notes-app/example/${assetId}`, resourceType: 'image', cloudName: 'sample', secureUrl: `https://res.cloudinary.com/sample/image/upload/${assetId}` };
const attachment = { managedAssetId: assetId, publicId: ownedAsset.publicId, url: ownedAsset.secureUrl };
const setupManaged = () => {
  const db = new FakeFirestore();
  make(db, 'subjects/s', { userId: 'u' }); make(db, 'topics/t', { userId: 'u', subjectId: 's' });
  make(db, 'concepts/c', { userId: 'u', topicId: 't', content: JSON.stringify({ images: [attachment] }) });
  make(db, `managedAssets/${assetId}`, ownedAsset);
  return db;
};
const cloudOverrides = (destroyAsset) => ({ destroyAsset, assertAssetCleanupConfigured: () => 'sample' });

test('verified managed Cloudinary files are destroyed before their notes and ownership metadata', async () => {
  const db = setupManaged(); const calls = [];
  await service(db, cloudOverrides(async (asset) => { calls.push(asset.publicId); assert.equal(db.docs.has('concepts/c'), true); })).processDeletion('u', { kind: 'subject', id: 's' });
  assert.deepEqual(calls, [ownedAsset.publicId]);
  assert.equal(db.docs.has('concepts/c'), false); assert.equal(db.docs.has(`managedAssets/${assetId}`), false);
  assert.equal(db.docs.has('deletionLocks/u'), false);
});

test('a failed provider call keeps notes and retries the same managed asset', async () => {
  const db = setupManaged(); let calls = 0;
  const api = service(db, cloudOverrides(async () => { calls++; if (calls === 1) throw new Error('provider unavailable'); }));
  await assert.rejects(api.processDeletion('u', { kind: 'subject', id: 's' }), /Deletion paused/);
  assert.equal(db.docs.has('concepts/c'), true); assert.equal(db.docs.get('deletionLocks/u').phase, 'deletingAssets');
  await api.processDeletion('u', { kind: 'subject', id: 's' });
  assert.equal(calls, 2); assert.equal(db.docs.has('concepts/c'), false);
});

test('a crash after external deletion replays safely without dropping the manifest', async () => {
  const db = setupManaged(); db.failAsset = true; let calls = 0;
  const api = service(db, cloudOverrides(async () => { calls++; }));
  await assert.rejects(api.processDeletion('u', { kind: 'subject', id: 's' }), /Deletion paused/);
  assert.equal(db.docs.has(`managedAssets/${assetId}`), true); assert.equal(db.docs.has('concepts/c'), true);
  await api.processDeletion('u', { kind: 'subject', id: 's' });
  assert.equal(calls, 2); assert.equal(db.docs.has('concepts/c'), false); assert.equal(db.docs.has(`managedAssets/${assetId}`), false);
});

test('shared or forged ownership data never causes Cloudinary deletion', async () => {
  const db = setupManaged(); let calls = 0;
  const api = service(db, cloudOverrides(async () => { calls++; }));
  make(db, 'topics/elsewhere', { userId: 'u', subjectId: 's2' });
  make(db, 'concepts/shared', { userId: 'u', topicId: 'elsewhere', content: JSON.stringify({ images: [attachment] }) });
  await assert.rejects(api.processDeletion('u', { kind: 'subject', id: 's' }), /still referenced/);
  assert.equal(calls, 0); assert.equal(db.docs.has('deletionLocks/u'), false);
  db.docs.delete('concepts/shared'); db.docs.set(`managedAssets/${assetId}`, { ...ownedAsset, userId: 'other' });
  await assert.rejects(api.processDeletion('u', { kind: 'subject', id: 's' }), /verified ownership/);
  assert.equal(calls, 0); assert.equal(db.docs.has('concepts/c'), true);
});

test('missing Cloudinary deployment configuration blocks before any asset or note is touched', async () => {
  const db = setupManaged(); let calls = 0;
  const api = service(db, { destroyAsset: async () => { calls++; } });
  await assert.rejects(api.processDeletion('u', { kind: 'subject', id: 's' }), /not configured/);
  assert.equal(calls, 0); assert.equal(db.docs.has('concepts/c'), true); assert.equal(db.docs.has('deletionLocks/u'), false);
});


test('a shared Cloudinary URL without a managed descriptor is still protected', async () => {
  const db = setupManaged(); let calls = 0;
  make(db, 'topics/t2', { userId: 'u', subjectId: 'other-subject' });
  make(db, 'concepts/link', { userId: 'u', topicId: 't2', content: JSON.stringify({ content: `<p>Shared ${ownedAsset.secureUrl}</p>` }) });
  await assert.rejects(service(db, cloudOverrides(async () => { calls++; })).processDeletion('u', { kind: 'subject', id: 's' }), /still referenced/);
  assert.equal(calls, 0); assert.equal(db.docs.has('concepts/c'), true);
});
