import { randomUUID } from 'node:crypto';
import { planDeletion, paginatePlan, findAffectedSubject, subjectStatistics } from './deletionCore.js';
import { containsAssetReference } from './managedAssets.js';

const LEASE_MS = 600_000;
const safeId = (id) => typeof id === 'string' && id.length > 0 && id.length <= 1500 && !id.includes('/');

export function createDeletionService({ db, HttpsError, serverTimestamp, destroyAsset = async () => { throw new Error('Cloudinary cleanup is not configured.'); }, assertAssetCleanupConfigured = () => { throw new Error('Cloudinary cleanup is not configured.'); } }) {
  const lockFor = (uid) => db.collection('deletionLocks').doc(uid);
async function claim(uid, target, worker) {
  const lock = lockFor(uid);
  return db.runTransaction(async (tx) => {
    const existing = await tx.get(lock);
    if (existing.exists) {
      const job = existing.data();
      if (job.kind !== target.kind || job.targetId !== target.id) throw new HttpsError('failed-precondition', 'Finish or cancel the existing deletion first.');
      if (job.leaseUntil > Date.now()) throw new HttpsError('aborted', 'Deletion is already running. Wait and retry.');
      tx.update(lock, { worker, leaseUntil: Date.now() + LEASE_MS, error: null, updatedAt: serverTimestamp() });
      return { ...job, worker };
    }
    const root = await tx.get(db.collection(`${target.kind}s`).doc(target.id));
    if (!root.exists || root.data().userId !== uid) throw new HttpsError('not-found', 'Item not found or permission denied.');
    const job = { userId: uid, kind: target.kind, targetId: target.id, phase: 'preparing', nextPage: 0, totalPages: 0, worker, leaseUntil: Date.now() + LEASE_MS, error: null, createdAt: serverTimestamp(), updatedAt: serverTimestamp() };
    tx.create(lock, job);
    return job;
  });
}

async function ownedCollections(uid) {
  const [subjects, topics, concepts] = await Promise.all(['subjects', 'topics', 'concepts'].map((name) => db.collection(name).where('userId', '==', uid).get()));
  const entries = (snapshot) => snapshot.docs.map((doc) => ({ id: doc.id, data: doc.data() }));
  return { subjects: entries(subjects), topics: entries(topics), concepts: entries(concepts) };
}

async function verifyAssets(uid, plan, data) {
  const selected = new Set(plan.items.map((item) => `${item.collection}:${item.id}`));
  const remaining = ['subjects', 'topics', 'concepts'].flatMap((collection) => data[collection].filter((item) => !selected.has(`${collection}:${item.id}`)));
  const verified = [];
  for (const descriptor of plan.assets) {
    const snapshot = await db.collection('managedAssets').doc(descriptor.id).get();
    const asset = snapshot.exists ? snapshot.data() : null;
    if (!asset || asset.userId !== uid || asset.state !== 'verified' || asset.publicId !== descriptor.publicId || asset.secureUrl !== descriptor.url || !['image', 'raw'].includes(asset.resourceType) || typeof asset.cloudName !== 'string' || !asset.publicId.startsWith('notes-app/')) {
      const error = new Error('Uploaded files require verified ownership and secure cleanup. Nothing was deleted.');
      error.code = 'unmanaged-attachment'; throw error;
    }
    if (remaining.some((item) => containsAssetReference(item.data, { ...asset, id: descriptor.id }))) {
      const error = new Error('An uploaded file is still referenced by another note. Nothing was deleted.');
      error.code = 'shared-attachment'; throw error;
    }
    verified.push({ id: descriptor.id, publicId: asset.publicId, resourceType: asset.resourceType, cloudName: asset.cloudName, secureUrl: asset.secureUrl });
  }
  if (verified.length) {
    try {
      const cloudName = await assertAssetCleanupConfigured();
      if (typeof cloudName !== 'string' || verified.some((asset) => asset.cloudName !== cloudName)) throw new Error('Cloudinary account mismatch.');
    } catch { const error = new Error('Cloudinary cleanup is not configured for these files. Nothing was deleted.'); error.code = 'unmanaged-attachment'; throw error; }
  }
  return verified;
}

async function releaseWorker(lock, worker, message) {
  await db.runTransaction(async (tx) => {
    const snap = await tx.get(lock);
    if (snap.exists && snap.data().worker === worker) tx.update(lock, { worker: null, leaseUntil: 0, error: message, updatedAt: serverTimestamp() });
  });
}

async function processDeletion(uid, target) {
  const worker = randomUUID();
  const lock = lockFor(uid);
  let job = await claim(uid, target, worker);
  let pagesStarted = false;
  try {
    if (job.phase === 'preparing') {
      const root = await db.collection(`${target.kind}s`).doc(target.id).get();
      if (!root.exists || root.data().userId !== uid) throw new Error('Target changed or is no longer available.');
      const data = await ownedCollections(uid);
      const plan = planDeletion({ ...data, kind: target.kind, id: target.id, root: root.data() });
      const managedAssets = await verifyAssets(uid, plan, data);
      const pages = paginatePlan(plan.items);
      const subjectId = findAffectedSubject(target.kind, root.data(), data.topics, data.concepts);
      pagesStarted = true;
      // Page IDs are deterministic; restarting preparation safely overwrites a
      // partially written manifest before any note has been deleted.
      for (let first = 0; first < pages.length; first += 200) {
        const batch = db.batch();
        pages.slice(first, first + 200).forEach((items, offset) => batch.set(lock.collection('pages').doc(String(first + offset).padStart(9, '0')), { items }));
        await batch.commit();
      }
      for (let first = 0; first < managedAssets.length; first += 200) {
        const batch = db.batch();
        managedAssets.slice(first, first + 200).forEach((asset) => batch.set(lock.collection('assets').doc(asset.id), asset));
        await batch.commit();
      }
      const phase = managedAssets.length ? 'deletingAssets' : 'deleting';
      await lock.update({ phase, totalAssets: managedAssets.length, doneAssets: 0, totalPages: pages.length, nextPage: 0, subjectId, updatedAt: serverTimestamp() });
      job = { ...job, phase, totalAssets: managedAssets.length, doneAssets: 0, totalPages: pages.length, nextPage: 0, subjectId };
    }
    if (job.phase === 'deletingAssets') {
      for (;;) {
        const pending = await lock.collection('assets').limit(1).get();
        if (pending.empty) break;
        const entry = pending.docs[0];
        const expected = entry.data();
        const registry = db.collection('managedAssets').doc(entry.id);
        const [current, assetSnap] = await Promise.all([lock.get(), registry.get()]);
        if (!current.exists || current.data().worker !== worker || current.data().phase !== 'deletingAssets') throw new Error('Deletion state changed. Retry.');
        const asset = assetSnap.exists ? assetSnap.data() : null;
        if (!asset || asset.userId !== uid || asset.state !== 'verified' || asset.publicId !== expected.publicId || asset.resourceType !== expected.resourceType || asset.cloudName !== expected.cloudName || asset.secureUrl !== expected.secureUrl) throw new Error('Asset ownership changed. Deletion paused.');
        // The external call is idempotent: a retry accepts a verified asset
        // already missing at the provider after a crash or network interruption.
        await destroyAsset(asset);
        await db.runTransaction(async (tx) => {
          const [latest, manifest, owned] = await Promise.all([tx.get(lock), tx.get(entry.ref), tx.get(registry)]);
          const actual = owned.exists ? owned.data() : null;
          if (!latest.exists || latest.data().worker !== worker || latest.data().phase !== 'deletingAssets' || !manifest.exists || !actual || actual.userId !== uid || actual.state !== 'verified' || actual.publicId !== expected.publicId || actual.resourceType !== expected.resourceType || actual.cloudName !== expected.cloudName || actual.secureUrl !== expected.secureUrl) throw new Error('Asset state changed. Retry to resume.');
          tx.delete(registry);
          tx.delete(entry.ref);
          tx.update(lock, { doneAssets: (latest.data().doneAssets || 0) + 1, updatedAt: serverTimestamp() });
        });
      }
      await db.runTransaction(async (tx) => {
        const current = await tx.get(lock);
        if (!current.exists || current.data().worker !== worker || current.data().phase !== 'deletingAssets' || current.data().doneAssets !== current.data().totalAssets) throw new Error('Asset cleanup is incomplete. Retry.');
        tx.update(lock, { phase: 'deleting', updatedAt: serverTimestamp() });
      });
      job = { ...job, phase: 'deleting' };
    }
    for (let page = job.nextPage; page < job.totalPages; page++) {
      const pageRef = lock.collection('pages').doc(String(page).padStart(9, '0'));
      await db.runTransaction(async (tx) => {
        const [current, manifest] = await Promise.all([tx.get(lock), tx.get(pageRef)]);
        if (!current.exists || current.data().worker !== worker || current.data().nextPage !== page || !manifest.exists) throw new Error('Deletion state changed. Retry to resume.');
        const items = manifest.data().items;
        if (!Array.isArray(items) || items.length > 150) throw new Error('Invalid deletion manifest.');
        const refs = items.map((item) => {
          if (!['subjects', 'topics', 'concepts'].includes(item.collection) || !safeId(item.id)) throw new Error('Invalid deletion manifest entry.');
          return db.collection(item.collection).doc(item.id);
        });
        const docs = await Promise.all(refs.map((ref) => tx.get(ref)));
        if (docs.some((doc) => doc.exists && doc.data().userId !== uid)) throw new Error('Ownership changed. Deletion paused.');
        refs.forEach((ref) => tx.delete(ref));
        tx.delete(pageRef);
        tx.update(lock, { nextPage: page + 1, updatedAt: serverTimestamp() });
      });
    }
    if (job.subjectId) {
      const data = await ownedCollections(uid);
      const subject = db.collection('subjects').doc(job.subjectId);
      await db.runTransaction(async (tx) => {
        const [current, parent] = await Promise.all([tx.get(lock), tx.get(subject)]);
        if (!current.exists || current.data().worker !== worker || current.data().nextPage !== current.data().totalPages) throw new Error('Deletion state changed.');
        if (parent.exists && parent.data().userId === uid) {
          tx.update(subject, { statistics: { ...(parent.data().statistics || {}), ...subjectStatistics(job.subjectId, data.topics, data.concepts) }, updatedAt: serverTimestamp() });
        }
      });
    }
    await db.runTransaction(async (tx) => {
      const current = await tx.get(lock);
      if (!current.exists || current.data().worker !== worker || current.data().nextPage !== current.data().totalPages) throw new Error('Deletion is not complete. Retry to resume.');
      tx.delete(lock);
    });
    return { completed: true };
  } catch (error) {
    // A known media limitation is detected before manifest creation/deletion;
    // do not leave the user locked out for a job that cannot run.
    if (['unmanaged-attachment', 'ambiguous-hierarchy', 'shared-attachment'].includes(error.code) && job.phase === 'preparing' && !pagesStarted) {
      await db.runTransaction(async (tx) => { const snap = await tx.get(lock); if (snap.exists && snap.data().worker === worker && snap.data().phase === 'preparing') tx.delete(lock); });
      throw new HttpsError('failed-precondition', error.message);
    }
    console.error('Deletion paused', { kind: target.kind, code: error.code, message: error.message });
    try { await releaseWorker(lock, worker, 'Deletion paused. Retry to continue.'); } catch (releaseError) { console.error('Could not release deletion worker', releaseError); }
    throw new HttpsError('unavailable', 'Deletion paused. Retry to continue; some files or records may already be deleted.');
  }
}


  async function cancelDeletion(uid) {
  const worker = randomUUID();
  const lock = lockFor(uid);
  await db.runTransaction(async (tx) => {
    const snap = await tx.get(lock);
    if (!snap.exists) throw new HttpsError('not-found', 'No deletion to cancel.');
    const job = snap.data();
    if (job.phase !== 'preparing') throw new HttpsError('failed-precondition', 'Deletion has started; retry it instead of canceling.');
    if (job.leaseUntil > Date.now()) throw new HttpsError('aborted', 'Deletion is still running. Wait before canceling.');
    tx.update(lock, { worker, leaseUntil: Date.now() + LEASE_MS, updatedAt: serverTimestamp() });
  });
  try {
    // A failed preparation can have manifest pages but no deleted notes.
    for (const name of ['pages', 'assets']) {
      for (;;) {
        const pending = await lock.collection(name).limit(200).get();
        if (pending.empty) break;
        const batch = db.batch();
        pending.docs.forEach((entry) => batch.delete(entry.ref));
        await batch.commit();
      }
    }
    await db.runTransaction(async (tx) => {
      const snap = await tx.get(lock);
      if (!snap.exists || snap.data().worker !== worker || snap.data().phase !== 'preparing') throw new Error('Deletion state changed.');
      tx.delete(lock);
    });
    return { canceled: true };
  } catch (error) {
    console.error('Cancellation paused', { message: error.message });
    try { await releaseWorker(lock, worker, 'Could not cancel preparation. Retry.'); } catch (releaseError) { console.error('Could not release cancel worker', releaseError); }
    throw new HttpsError('unavailable', 'Cancellation paused. Retry.');
  }
  }
  return { processDeletion, cancelDeletion };
}
