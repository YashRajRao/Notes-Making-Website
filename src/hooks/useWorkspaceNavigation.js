import { useEffect, useState } from 'react';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { db } from '../config/firebase';

// Only retain fields needed for navigation; note contents remain in the existing views.
const fields = {
  subjects: ['title', 'description', 'icon', 'color', 'order', 'createdAt', 'updatedAt', 'isArchived'],
  topics: ['title', 'description', 'subjectId', 'order', 'createdAt', 'updatedAt', 'studyDate'],
  concepts: ['title', 'description', 'topicId', 'parentId', 'parentType', 'order', 'createdAt', 'updatedAt', 'isBookmarked', 'revisionStatus', 'tags', 'flashcards'],
};

export function useWorkspaceNavigation(userId) {
  const [state, setState] = useState(null);

  useEffect(() => {
    if (!userId) return undefined;
    let active = true;
    setState({ userId, data: {}, errors: {}, synced: {} });
    const unsubscribes = Object.entries(fields).map(([name, keys]) => onSnapshot(
      query(collection(db, name), where('userId', '==', userId)),
      { includeMetadataChanges: true },
      (snapshot) => {
        if (!active) return;
        const nextSynced = !snapshot.metadata.fromCache && !snapshot.metadata.hasPendingWrites;
        const hasDocChanges =
          typeof snapshot.docChanges !== 'function' || snapshot.docChanges().length > 0;

        setState((previous) => {
          if (previous?.userId !== userId) return previous;
          const canReuseItems = !hasDocChanges && Array.isArray(previous.data[name]);
          if (
            canReuseItems &&
            previous.synced[name] === nextSynced &&
            previous.errors[name] === null
          ) {
            return previous;
          }

          const items = canReuseItems
            ? previous.data[name]
            : snapshot.docs.map((document) => {
                const data = document.data();
                return { id: document.id, ...Object.fromEntries(keys.map((key) => [key, data[key]])) };
              });

          return {
            ...previous,
            data: canReuseItems ? previous.data : { ...previous.data, [name]: items },
            synced: { ...previous.synced, [name]: nextSynced },
            errors: { ...previous.errors, [name]: null },
          };
        });
      },
      (error) => {
        console.error(`Unable to load workspace ${name}`, error);
        if (active) setState((previous) => previous?.userId === userId ? {
          ...previous,
          synced: { ...previous.synced, [name]: false },
          errors: { ...previous.errors, [name]: true },
        } : previous);
      },
    ));
    return () => { active = false; unsubscribes.forEach((unsubscribe) => unsubscribe()); };
  }, [userId]);

  if (!userId || state?.userId !== userId) return { data: {}, loading: true, error: false };
  return {
    data: state.data,
    synced: state.synced,
    loading: Object.keys(fields).some((key) => !state.data[key] && !state.errors[key]),
    error: Object.values(state.errors).some(Boolean),
  };
}
