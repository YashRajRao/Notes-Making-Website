import { useCallback, useEffect, useMemo, useState } from 'react';
import { doc, updateDoc } from 'firebase/firestore';
import toast from 'react-hot-toast';
import { db } from '../config/firebase';
import { useAuth } from './AuthContext';
import { useWorkspaceNavigation } from '../hooks/useWorkspaceNavigation';
import { addRecent, SORT_OPTIONS } from '../utils/workspaceFeatures';
import { WorkspaceContext } from './useWorkspace';

const storageGet = (key, fallback) => { try { return localStorage.getItem(key) ?? fallback; } catch { return fallback; } };
const storageSet = (key, value) => { try { localStorage.setItem(key, value); } catch { /* Storage can be disabled by the browser. */ } };
const recentKey = (uid) => `advanced-notes:recent:${uid}`;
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

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    storageSet('advanced-notes:theme', theme);
  }, [theme]);
  useEffect(() => { setRecentState({ userId, items: userId ? readRecent(userId) : [] }); setPendingBookmarks({}); }, [userId]);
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
  const value = useMemo(() => ({ ...workspace, theme, setTheme, sort, setSort, recent: recentState.userId === userId ? recentState.items : [], recordRecent, clearRecent, toggleBookmark, pendingBookmarks }), [workspace, theme, sort, setSort, recentState, userId, recordRecent, clearRecent, toggleBookmark, pendingBookmarks]);
  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}

