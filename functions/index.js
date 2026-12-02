import process from 'node:process';
import { initializeApp } from 'firebase-admin/app';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';
import { onCall, HttpsError } from 'firebase-functions/v2/https';
import { defineSecret } from 'firebase-functions/params';
import { createCloudinaryService } from './cloudinaryService.js';
import { createDeletionService } from './deletionService.js';

initializeApp();
const db = getFirestore();
const apiKey = defineSecret('CLOUDINARY_API_KEY');
const apiSecret = defineSecret('CLOUDINARY_API_SECRET');
const cloudinary = () => {
  if (process.env.NOTES_MANAGED_CLOUDINARY_READY !== 'true') throw new HttpsError('failed-precondition', 'Managed Cloudinary cleanup is not configured.');
  return createCloudinaryService({ db, HttpsError, serverTimestamp: () => FieldValue.serverTimestamp(), cloudName: process.env.CLOUDINARY_CLOUD_NAME, apiKey: apiKey.value(), apiSecret: apiSecret.value() });
};
const service = createDeletionService({ db, HttpsError, serverTimestamp: () => FieldValue.serverTimestamp(), destroyAsset: (asset) => cloudinary().destroy(asset), assertAssetCleanupConfigured: () => cloudinary().assertConfigured() });
const options = { timeoutSeconds: 540, memory: '512MiB', secrets: [apiKey, apiSecret] };
const safeId = (id) => typeof id === 'string' && id.length > 0 && id.length <= 1500 && !id.includes('/');
function ensureReady(request) {
  if (!request.auth?.uid) throw new HttpsError('unauthenticated', 'Sign in first.');
  if (!safeId(request.auth.uid)) throw new HttpsError('failed-precondition', 'Unsupported account ID.');
  // Fail closed until the operator has deployed and tested matching rules.
  if (process.env.NOTES_DELETION_RULES_READY !== 'true') throw new HttpsError('failed-precondition', 'Secure deletion rules are not configured. No changes were made.');
  return request.auth.uid;
}
export const deleteWorkspaceItem = onCall(options, async (request) => {
  const uid = ensureReady(request);
  const { kind, id } = request.data || {};
  if (!['subject', 'topic', 'concept'].includes(kind) || !safeId(id)) throw new HttpsError('invalid-argument', 'Invalid deletion target.');
  return service.processDeletion(uid, { kind, id });
});
export const cancelWorkspaceDeletion = onCall(options, async (request) => service.cancelDeletion(ensureReady(request)));

export const uploadManagedCloudinary = onCall(options, async (request) => {
  const uid = ensureReady(request);
  return cloudinary().upload(uid, request.data || {});
});
