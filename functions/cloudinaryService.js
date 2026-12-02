import { createHash, randomUUID } from 'node:crypto';
import { Buffer } from 'node:buffer';

const signature = (params, secret) => createHash('sha1').update(`${Object.entries(params).sort(([a], [b]) => a.localeCompare(b)).map(([key, value]) => `${key}=${value}`).join('&')}${secret}`).digest('hex');
const safeCloud = (value) => typeof value === 'string' && /^[a-zA-Z0-9_-]{1,100}$/.test(value);
const safeAssetId = (value) => typeof value === 'string' && /^[a-f0-9-]{36}$/i.test(value);

// Credentials and provider calls stay exclusively in the function runtime.
// request() is injectable for tests; never log authorization headers or secrets.
export function createCloudinaryService({ db, HttpsError, serverTimestamp, cloudName, apiKey, apiSecret, request = fetch }) {
  const configured = () => {
    if (!safeCloud(cloudName) || !apiKey || !apiSecret) throw new HttpsError('failed-precondition', 'Cloudinary cleanup is not configured.');
  };
  const assetRef = (assetId) => db.collection('managedAssets').doc(assetId);
  const assertOwned = (snapshot, uid) => {
    if (!snapshot.exists || snapshot.data().userId !== uid) throw new HttpsError('not-found', 'Upload not found or permission denied.');
    return snapshot.data();
  };
  const callProvider = async (url, options, timeout = 20000) => {
    const response = await request(url, { ...options, signal: AbortSignal.timeout(timeout) });
    let data;
    try { data = await response.json(); } catch { throw new Error('Cloudinary returned an invalid response.'); }
    if (!response.ok) throw new Error('Cloudinary request failed. Retry later.');
    return data;
  };

  async function reserve(uid, { resourceType, filename }) {
    configured();
    if (!['image', 'raw'].includes(resourceType) || typeof filename !== 'string' || filename.length > 255) throw new HttpsError('invalid-argument', 'Invalid upload.');
    const match = filename.match(/\.([a-zA-Z0-9]{1,12})$/);
    if (resourceType === 'raw' && (!match || !['pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'txt', 'csv'].includes(match[1].toLowerCase()))) throw new HttpsError('invalid-argument', 'File type or extension is not supported.');
    const assetId = randomUUID();
    const prefix = createHash('sha256').update(uid).digest('hex').slice(0, 20);
    const publicId = `notes-app/${prefix}/${assetId}${resourceType === 'raw' ? `.${match[1].toLowerCase()}` : ''}`;
    const timestamp = Math.floor(Date.now() / 1000);
    const params = { overwrite: 'false', public_id: publicId, timestamp };
    const lock = db.collection('deletionLocks').doc(uid);
    await db.runTransaction(async (tx) => {
      const snap = await tx.get(lock);
      if (snap.exists) throw new HttpsError('failed-precondition', 'Wait for the current deletion to finish before uploading.');
      tx.create(assetRef(assetId), { userId: uid, publicId, resourceType, cloudName, state: 'reserved', createdAt: serverTimestamp() });
    });
    return { assetId, cloudName, apiKey, resourceType, params, signature: signature(params, apiSecret) };
  }

  async function lookup(publicId, resourceType) {
    configured();
    if (typeof publicId !== 'string' || !/^notes-app\/[a-zA-Z0-9_./-]+$/.test(publicId) || publicId.includes('..') || !['image', 'raw'].includes(resourceType)) throw new HttpsError('invalid-argument', 'Invalid Cloudinary asset.');
    const path = publicId.split('/').map(encodeURIComponent).join('/');
    const url = `https://api.cloudinary.com/v1_1/${cloudName}/resources/${resourceType}/upload/${path}`;
    const response = await callProvider(url, { method: 'GET', headers: { Authorization: `Basic ${Buffer.from(`${apiKey}:${apiSecret}`).toString('base64')}` } });
    if (response.public_id !== publicId || response.resource_type !== resourceType || response.type !== 'upload' || typeof response.secure_url !== 'string' || !response.secure_url.startsWith(`https://res.cloudinary.com/${cloudName}/`)) throw new HttpsError('failed-precondition', 'Cloudinary upload verification failed.');
    return response;
  }

  async function finalize(uid, assetId) {
    configured();
    if (!safeAssetId(assetId)) throw new HttpsError('invalid-argument', 'Invalid upload ID.');
    const ref = assetRef(assetId);
    const asset = assertOwned(await ref.get(), uid);
    if (asset.cloudName !== cloudName || !['image', 'raw'].includes(asset.resourceType) || !['reserved', 'verified'].includes(asset.state)) throw new HttpsError('failed-precondition', 'Upload cannot be verified.');
    const response = await lookup(asset.publicId, asset.resourceType);
    await db.runTransaction(async (tx) => {
      const current = assertOwned(await tx.get(ref), uid);
      if (current.publicId !== asset.publicId || current.cloudName !== cloudName || current.resourceType !== asset.resourceType || !['reserved', 'verified'].includes(current.state)) throw new HttpsError('failed-precondition', 'Upload changed; retry.');
      tx.update(ref, { state: 'verified', secureUrl: response.secure_url, verifiedAt: serverTimestamp() });
    });
    return { managedAssetId: assetId, publicId: asset.publicId, resourceType: asset.resourceType, url: response.secure_url, format: response.format || '', bytes: response.bytes || 0, createdAt: response.created_at || '' };
  }

  async function upload(uid, { resourceType, filename, mimeType, base64 }) {
    configured();
    const maxBytes = 10 * 1024 * 1024;
    if (typeof base64 !== 'string' || !base64 || base64.length > Math.ceil(maxBytes / 3) * 4 || !/^[A-Za-z0-9+/]*={0,2}$/.test(base64) || base64.length % 4 !== 0 || typeof mimeType !== 'string' || mimeType.length > 150) throw new HttpsError('invalid-argument', 'Invalid or oversized upload.');
    const bytes = Buffer.from(base64, 'base64');
    if (!bytes.length || bytes.length > maxBytes || (resourceType === 'image' && bytes.length > 5 * 1024 * 1024)) throw new HttpsError('invalid-argument', 'Invalid or oversized upload.');
    if (resourceType === 'image' && !['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml'].includes(mimeType.toLowerCase())) throw new HttpsError('invalid-argument', 'Image type is not supported.');
    const ticket = await reserve(uid, { resourceType, filename });
    const form = new FormData();
    form.append('file', new Blob([bytes], { type: mimeType || 'application/octet-stream' }), filename);
    for (const [key, value] of Object.entries(ticket.params)) form.append(key, String(value));
    form.append('api_key', apiKey);
    form.append('signature', ticket.signature);
    // The signed request stays server-side, so a client cannot reuse its
    // signature against a different Cloudinary resource-type endpoint.
    const response = await callProvider(`https://api.cloudinary.com/v1_1/${cloudName}/${resourceType}/upload`, { method: 'POST', body: form }, 120000);
    if (response.public_id !== ticket.params.public_id || response.resource_type !== resourceType) throw new Error('Cloudinary upload response did not match its reservation.');
    return finalize(uid, ticket.assetId);
  }

  async function destroy(asset) {
    configured();
    if (asset.cloudName !== cloudName || !['image', 'raw'].includes(asset.resourceType) || typeof asset.publicId !== 'string' || !asset.publicId.startsWith('notes-app/')) throw new Error('Asset ownership record is invalid.');
    const params = { invalidate: 'true', public_id: asset.publicId, timestamp: Math.floor(Date.now() / 1000) };
    const body = new URLSearchParams({ ...params, api_key: apiKey, signature: signature(params, apiSecret) });
    const result = await callProvider(`https://api.cloudinary.com/v1_1/${cloudName}/${asset.resourceType}/destroy`, { method: 'POST', body });
    if (!['ok', 'not found'].includes(result.result)) throw new Error('Cloudinary did not confirm deletion. Retry.');
  }
  return { reserve, finalize, upload, lookup, destroy, assertConfigured: () => { configured(); return cloudName; } };
}
