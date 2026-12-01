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
    setState({ userId, data: {}, errors: {} });
    const unsubscribes = Object.entries(fields).map(([name, keys]) => onSnapshot(
      query(collection(db, name), where('userId', '==', userId)),
      (snapshot) => {
        if (!active) return;
        const items = snapshot.docs.map((document) => {
          const data = document.data();
          return { id: document.id, ...Object.fromEntries(keys.map((key) => [key, data[key]])) };
        });
        setState((previous) => previous?.userId === userId ? {
          ...previous,
          data: { ...previous.data, [name]: items },
          errors: { ...previous.errors, [name]: null },
        } : previous);
      },
      (error) => {
        console.error(`Unable to load workspace ${name}`, error);
        if (active) setState((previous) => previous?.userId === userId ? {
          ...previous,
          errors: { ...previous.errors, [name]: true },
        } : previous);
      },
    ));
    return () => { active = false; unsubscribes.forEach((unsubscribe) => unsubscribe()); };
  }, [userId]);

  if (!userId || state?.userId !== userId) return { data: {}, loading: true, error: false };
  return {
    data: state.data,
    loading: Object.keys(fields).some((key) => !state.data[key] && !state.errors[key]),
    error: Object.values(state.errors).some(Boolean),
  };
}
