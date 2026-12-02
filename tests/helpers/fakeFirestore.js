export class HttpsError extends Error { constructor(code, message) { super(message); this.code = code; } }
export class FakeFirestore {
  constructor() { this.docs = new Map(); this.failPage = null; this.failQueries = false; this.failAsset = false; }
  collection(path) {
    const db = this;
    return {
      doc(id) { return db.ref(`${path}/${id}`); },
      where(field, _op, value) { return { get: async () => {
        if (db.failQueries) throw new Error('network');
        const docs = [...db.docs.entries()].filter(([key, data]) => key.startsWith(`${path}/`) && !key.slice(path.length + 1).includes('/') && data[field] === value).map(([key, data]) => db.snap(key, data));
        return { docs };
      } }; },
      limit(count) { return { get: async () => {
        const docs = [...db.docs.entries()].filter(([key]) => key.startsWith(`${path}/`) && !key.slice(path.length + 1).includes('/')).slice(0, count).map(([key, data]) => db.snap(key, data));
        return { docs, empty: !docs.length };
      } }; },
    };
  }
  ref(path) {
    const db = this;
    return { path, id: path.split('/').at(-1), collection(name) { return db.collection(`${path}/${name}`); },
      async get() { return db.snap(path, db.docs.get(path)); },
      async update(data) { db.docs.set(path, { ...db.docs.get(path), ...structuredClone(data) }); },
    };
  }
  snap(path, data) { return { id: path.split('/').at(-1), ref: this.ref(path), exists: data !== undefined, data: () => structuredClone(data) }; }
  batch() {
    const ops = []; const db = this;
    return { set: (ref, data) => ops.push(['set', ref, data]), delete: (ref) => ops.push(['delete', ref]), async commit() { db.apply(ops); } };
  }
  apply(ops) {
    for (const [kind, ref, data] of ops) {
      if (kind === 'delete') this.docs.delete(ref.path);
      else if (kind === 'update') this.docs.set(ref.path, { ...this.docs.get(ref.path), ...structuredClone(data) });
      else this.docs.set(ref.path, structuredClone(data));
    }
  }
  async runTransaction(action) {
    const ops = []; const db = this;
    const tx = { get: (ref) => ref.get(), update: (ref, data) => ops.push(['update', ref, data]), create: (ref, data) => ops.push(['set', ref, data]), delete: (ref) => ops.push(['delete', ref]) };
    const result = await action(tx);
    if (ops.some(([type, ref, data]) => type === 'update' && ref.path.startsWith('deletionLocks/') && data.nextPage === db.failPage)) { db.failPage = null; throw new Error('injected page failure'); }
    if (db.failAsset && ops.some(([type, ref, data]) => type === 'update' && ref.path.startsWith('deletionLocks/') && data.doneAssets === 1)) { db.failAsset = false; throw new Error('injected asset checkpoint failure'); }
    db.apply(ops);
    return result;
  }
}
