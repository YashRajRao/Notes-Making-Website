
import { useState, useEffect } from 'react';
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  where,
  onSnapshot,
  orderBy,
  serverTimestamp,
  getDoc
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

// Production logging
const logOperation = (operation, status, details = {}) => {
  const log = {
    operation,
    status,
    timestamp: new Date().toISOString(),
    ...details
  };
  console.log(`[useNotes] ${operation}:`, log);
  return log;
};

const logError = (operation, error, context = {}) => {
  const errorLog = {
    operation,
    error: error.message,
    code: error.code,
    stack: error.stack,
    timestamp: new Date().toISOString(),
    ...context
  };
  console.error(`[useNotes] ERROR in ${operation}:`, errorLog);
  // TODO: Send to error tracking service
  return errorLog;
};

// Input validation
const validateNoteData = (data) => {
  if (!data || typeof data !== 'object') {
    throw new Error('Invalid note data');
  }
  
  if (!data.title || typeof data.title !== 'string' || data.title.trim().length === 0) {
    throw new Error('Note title is required');
  }
  
  if (data.title.length > 200) {
    throw new Error('Note title must be less than 200 characters');
  }
  
  if (!data.content || typeof data.content !== 'string' || data.content.trim().length === 0) {
    throw new Error('Note content is required');
  }
  
  if (data.content.length > 50000) {
    throw new Error('Note content must be less than 50,000 characters');
  }
  
  const validCategories = ['Personal', 'Work', 'Ideas', 'Todo'];
  if (data.category && !validCategories.includes(data.category)) {
    throw new Error('Invalid category');
  }
  
  return true;
};

export const useNotes = () => {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { currentUser } = useAuth();

  useEffect(() => {
    if (!currentUser) {
      setNotes([]);
      setLoading(false);
      setError(null);
      logOperation('FetchNotes', 'skipped', { reason: 'No user' });
      return;
    }

    let unsubscribe = () => {};
    let isSubscribed = true;

    const setupListener = () => {
      try {
        logOperation('FetchNotes', 'setup_started', { userId: currentUser.uid });

        const notesQuery = query(
          collection(db, 'notes'),
          where('userId', '==', currentUser.uid),
          orderBy('createdAt', 'desc')
        );

        unsubscribe = onSnapshot(
          notesQuery,
          (snapshot) => {
            if (!isSubscribed) {
              logOperation('FetchNotes', 'ignored', { reason: 'Component unmounted' });
              return;
            }

            try {
              const notesData = snapshot.docs.map((doc) => {
                const data = doc.data();
                
                // Validate data structure
                if (!data.title || !data.content) {
                  console.warn(`[useNotes] Invalid note data for doc ${doc.id}`);
                }
                
                return {
                  id: doc.id,
                  ...data,
                };
              });

              logOperation('FetchNotes', 'success', { 
                count: notesData.length,
                userId: currentUser.uid 
              });

              setNotes(notesData);
              setError(null);
              setLoading(false);
            } catch (parseError) {
              logError('ParseNotes', parseError);
              setError('Failed to parse notes data');
              setLoading(false);
              toast.error('Failed to load notes data');
            }
          },
          (err) => {
            if (!isSubscribed) return;

            logError('NotesListener', err, { userId: currentUser.uid });
            setError(err.message || 'Failed to load notes');
            setLoading(false);
            
            if (err.code === 'permission-denied') {
              toast.error('Permission denied. Please check your access.');
            } else if (err.code === 'failed-precondition') {
              toast.error('Database index required. Please contact support.');
            } else {
              toast.error('Failed to load notes');
            }
          }
        );
      } catch (setupError) {
        logError('SetupNotesListener', setupError);
        setError('Failed to setup notes listener');
        setLoading(false);
        toast.error('Failed to initialize notes');
      }
    };

    setupListener();

    return () => {
      isSubscribed = false;
      unsubscribe();
      logOperation('Cleanup', 'success', { component: 'NotesListener' });
    };
  }, [currentUser]);

  const addNote = async (noteData) => {
    const operationId = `add-note-${Date.now()}`;
    
    try {
      logOperation('AddNote', 'started', { operationId });

      // Validate input
      validateNoteData(noteData);

      if (!currentUser) {
        throw new Error('User not authenticated');
      }

      // Sanitize data
      const sanitizedData = {
        title: noteData.title.trim(),
        content: noteData.content.trim(),
        category: noteData.category || 'Personal',
        color: noteData.color || '#fef3c7',
        userId: currentUser.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      const docRef = await addDoc(collection(db, 'notes'), sanitizedData);

      logOperation('AddNote', 'success', { 
        operationId, 
        noteId: docRef.id,
        category: sanitizedData.category 
      });

      toast.success('Note created successfully!');
      return docRef.id;
    } catch (err) {
      logError('AddNote', err, { operationId, noteData });
      setError(err.message);
      toast.error(err.message || 'Failed to create note');
      throw err;
    }
  };

  const updateNote = async (noteId, noteData) => {
    const operationId = `update-note-${Date.now()}`;
    
    try {
      logOperation('UpdateNote', 'started', { operationId, noteId });

      // Validate inputs
      if (!noteId || typeof noteId !== 'string') {
        throw new Error('Invalid note ID');
      }

      validateNoteData(noteData);

      if (!currentUser) {
        throw new Error('User not authenticated');
      }

      // Verify note exists and belongs to user
      const noteRef = doc(db, 'notes', noteId);
      const noteDoc = await getDoc(noteRef);

      if (!noteDoc.exists()) {
        throw new Error('Note not found');
      }

      if (noteDoc.data().userId !== currentUser.uid) {
        throw new Error('Permission denied - You do not own this note');
      }

      // Sanitize data
      const sanitizedData = {
        title: noteData.title.trim(),
        content: noteData.content.trim(),
        category: noteData.category || 'Personal',
        color: noteData.color || '#fef3c7',
        updatedAt: serverTimestamp(),
      };

      await updateDoc(noteRef, sanitizedData);

      logOperation('UpdateNote', 'success', { operationId, noteId });
      toast.success('Note updated successfully!');
    } catch (err) {
      logError('UpdateNote', err, { operationId, noteId });
      setError(err.message);
      toast.error(err.message || 'Failed to update note');
      throw err;
    }
  };

  const deleteNote = async (noteId) => {
    const operationId = `delete-note-${Date.now()}`;
    
    try {
      logOperation('DeleteNote', 'started', { operationId, noteId });

      if (!noteId || typeof noteId !== 'string') {
        throw new Error('Invalid note ID');
      }

      if (!currentUser) {
        throw new Error('User not authenticated');
      }

      // Verify note exists and belongs to user
      const noteRef = doc(db, 'notes', noteId);
      const noteDoc = await getDoc(noteRef);

      if (!noteDoc.exists()) {
        throw new Error('Note not found');
      }

      if (noteDoc.data().userId !== currentUser.uid) {
        throw new Error('Permission denied - You do not own this note');
      }

      await deleteDoc(noteRef);

      logOperation('DeleteNote', 'success', { operationId, noteId });
      toast.success('Note deleted successfully!');
    } catch (err) {
      logError('DeleteNote', err, { operationId, noteId });
      setError(err.message);
      toast.error(err.message || 'Failed to delete note');
      throw err;
    }
  };

  return {
    notes,
    loading,
    error,
    addNote,
    updateNote,
    deleteNote,
  };
};