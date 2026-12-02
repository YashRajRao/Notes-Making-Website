// Client-provided public IDs are not proof of ownership. Never destroy remote
// assets from the browser or discard their only reference while cleanup is unavailable.
const remoteStorage = /(?:res\.cloudinary\.com|(?:firebasestorage\.googleapis\.com|storage\.googleapis\.com)\/)/i;

export function hasUnmanagedAttachment(content) {
  if (!content) return false;
  if (typeof content === 'string') {
    if (remoteStorage.test(content)) return true;
    try { return hasUnmanagedAttachment(JSON.parse(content)); } catch { return false; }
  }
  if (Array.isArray(content)) return content.some(hasUnmanagedAttachment);
  if (typeof content !== 'object') return false;
  if (typeof content.publicId === 'string' && content.publicId.trim()) return true;
  if (typeof content.path === 'string' && content.path.startsWith('users/')) return true;
  return Object.values(content).some(hasUnmanagedAttachment);
}
