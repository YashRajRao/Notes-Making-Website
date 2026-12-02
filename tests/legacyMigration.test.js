import test from 'node:test';
import assert from 'node:assert/strict';
import { FakeFirestore, HttpsError } from './helpers/fakeFirestore.js';
import { createLegacyMigration } from '../functions/legacyMigration.js';
import { createDeletionService } from '../functions/deletionService.js';

const publicId = 'notes-app/legacy/example';
const url = `https://res.cloudinary.com/sample/image/upload/${publicId}.jpg`;
const provider = { public_id: publicId, resource_type: 'image', type: 'upload', secure_url: url };
const inputs = { uid: 'owner', conceptId: 'c', publicId, resourceType: 'image', confirmed: true };
const setup = () => {
  const db = new FakeFirestore();
  db.docs.set('concepts/c', { userId: 'owner', title: 'Legacy', content: JSON.stringify({ content: 'note', images: [{ publicId, url, caption: 'keep' }], files: [] }) });
  const migrate = createLegacyMigration({ db, lookupAsset: async () => provider, serverTimestamp: () => 1, cloudName: 'sample' });
  return { db, migrate };
};

test('registers an independently reviewed legacy asset without changing note contents', async () => {
  const { db, migrate } = setup();
  const result = await migrate(inputs);
  const content = JSON.parse(db.docs.get('concepts/c').content);
  assert.equal(content.content, 'note'); assert.equal(content.images[0].caption, 'keep');
  assert.equal(content.images[0].managedAssetId, result.assetId);
  assert.equal(db.docs.get(`managedAssets/${result.assetId}`).source, 'legacy-reviewed');
  let destroyed = 0;
  const api = createDeletionService({ db, HttpsError, serverTimestamp: () => 1, assertAssetCleanupConfigured: () => 'sample', destroyAsset: async () => { destroyed++; } });
  await api.processDeletion('owner', { kind: 'concept', id: 'c' });
  assert.equal(destroyed, 1); assert.equal(db.docs.has('concepts/c'), false);
});

test('will not register without explicit review, ownership, matching provider URL, or while locked', async () => {
  const { db, migrate } = setup();
  await assert.rejects(migrate({ ...inputs, confirmed: false }), /ownership verification/);
  await assert.rejects(migrate({ ...inputs, uid: 'other' }), /permission denied/);
  db.docs.set('deletionLocks/owner', { phase: 'deleting' });
  await assert.rejects(migrate(inputs), /deletion is in progress/);
  db.docs.delete('deletionLocks/owner');
  db.docs.set('concepts/c', { userId: 'owner', content: JSON.stringify({ images: [{ publicId, url: 'https://example.com/other' }] }) });
  await assert.rejects(migrate(inputs), /URL or ownership/);
  assert.equal([...db.docs.keys()].some((key) => key.startsWith('managedAssets/')), false);
});

test('refuses an asset already registered to another account', async () => {
  const { db, migrate } = setup();
  db.docs.set('managedAssets/other-id', { userId: 'someone-else', cloudName: 'sample', publicId, resourceType: 'image' });
  await assert.rejects(migrate(inputs), /already assigned/);
  assert.equal(JSON.parse(db.docs.get('concepts/c').content).images[0].managedAssetId, undefined);
});
