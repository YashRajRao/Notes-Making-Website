import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { createCloudinaryService } from '../functions/cloudinaryService.js';
import { HttpsError, FakeFirestore } from './helpers/fakeFirestore.js';

const credentials = { cloudName: 'sample', apiKey: 'test-key', apiSecret: 'unit-test-only' };
const setup = (db, request) => createCloudinaryService({ db, HttpsError, serverTimestamp: () => 1, ...credentials, request });

test('reservation signs a server-generated public ID, rejects other users, and verifies at the provider', async () => {
  const db = new FakeFirestore(); let resource;
  const client = setup(db, async (url, options) => {
    assert.match(url, /^https:\/\/api\.cloudinary\.com\/v1_1\/sample\/resources\/image\/upload\//);
    assert.match(options.headers.Authorization, /^Basic /);
    return { ok: true, json: async () => resource };
  });
  const ticket = await client.reserve('owner', { resourceType: 'image', filename: 'image.png' });
  assert.match(ticket.params.public_id, /^notes-app\/[a-f0-9]{20}\//);
  assert.equal(ticket.params.overwrite, 'false');
  const signed = Object.entries(ticket.params).sort(([a], [b]) => a.localeCompare(b)).map(([k, v]) => `${k}=${v}`).join('&');
  assert.equal(ticket.signature, createHash('sha1').update(signed + credentials.apiSecret).digest('hex'));
  assert.equal(db.docs.get(`managedAssets/${ticket.assetId}`).state, 'reserved');
  await assert.rejects(client.finalize('other', ticket.assetId), /permission denied/);
  resource = { public_id: ticket.params.public_id, resource_type: 'image', type: 'upload', secure_url: `https://res.cloudinary.com/sample/image/upload/${ticket.params.public_id}`, bytes: 123 };
  const verified = await client.finalize('owner', ticket.assetId);
  assert.equal(verified.managedAssetId, ticket.assetId);
  assert.equal(db.docs.get(`managedAssets/${ticket.assetId}`).state, 'verified');
  assert.equal(db.docs.get(`managedAssets/${ticket.assetId}`).secureUrl, resource.secure_url);
});

test('rejects mismatched provider data and refuses reservations while deleting', async () => {
  const db = new FakeFirestore();
  const client = setup(db, async () => ({ ok: true, json: async () => ({ public_id: 'another', resource_type: 'image', type: 'upload', secure_url: 'https://res.cloudinary.com/sample/image/upload/x' }) }));
  db.docs.set('deletionLocks/owner', { phase: 'deleting' });
  await assert.rejects(client.reserve('owner', { resourceType: 'image', filename: 'x.png' }), /deletion/);
  db.docs.delete('deletionLocks/owner');
  const ticket = await client.reserve('owner', { resourceType: 'image', filename: 'x.png' });
  await assert.rejects(client.finalize('owner', ticket.assetId), /verification failed/);
  assert.equal(db.docs.get(`managedAssets/${ticket.assetId}`).state, 'reserved');
  await assert.rejects(client.reserve('owner', { resourceType: 'raw', filename: 'no-extension' }), /extension/);
});

test('destroy requests are signed for the correct resource type and allow idempotent not found', async () => {
  const db = new FakeFirestore(); const requests = [];
  const client = setup(db, async (url, options) => {
    requests.push({ url, options });
    return { ok: true, json: async () => ({ result: 'not found' }) };
  });
  const asset = { cloudName: 'sample', resourceType: 'raw', publicId: 'notes-app/owner/random.pdf' };
  await client.destroy(asset);
  assert.match(requests[0].url, /\/raw\/destroy$/);
  const body = requests[0].options.body;
  assert.equal(body.get('public_id'), asset.publicId); assert.equal(body.get('invalidate'), 'true');
  const signed = `invalidate=true&public_id=${asset.publicId}&timestamp=${body.get('timestamp')}`;
  assert.equal(body.get('signature'), createHash('sha1').update(signed + credentials.apiSecret).digest('hex'));
  await assert.rejects(client.destroy({ ...asset, publicId: 'someone-else/file' }), /invalid/);
});

test('file bytes travel only through the trusted server endpoint and are verified before use', async () => {
  const db = new FakeFirestore(); let uploadSeen = false;
  const client = setup(db, async (url, options) => {
    if (options.method === 'POST') {
      uploadSeen = true;
      assert.match(url, /\/raw\/upload$/);
      assert.ok(options.body.get('signature'));
      assert.equal(options.body.get('api_key'), credentials.apiKey);
      const id = options.body.get('public_id');
      return { ok: true, json: async () => ({ public_id: id, resource_type: 'raw' }) };
    }
    const asset = [...db.docs.values()][0];
    return { ok: true, json: async () => ({ public_id: asset.publicId, resource_type: 'raw', type: 'upload', secure_url: `https://res.cloudinary.com/sample/raw/upload/${asset.publicId}`, bytes: 3 }) };
  });
  const result = await client.upload('owner', { resourceType: 'raw', filename: 'test.pdf', mimeType: 'application/pdf', base64: 'MTIz' });
  assert.equal(uploadSeen, true); assert.ok(result.managedAssetId);
  assert.equal(db.docs.get(`managedAssets/${result.managedAssetId}`).state, 'verified');
  await assert.rejects(client.upload('owner', { resourceType: 'raw', filename: 'test.pdf', mimeType: 'application/pdf', base64: 'invalid' }), /Invalid/);
});
