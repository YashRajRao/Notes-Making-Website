import { useEffect, useState } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import toast from 'react-hot-toast';
import { db } from '../../config/firebase';
import { useAuth } from '../../context/AuthContext';
import { backendDeletionEnabled, cancelBackendDeletion, deleteWithBackend } from '../../utils/backendDeletion';

export default function DeletionStatus() {
  const { currentUser } = useAuth();
  const [state, setState] = useState({ uid: null, job: null, error: false });
  const [pending, setPending] = useState(false);
  useEffect(() => {
    if (!backendDeletionEnabled || !currentUser?.uid) return undefined;
    return onSnapshot(doc(db, 'deletionLocks', currentUser.uid),
      (snapshot) => setState({ uid: currentUser.uid, job: snapshot.exists() ? snapshot.data() : null, error: false }),
      () => setState({ uid: currentUser.uid, job: null, error: true }));
  }, [currentUser?.uid]);
  if (!backendDeletionEnabled || state.uid !== currentUser?.uid) return null;
  if (state.error) return <div role="alert" className="bg-red-50 px-4 py-2 text-center text-xs text-red-800">Unable to check deletion status. Verify access rules and your connection.</div>;
  const job = state.job;
  if (!job) return null;
  const run = async (cancel) => {
    setPending(true);
    try {
      if (cancel) { await cancelBackendDeletion(); toast.success('Deletion preparation canceled.'); }
      else { await deleteWithBackend(job.kind, job.targetId); toast.success('Deletion completed.'); }
    } catch (error) { toast.error(error.message || 'Unable to update deletion. Try again.'); }
    finally { setPending(false); }
  };
  return <div role="status" className="flex flex-wrap items-center justify-center gap-2 bg-amber-50 px-4 py-2 text-xs text-amber-900">
    <span>Deletion {job.phase === 'preparing' ? 'is preparing' : job.phase === 'deletingAssets' ? `removing uploaded files: ${job.doneAssets || 0} of ${job.totalAssets || 0}` : `in progress: ${job.nextPage || 0} of ${job.totalPages || 0} batches`}. Workspace changes are paused until it finishes.</span>
    {job.error && <span>{job.error}</span>}
    <button type="button" onClick={() => run(false)} disabled={pending} className="rounded border border-amber-500 px-2 py-1 font-medium disabled:opacity-50">Retry</button>
    {job.phase === 'preparing' && <button type="button" onClick={() => run(true)} disabled={pending} className="rounded border border-amber-500 px-2 py-1 font-medium disabled:opacity-50">Cancel preparation</button>}
  </div>;
}
