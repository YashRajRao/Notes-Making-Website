const remoteStorage = /(?:res\.cloudinary\.com|(?:firebasestorage\.googleapis\.com|storage\.googleapis\.com)\/)/i;
const validId = (id) => typeof id === 'string' && /^[a-f0-9-]{36}$/i.test(id);
const unmanaged = () => { const error = new Error('Uploaded files require verified ownership and secure cleanup. Nothing was deleted.'); error.code = 'unmanaged-attachment'; throw error; };

// Note metadata is client-controlled. A managed descriptor only identifies a
// registry entry; the registry and the actual provider URL are checked later.
export function inspectAssets(values) {
  const refs = new Map();
  function visit(value) {
    if (!value) return;
    if (typeof value === 'string') {
      let parsed;
      try { parsed = JSON.parse(value); } catch { /* plain text */ }
      if (parsed !== undefined && parsed !== value) { visit(parsed); return; }
      if (remoteStorage.test(value)) unmanaged();
      return;
    }
    if (Array.isArray(value)) { value.forEach(visit); return; }
    if (typeof value !== 'object') return;
    if (value.managedAssetId != null) {
      if (!validId(value.managedAssetId) || typeof value.publicId !== 'string' || !value.publicId || typeof value.url !== 'string' || !value.url) unmanaged();
      const descriptor = { id: value.managedAssetId, publicId: value.publicId, url: value.url };
      const prior = refs.get(descriptor.id);
      if (prior && (prior.publicId !== descriptor.publicId || prior.url !== descriptor.url)) unmanaged();
      refs.set(descriptor.id, descriptor);
      for (const [key, child] of Object.entries(value)) if (!['managedAssetId', 'publicId', 'url'].includes(key)) visit(child);
      return;
    }
    if (typeof value.publicId === 'string' && value.publicId.trim()) unmanaged();
    if (typeof value.path === 'string' && value.path.startsWith('users/')) unmanaged();
    Object.values(value).forEach(visit);
  }
  values.forEach(visit);
  return [...refs.values()];
}

export function containsAssetReference(value, asset) {
  if (!value) return false;
  if (typeof value === 'string') {
    try { const parsed = JSON.parse(value); if (parsed !== value) return containsAssetReference(parsed, asset); } catch { /* plain text */ }
    let decoded = value;
    try { decoded = decodeURIComponent(value); } catch { /* malformed URL */ }
    return [asset.id, asset.publicId, asset.secureUrl].some((needle) => typeof needle === 'string' && needle.length > 0 && (value.includes(needle) || decoded.includes(needle)));
  }
  if (Array.isArray(value)) return value.some((child) => containsAssetReference(child, asset));
  if (typeof value !== 'object') return false;
  return Object.values(value).some((child) => containsAssetReference(child, asset));
}
