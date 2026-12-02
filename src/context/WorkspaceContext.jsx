import { useCallback, useEffect, useMemo, useState, useRef } from 'react';
import { collection, doc, documentId, getDocFromServer, getDocsFromServer, query, updateDoc, where } from 'firebase/firestore';
import toast from 'react-hot-toast';
import { db } from '../config/firebase';
import { useAuth } from './AuthContext';
import { useWorkspaceNavigation } from '../hooks/useWorkspaceNavigation';
import { addRecent, indexWorkspace, SORT_OPTIONS } from '../utils/workspaceFeatures';
import { buildWorkspaceTree } from '../utils/workspaceTree';
import { WorkspaceContext } from './useWorkspace';
import { updateStudyConcept, updateTopicPlan } from '../utils/studyOperations';
import { saveOfflineNote, listOfflineNotes, deleteOfflineNote } from '../utils/offlineNotes';
import { extractPlainTextFromNote } from '../utils/fileUtils';
import { timestampMillis } from '../utils/workspaceFeatures';

const storageGet = (key, fallback) => { try { return localStorage.getItem(key) ?? fallback; } catch { return fallback; } };
const storageSet = (key, value) => { try { localStorage.setItem(key, value); } catch { /* Storage can be disabled by the browser. */ } };
const recentKey = (uid) => `advanced-notes:recent:${uid}`;
// Rules that read resource.data.userId reject a direct get of a missing document.
// The owner-constrained server query is authorized even when it returns no rows.
const ownedDocumentExists = async (kind, id, uid) => {
  const snapshot = await getDocsFromServer(query(
    collection(db, kind), where('userId', '==', uid), where(documentId(), '==', id),
  ));
  return !snapshot.empty;
};
const readRecent = (uid) => {
  try { const value = JSON.parse(storageGet(recentKey(uid), '[]')); return Array.isArray(value) ? value.filter((item) => item && typeof item.subjectId === 'string' && typeof item.topicId === 'string').slice(0, 20) : []; } catch { return []; }
};

export function WorkspaceProvider({ children }) {
  const { currentUser } = useAuth();
  const userId = currentUser?.uid;
  const workspace = useWorkspaceNavigation(userId);
  const [theme, setTheme] = useState(() => storageGet('advanced-notes:theme', 'light') === 'dark' ? 'dark' : 'light');
  const [sort, setSortState] = useState(() => { const value = storageGet('advanced-notes:sort', 'default'); return SORT_OPTIONS.includes(value) ? value : 'default'; });
  const [recentState, setRecentState] = useState({ userId: null, items: [] });
  const [pendingBookmarks, setPendingBookmarks] = useState({});
  const [pendingStudy, setPendingStudy] = useState({});
  const studyLocks = useRef(new Set());
  const currentUserRef = useRef(userId);
  currentUserRef.current = userId;
  const [offlineState, setOfflineState] = useState({ userId: null, notes: [], error: '' });
  const [online, setOnline] = useState(() => typeof navigator === 'undefined' || navigator.onLine);

  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    window.addEventListener('online', update); window.addEventListener('offline', update);
    return () => { window.removeEventListener('online', update); window.removeEventListener('offline', update); };
  }, []);
  useEffect(() => {
    let active = true;
    if (!userId) { setOfflineState({ userId: null, notes: [], error: '' }); return () => { active = false; }; }
    setOfflineState({ userId, notes: [], error: '' });
    listOfflineNotes(userId).then((notes) => { if (active) setOfflineState({ userId, notes, error: '' }); })
      .catch((error) => { if (active) setOfflineState({ userId, notes: [], error: error.message || 'Offline storage unavailable.' }); });
    return () => { active = false; };
  }, [userId]);

  // Only prune device copies after an authoritative server snapshot. A cached or
  // failed query must never be mistaken for a deletion.
  useEffect(() => {
    if (!userId || !online || !workspace.synced?.concepts || offlineState.userId !== userId) return undefined;
    const ids = new Set((workspace.data.concepts || []).map((item) => item.id));
    const stale = offlineState.notes.filter((note) => !ids.has(note.conceptId));
    if (!stale.length) return undefined;
    let active = true;
    (async () => {
      try {
        for (const note of stale) {
          if (!active) return;
          // Recheck against the server before destroying a local copy.
          const exists = await ownedDocumentExists('concepts', note.conceptId, userId);
          if (!active || currentUserRef.current !== userId) return;
          if (!exists) await deleteOfflineNote(userId, note.conceptId);
        }
        const notes = await listOfflineNotes(userId);
        if (active && currentUserRef.current === userId) setOfflineState({ userId, notes, error: '' });
      } catch (error) {
        if (active) setOfflineState((old) => ({ ...old, error: error.message || 'Could not reconcile offline notes.' }));
      }
    })();
    return () => { active = false; };
  }, [userId, online, workspace.synced?.concepts, workspace.data.concepts, offlineState.userId, offlineState.notes]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    storageSet('advanced-notes:theme', theme);
  }, [theme]);
  useEffect(() => { setRecentState({ userId, items: userId ? readRecent(userId) : [] }); setPendingBookmarks({}); setPendingStudy({}); studyLocks.current.clear(); }, [userId]);
  useEffect(() => {
    if (!userId || !online || workspace.error || recentState.userId !== userId ||
        !['subjects', 'topics', 'concepts'].every((name) => workspace.synced?.[name])) return undefined;
    const index = indexWorkspace(buildWorkspaceTree(workspace.data));
    const reachable = new Set(index.filter((entry) => entry.type !== 'subject').map((entry) => `${entry.type}:${entry.item.id}`));
    const candidates = recentState.items.filter((item) => !reachable.has(item.conceptId ? `concept:${item.conceptId}` : `topic:${item.topicId}`));
    if (!candidates.length) return undefined;
    let active = true;
    (async () => {
      try {
        const missing = new Set();
        for (const item of candidates) {
          const kind = item.conceptId ? 'concepts' : 'topics';
          const id = item.conceptId || item.topicId;
          if (!await ownedDocumentExists(kind, id, userId)) missing.add(`${kind}:${id}`);
        }
        if (!active || !missing.size || currentUserRef.current !== userId) return;
        setRecentState((previous) => {
          if (previous.userId !== userId) return previous;
          const items = previous.items.filter((item) => !missing.has(item.conceptId ? `concepts:${item.conceptId}` : `topics:${item.topicId}`));
          storageSet(recentKey(userId), JSON.stringify(items));
          return { userId, items };
        });
      } catch (error) { console.error('Could not reconcile recent items', error); }
    })();
    return () => { active = false; };
  }, [userId, online, workspace.data, workspace.error, workspace.synced, recentState]);
  const setSort = useCallback((value) => { if (SORT_OPTIONS.includes(value)) { setSortState(value); storageSet('advanced-notes:sort', value); } }, []);
  const recordRecent = useCallback((subject, topic, concept) => {
    if (!userId || !subject?.id || !topic?.id) return;
    setRecentState((previous) => {
      const items = addRecent(previous.userId === userId ? previous.items : readRecent(userId), { subjectId: subject.id, topicId: topic.id, conceptId: concept?.id });
      storageSet(recentKey(userId), JSON.stringify(items));
      return { userId, items };
    });
  }, [userId]);
  const clearRecent = useCallback(() => { if (!userId) return; storageSet(recentKey(userId), '[]'); setRecentState({ userId, items: [] }); }, [userId]);
  const toggleBookmark = useCallback(async (concept) => {
    if (!userId || !concept?.id || pendingBookmarks[concept.id]) return;
    // Only update concepts present in this signed-in user's query result.
    const current = workspace.data.concepts?.find((item) => item.id === concept.id);
    if (!current) { toast.error('Concept is unavailable. Please refresh and try again.'); return; }
    setPendingBookmarks((old) => ({ ...old, [concept.id]: true }));
    try {
      await updateDoc(doc(db, 'concepts', concept.id), { isBookmarked: !current.isBookmarked });
      toast.success(current.isBookmarked ? 'Bookmark removed' : 'Concept bookmarked');
    } catch (error) {
      console.error('Bookmark update failed', error);
      toast.error('Could not update bookmark. Check your connection or permissions.');
    } finally {
      setPendingBookmarks((old) => { const next = { ...old }; delete next[concept.id]; return next; });
    }
  }, [userId, pendingBookmarks, workspace.data.concepts]);
  const performStudyUpdate = useCallback(async (kind, id, change) => {
    const key = `${kind}:${id}`;
    if (!userId || !id || studyLocks.current.has(key)) return false;
    studyLocks.current.add(key);
    setPendingStudy((old) => ({ ...old, [key]: true }));
    try {
      if (kind === 'concept') await updateStudyConcept(userId, id, change);
      else await updateTopicPlan(userId, id, change);
      toast.success('Study details saved');
      return true;
    } catch (error) {
      console.error('Study update failed', error);
      toast.error(error.message || 'Could not save study details.');
      return false;
    } finally {
      studyLocks.current.delete(key);
      if (currentUserRef.current === userId) setPendingStudy((old) => { const next = { ...old }; delete next[key]; return next; });
    }
  }, [userId]);
  const saveSelectedOffline = useCallback(async (subject, topic, concept) => {
    if (!userId || !concept?.id) return false;
    if (typeof navigator !== 'undefined' && navigator.onLine === false) { toast.error('Connect to the internet to save or refresh a note.'); return false; }
    try {
      // A server read ensures the snapshot is current and still belongs to this user.
      const snapshot = await getDocFromServer(doc(db, 'concepts', concept.id));
      if (!snapshot.exists() || snapshot.data().userId !== userId) throw new Error('Concept not found or permission denied.');
      const data = snapshot.data();
      if (currentUserRef.current !== userId) throw new Error('Account changed. Please try again.');
      let content = data.content;
      if (typeof content === 'string') { try { content = JSON.parse(content); } catch { /* Legacy plain text. */ } }
      const rawText = typeof content === 'string' ? content : content?.content || '';
      const text = extractPlainTextFromNote(rawText);
      if (!text.trim()) throw new Error('This concept has no text to save offline. Attachments require internet.');
      const updated = timestampMillis(data.updatedAt);
      await saveOfflineNote({ userId, conceptId: concept.id, title: data.title || 'Untitled concept', subjectTitle: subject?.title || '', topicTitle: topic?.title || '', text, sourceUpdatedAt: updated ? new Date(updated).toISOString() : null, savedAt: new Date().toISOString() });
      const notes = await listOfflineNotes(userId);
      if (currentUserRef.current === userId) setOfflineState({ userId, notes, error: '' });
      toast.success('Offline copy saved on this device');
      return true;
    } catch (error) {
      console.error('Offline note save failed', error);
      toast.error(error.message || 'Could not save offline copy.');
      return false;
    }
  }, [userId]);
  const removeSelectedOffline = useCallback(async (conceptId) => {
    if (!userId) return false;
    try {
      await deleteOfflineNote(userId, conceptId);
      const notes = await listOfflineNotes(userId);
      if (currentUserRef.current === userId) setOfflineState({ userId, notes, error: '' });
      toast.success('Offline copy removed');
      return true;
    } catch (error) { toast.error(error.message || 'Could not remove offline copy.'); return false; }
  }, [userId]);
  const value = useMemo(() => ({ ...workspace, theme, setTheme, sort, setSort, recent: recentState.userId === userId ? recentState.items : [], recordRecent, clearRecent, toggleBookmark, pendingBookmarks,
    performStudyUpdate, pendingStudy, online, offlineNotes: offlineState.userId === userId ? offlineState.notes : [], offlineError: offlineState.userId === userId ? offlineState.error : '', saveSelectedOffline, removeSelectedOffline,
  }), [workspace, theme, sort, setSort, recentState, userId, recordRecent, clearRecent, toggleBookmark, pendingBookmarks, performStudyUpdate, pendingStudy, online, offlineState, saveSelectedOffline, removeSelectedOffline]);
  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}
