const DATABASE = 'advanced-notes-offline';
const STORE = 'notes';
function openDatabase() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') { reject(new Error('Offline storage is unavailable in this browser.')); return; }
    const request = indexedDB.open(DATABASE, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE, { keyPath: ['userId', 'conceptId'] });
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Cannot open offline storage.'));
    request.onblocked = () => reject(new Error('Offline storage is blocked by another tab.'));
  });
}
async function run(mode, operation) {
  const db = await openDatabase();
  try {
    return await new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE, mode);
      const request = operation(transaction.objectStore(STORE));
      let result;
      request.onsuccess = () => { result = request.result; };
      request.onerror = () => reject(request.error || new Error('Offline storage failed.'));
      transaction.oncomplete = () => resolve(result);
      transaction.onerror = () => reject(transaction.error || new Error('Offline storage failed.'));
      transaction.onabort = () => reject(transaction.error || new Error('Offline storage cancelled.'));
    });
  } finally { db.close(); }
}
export function saveOfflineNote(note) {
  if (!note?.userId || !note?.conceptId || typeof note.text !== 'string') throw new Error('Invalid offline note.');
  return run('readwrite', (store) => store.put(note));
}
export async function listOfflineNotes(userId) {
  if (!userId) return [];
  // Limit the IndexedDB read to this account's compound-key range.
  const range = IDBKeyRange.bound([userId], [userId, []]);
  const notes = await run('readonly', (store) => store.getAll(range));
  return notes.sort((a, b) => b.savedAt.localeCompare(a.savedAt));
}
export function deleteOfflineNote(userId, conceptId) {
  if (!userId || !conceptId) throw new Error('Invalid offline note.');
  return run('readwrite', (store) => store.delete([userId, conceptId]));
}
