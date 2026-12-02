import { createHash } from 'node:crypto';

// An administrator must verify ownership out of band. The presence of a
// publicId in a user-writable concept does NOT prove ownership.
export function createLegacyMigration({ db, lookupAsset, serverTimestamp, cloudName }) {
  return async ({ uid, conceptId, publicId, resourceType, confirmed }) => {
    if (confirmed !== true || typeof uid !== 'string' || !uid || uid.includes('/') || typeof conceptId !== 'string' || !conceptId || conceptId.includes('/') || typeof publicId !== 'string' || !/^notes-app\/[a-zA-Z0-9_./-]+$/.test(publicId) || publicId.includes('..') || !['image', 'raw'].includes(resourceType)) throw new Error('Explicit ownership verification and valid identifiers are required.');
    const provider = await lookupAsset(publicId, resourceType);
    if (!provider || provider.public_id !== publicId || provider.resource_type !== resourceType || provider.type !== 'upload' || typeof provider.secure_url !== 'string' || !provider.secure_url.startsWith(`https://res.cloudinary.com/${cloudName}/`)) throw new Error('Provider verification failed.');
    const existing = await db.collection('managedAssets').where('publicId', '==', publicId).get();
    const matching = existing.docs.filter((doc) => doc.data().cloudName === cloudName && doc.data().resourceType === resourceType);
    if (matching.length > 1 || matching.some((doc) => doc.data().userId !== uid)) throw new Error('Asset ownership is already assigned or ambiguous.');
    const digest = createHash('sha256').update(`${cloudName}\0${resourceType}\0${publicId}`).digest('hex').slice(0, 32);
    const assetId = matching[0]?.id || `${digest.slice(0, 8)}-${digest.slice(8, 12)}-${digest.slice(12, 16)}-${digest.slice(16, 20)}-${digest.slice(20)}`;
    const conceptRef = db.collection('concepts').doc(conceptId);
    const registryRef = db.collection('managedAssets').doc(assetId);
    const lock = db.collection('deletionLocks').doc(uid);
    await db.runTransaction(async (tx) => {
      const [concept, registry, activeLock] = await Promise.all([tx.get(conceptRef), tx.get(registryRef), tx.get(lock)]);
      if (activeLock.exists) throw new Error('A deletion is in progress; retry later.');
      if (!concept.exists || concept.data().userId !== uid) throw new Error('Concept not found or permission denied.');
      const raw = concept.data().content;
      let content = raw;
      if (typeof raw === 'string') { try { content = JSON.parse(raw); } catch { throw new Error('Concept content is not structured; manual review is required.'); } }
      if (!content || typeof content !== 'object' || Array.isArray(content)) throw new Error('Concept content is not structured; manual review is required.');
      const key = resourceType === 'image' ? 'images' : 'files';
      if (!Array.isArray(content[key])) throw new Error('Matching attachment not found.');
      let matches = 0;
      content[key] = content[key].map((item) => {
        if (item?.publicId !== publicId) return item;
        if (item.url !== provider.secure_url || (item.managedAssetId && item.managedAssetId !== assetId)) throw new Error('Attachment URL or ownership reference differs; manual review is required.');
        matches++;
        return { ...item, managedAssetId: assetId };
      });
      if (!matches) throw new Error('Matching attachment not found.');
      if (registry.exists) {
        const stored = registry.data();
        if (stored.userId !== uid || stored.state !== 'verified' || stored.publicId !== publicId || stored.resourceType !== resourceType || stored.cloudName !== cloudName || stored.secureUrl !== provider.secure_url) throw new Error('Existing registry entry conflicts; manual review is required.');
      } else {
        tx.create(registryRef, { userId: uid, state: 'verified', publicId, resourceType, cloudName, secureUrl: provider.secure_url, source: 'legacy-reviewed', verifiedAt: serverTimestamp() });
      }
      tx.update(conceptRef, { content: typeof raw === 'string' ? JSON.stringify(content) : content, updatedAt: serverTimestamp() });
    });
    return { assetId, conceptId };
  };
}
