import { doc, runTransaction, serverTimestamp } from 'firebase/firestore';
import { db } from '../config/firebase';
import { isValidPlanDate, REVISION_STATUSES, validateFlashcard, validateTag } from './studyData';

// Transactions read the latest owned document so concurrent edits to different
// fields or devices do not replace each other or the existing note content.
export async function updateStudyConcept(userId, conceptId, change) {
  if (!userId || !conceptId) throw new Error('Sign in to update this concept.');
  if (typeof navigator !== 'undefined' && navigator.onLine === false) throw new Error('Connect to the internet to change study data.');
  const ref = doc(db, 'concepts', conceptId);
  return runTransaction(db, async (transaction) => {
    const snapshot = await transaction.get(ref);
    if (!snapshot.exists() || snapshot.data().userId !== userId) throw new Error('Concept not found or permission denied.');
    const data = snapshot.data();
    let patch;
    if (change.type === 'revision') {
      if (!REVISION_STATUSES.includes(change.value)) throw new Error('Invalid revision status.');
      patch = { revisionStatus: change.value };
    } else if (change.type === 'tag-add' || change.type === 'tag-remove') {
      const tag = validateTag(change.value);
      const tags = Array.isArray(data.tags) ? data.tags.filter((item) => typeof item === 'string') : [];
      if (change.type === 'tag-add') {
        if (tags.some((item) => item.toLocaleLowerCase() === tag.toLocaleLowerCase())) throw new Error('This tag already exists.');
        if (tags.length >= 12) throw new Error('A concept can have at most 12 tags.');
        patch = { tags: [...tags, tag] };
      } else patch = { tags: tags.filter((item) => item !== tag) };
    } else if (change.type === 'card-save' || change.type === 'card-delete') {
      if (typeof change.id !== 'string' || !change.id || change.id.length > 80) throw new Error('Invalid flashcard ID.');
      const cards = Array.isArray(data.flashcards) ? data.flashcards : [];
      if (change.edit || change.type === 'card-delete') {
        const latest = cards.find((card) => card.id === change.id);
        if (!latest) throw new Error('Flashcard no longer exists.');
        if (!change.expected || latest.question !== change.expected.question || latest.answer !== change.expected.answer) throw new Error('Flashcard changed on another device. Reload it before editing or deleting.');
      }
      if (change.type === 'card-delete') {
        patch = { flashcards: cards.filter((card) => card.id !== change.id) };
      } else {
        const { question, answer } = validateFlashcard(change.question, change.answer);
        if (!change.edit && cards.length >= 30) throw new Error('A concept can have at most 30 flashcards.');
        const card = { id: change.id, question, answer };
        patch = { flashcards: change.edit ? cards.map((item) => item.id === change.id ? card : item) : [...cards, card] };
      }
    } else throw new Error('Unknown study update.');
    transaction.update(ref, { ...patch, updatedAt: serverTimestamp() });
  });
}

export async function updateTopicPlan(userId, topicId, date) {
  if (!userId || !topicId) throw new Error('Sign in to plan a topic.');
  if (typeof navigator !== 'undefined' && navigator.onLine === false) throw new Error('Connect to the internet to update your planner.');
  if (date && !isValidPlanDate(date)) throw new Error('Please choose a valid date.');
  const ref = doc(db, 'topics', topicId);
  return runTransaction(db, async (transaction) => {
    const snapshot = await transaction.get(ref);
    if (!snapshot.exists() || snapshot.data().userId !== userId) throw new Error('Topic not found or permission denied.');
    transaction.update(ref, { studyDate: date || null, updatedAt: serverTimestamp() });
  });
}
