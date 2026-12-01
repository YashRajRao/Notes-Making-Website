import { createContext, useContext } from 'react';

export const WorkspaceContext = createContext(null);
// A benign default keeps standalone component tests and previews usable.
const fallback = { data: {}, loading: true, error: false, theme: 'light', setTheme: () => {}, sort: 'default', setSort: () => {}, recent: [], recordRecent: () => {}, clearRecent: () => {}, toggleBookmark: () => {}, pendingBookmarks: {} };
export function useWorkspace() { return useContext(WorkspaceContext) || fallback; }
