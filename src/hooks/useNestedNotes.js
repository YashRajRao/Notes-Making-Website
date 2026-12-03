
import { useState, useEffect, useCallback } from 'react';
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  serverTimestamp,
  writeBatch,
  query,
  where,
  getDocs,
  getDocsFromServer,
  getDoc,
  getDocFromServer,
  onSnapshot,
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { backendDeletionEnabled, deleteWithBackend } from '../utils/backendDeletion';

// ============================================
// LOGGING UTILITIES
// ============================================
const logOperation = (operation, status, details = {}) => {
  const log = {
    operation,
    status,
    timestamp: new Date().toISOString(),
    ...details
  };
  if (import.meta.env.DEV) {
    console.log(`[useNestedNotes] ${operation}:`, log);
  }
  return log;
};

const logError = (operation, error, context = {}) => {
  const errorLog = {
    operation,
    error: error.message,
    code: error.code,
    timestamp: new Date().toISOString(),
    ...context
  };
  console.error(`[useNestedNotes] ERROR in ${operation}:`, errorLog);
  return errorLog;
};

// ============================================
// HELPER UTILITIES
// ============================================

// Generate safe order number (0-999999)
const generateOrderNumber = () => {
  return Math.floor(Math.random() * 999999);
};

// Parse JSON content safely
export const parseConceptContent = (content) => {
  if (!content) return null;
  
  if (typeof content === 'string') {
    try {
      return JSON.parse(content);
    } catch (e) {
      return content;
    }
  }
  
  return content;
};

// ============================================
// MAIN HOOK
// ============================================
export const useNestedNotes = (options = {}) => {
  const { subscribeSubjects = true } = options;
  const { currentUser } = useAuth();
  
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(subscribeSubjects);
  const [error, setError] = useState(null);

  // ============================================
  // IMAGE UPLOAD FUNCTION (Base64 - FREE, No Firebase Storage)
  // ============================================
  const uploadImage = useCallback(async (file, folder = 'subjects') => {
    try {
      if (!currentUser) {
        throw new Error('User not authenticated');
      }
      
      // Validate file type
      const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
      if (!validTypes.includes(file.type.toLowerCase())) {
        throw new Error('Invalid file type. Please use JPEG, PNG, GIF, or WebP.');
      }
      
      // Validate file size (max 5MB before compression)
      const maxSize = 5 * 1024 * 1024;
      if (file.size > maxSize) {
        throw new Error('File size must be less than 5MB');
      }

      logOperation('UploadImage', 'started', { 
        fileName: file.name, 
        fileSize: file.size,
        type: 'base64-compression' 
      });

      // Compress and convert to base64
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        
        reader.onload = (event) => {
          const img = new Image();
          
          img.onload = () => {
            try {
              // Create canvas for compression
              const canvas = document.createElement('canvas');
              const ctx = canvas.getContext('2d');
              
              // Calculate new dimensions (max 600px for thumbnails)
              let { width, height } = img;
              const maxDimension = 600;
              
              if (width > maxDimension || height > maxDimension) {
                if (width > height) {
                  height = Math.round((height / width) * maxDimension);
                  width = maxDimension;
                } else {
                  width = Math.round((width / height) * maxDimension);
                  height = maxDimension;
                }
              }
              
              canvas.width = width;
              canvas.height = height;
              
              // Draw image on canvas
              ctx.drawImage(img, 0, 0, width, height);
              
              // Convert to JPEG with compression (0.6 quality)
              let compressedBase64 = canvas.toDataURL('image/jpeg', 0.6);
              
              // Check size and reduce quality if needed
              let sizeInKB = (compressedBase64.length * 0.75) / 1024;
              
              if (sizeInKB > 400) {
                // Try lower quality
                compressedBase64 = canvas.toDataURL('image/jpeg', 0.4);
                sizeInKB = (compressedBase64.length * 0.75) / 1024;
              }
              
              if (sizeInKB > 450) {
                // Even lower for very large images
                compressedBase64 = canvas.toDataURL('image/jpeg', 0.3);
                sizeInKB = (compressedBase64.length * 0.75) / 1024;
              }

              const finalSizeKB = Math.round(sizeInKB);
              
              logOperation('UploadImage', 'success', { 
                type: 'base64',
                originalSize: `${Math.round(file.size / 1024)}KB`,
                compressedSize: `${finalSizeKB}KB`,
                dimensions: `${width}x${height}`
              });
              
              resolve(compressedBase64);
              
            } catch (canvasError) {
              logError('UploadImage-Canvas', canvasError);
              reject(new Error('Failed to compress image'));
            }
          };
          
          img.onerror = () => {
            reject(new Error('Failed to load image'));
          };
          
          img.src = event.target.result;
        };
        
        reader.onerror = () => {
          reject(new Error('Failed to read file'));
        };
        
        reader.readAsDataURL(file);
      });

    } catch (error) {
      logError('UploadImage', error);
      throw error;
    }
  }, [currentUser]);

  // ============================================
  // IMAGE DELETE FUNCTION (Base64 - Nothing to delete)
  // ============================================
  const deleteImage = useCallback(async (imageUrl) => {
    // Base64 images are stored in Firestore document
    // They get deleted automatically when document is updated/deleted
    // No external storage to clean up
    logOperation('DeleteImage', 'skipped', { 
      reason: 'Base64 stored in document, auto-deleted with document' 
    });
    return;
  }, []);

  // ============================================
  // FETCH SUBJECTS (Real-time)
  // ============================================
  useEffect(() => {
    if (!subscribeSubjects) {
      setLoading(false);
      return;
    }

    if (!currentUser) {
      setSubjects([]);
      setLoading(false);
      setError(null);
      logOperation('FetchSubjects', 'skipped', { reason: 'No user' });
      return;
    }

    let unsubscribe = () => {};

    try {
      logOperation('FetchSubjects', 'started', { userId: currentUser.uid });

      const subjectsQuery = query(
        collection(db, 'subjects'),
        where('userId', '==', currentUser.uid)
      );

      unsubscribe = onSnapshot(
        subjectsQuery,
        (snapshot) => {
          try {
            const subjectsData = snapshot.docs
              .map((doc) => ({
                id: doc.id,
                ...doc.data(),
              }))
              .sort((a, b) => {
                const timeA = a.createdAt?.toMillis?.() || 0;
                const timeB = b.createdAt?.toMillis?.() || 0;
                return timeB - timeA;
              });

            logOperation('FetchSubjects', 'success', { 
              count: subjectsData.length,
              userId: currentUser.uid 
            });

            setSubjects(subjectsData);
            setError(null);
            setLoading(false);
          } catch (parseError) {
            logError('ParseSubjects', parseError);
            setError('Failed to parse subjects data');
            setSubjects([]);
            setLoading(false);
          }
        },
        (err) => {
          logError('SubjectsListener', err, { userId: currentUser.uid });
          setError(err.message || 'Failed to load subjects');
          setSubjects([]);
          setLoading(false);
          
          if (err.code === 'permission-denied') {
            toast.error('Permission denied. Please check your access.');
          } else {
            toast.error('Failed to load subjects');
          }
        }
      );
    } catch (setupError) {
      logError('SetupSubjectsListener', setupError);
      setError('Failed to setup subjects listener');
      setSubjects([]);
      setLoading(false);
    }

    return () => {
      unsubscribe();
      logOperation('Cleanup', 'success', { component: 'SubjectsListener' });
    };
  }, [currentUser, subscribeSubjects]);

  // ============================================
  // CREATE SUBJECT
  // ============================================
  const createSubject = useCallback(async (subjectData) => {
    const operationId = `create-subject-${Date.now()}`;

    try {
      logOperation('CreateSubject', 'started', { operationId });

      if (!currentUser) {
        throw new Error('User not authenticated');
      }

      if (!subjectData.title || subjectData.title.trim().length === 0) {
        throw new Error('Subject title is required');
      }

      const subject = {
        title: subjectData.title.trim(),
        description: subjectData.description?.trim() || '',
        icon: subjectData.icon || 'FiBook',
        color: subjectData.color || '#1F2937',
        thumbnailUrl: subjectData.thumbnailUrl || '',
        type: 'subject',
        level: 0,
        order: subjectData.order || generateOrderNumber(),
        parentId: null,
        parentType: null,
        isFavorite: false,
        isArchived: false,
        statistics: {
          totalTopics: 0,
          completedTopics: 0,
          totalConcepts: 0,
        },
        userId: currentUser.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      const docRef = await addDoc(collection(db, 'subjects'), subject);

      logOperation('CreateSubject', 'success', { 
        operationId, 
        subjectId: docRef.id 
      });

      toast.success('Subject created successfully!');
      return docRef.id;

    } catch (error) {
      logError('CreateSubject', error, { operationId });
      toast.error(error.message || 'Failed to create subject');
      throw error;
    }
  }, [currentUser]);

  // ============================================
  // UPDATE SUBJECT
  // ============================================
  const updateSubject = useCallback(async (subjectId, updates) => {
    const operationId = `update-subject-${Date.now()}`;

    try {
      logOperation('UpdateSubject', 'started', { operationId, subjectId });

      if (!currentUser) {
        throw new Error('User not authenticated');
      }

      if (!subjectId) {
        throw new Error('Subject ID is required');
      }

      const subjectRef = doc(db, 'subjects', subjectId);
      const subjectDoc = await getDoc(subjectRef);

      if (!subjectDoc.exists()) {
        throw new Error('Subject not found');
      }

      if (subjectDoc.data().userId !== currentUser.uid) {
        throw new Error('Permission denied');
      }

      // Note: For base64, we don't need to delete old images
      // They're replaced in the document automatically

      const updateData = {
        ...updates,
        type: 'subject',
        updatedAt: serverTimestamp(),
      };

      // Remove undefined values
      Object.keys(updateData).forEach(key => {
        if (updateData[key] === undefined) {
          delete updateData[key];
        }
      });

      await updateDoc(subjectRef, updateData);

      logOperation('UpdateSubject', 'success', { operationId, subjectId });
      toast.success('Subject updated successfully!');

    } catch (error) {
      logError('UpdateSubject', error, { operationId, subjectId });
      toast.error(error.message || 'Failed to update subject');
      throw error;
    }
  }, [currentUser]);

  // ============================================
  // DELETE SUBJECT
  // ============================================
  // ============================================
  // GET ALL NESTED CONCEPTS (Recursive Helper)
  // ============================================
  const getAllNestedConcepts = useCallback(async (conceptId, { serverOnly = false } = {}) => {
    if (!currentUser || !conceptId) throw new Error('Cannot collect descendants without a signed-in user and concept.');
    const roots = Array.isArray(conceptId) ? conceptId : [conceptId];
    const visited = new Set(roots);
    const pending = [...roots];
    const descendants = [];
    while (pending.length) {
      const targetId = pending.pop();
      // Fail the deletion if any lookup fails; otherwise descendants could be orphaned.
      const read = serverOnly ? getDocsFromServer : getDocs;
      const snapshot = await read(query(
        collection(db, 'concepts'),
        where('parentId', '==', targetId),
        where('userId', '==', currentUser.uid)
      ));
      for (const child of snapshot.docs) {
        if (visited.has(child.id)) continue;
        visited.add(child.id);
        descendants.push(child.id);
        pending.push(child.id);
      }
    }
    return descendants;
  }, [currentUser]);

  const verifyConceptOwnership = useCallback(async (conceptIds) => {
    // Verify on the server, not a stale UI snapshot. The client-only flow
    // deletes notes only; remote files are explicitly excluded and warned about.
    for (let i = 0; i < conceptIds.length; i += 25) {
      const snapshots = await Promise.all(conceptIds.slice(i, i + 25).map((id) =>
        getDocFromServer(doc(db, 'concepts', id))));
      for (const snapshot of snapshots) {
        if (!snapshot.exists() || snapshot.data().userId !== currentUser.uid) {
          throw new Error('A concept changed or is unavailable. Nothing was deleted; retry.');
        }
      }
    }
  }, [currentUser]);

  const deleteSubject = useCallback(async (subjectId) => {
    const operationId = `delete-subject-${Date.now()}`;

    try {
      logOperation('DeleteSubject', 'started', { operationId, subjectId });

      if (!currentUser) {
        throw new Error('User not authenticated');
      }
      if (backendDeletionEnabled) {
        await deleteWithBackend('subject', subjectId);
        toast.success('Subject and its contents deleted.');
        return;
      }

      const subjectSnapshot = await getDocFromServer(doc(db, 'subjects', subjectId));
      if (!subjectSnapshot.exists() || subjectSnapshot.data().userId !== currentUser.uid) throw new Error('Subject not found or permission denied.');

      // Get all topics under this subject
      const topicsQuery = query(
        collection(db, 'topics'),
        where('subjectId', '==', subjectId),
        where('userId', '==', currentUser.uid)
      );

      const topicsSnapshot = await getDocsFromServer(topicsQuery);

      const batch = writeBatch(db);
      const conceptIdsToDelete = new Set();

      // Delete all concepts under each topic
      for (const topicDoc of topicsSnapshot.docs) {
        const conceptsByTopicQuery = query(
          collection(db, 'concepts'),
          where('topicId', '==', topicDoc.id),
          where('userId', '==', currentUser.uid)
        );

        const conceptsByParentQuery = query(
          collection(db, 'concepts'),
          where('parentId', '==', topicDoc.id),
          where('parentType', '==', 'topic'),
          where('userId', '==', currentUser.uid)
        );

        const [byTopicSnap, byParentSnap] = await Promise.all([
          getDocsFromServer(conceptsByTopicQuery),
          getDocsFromServer(conceptsByParentQuery),
        ]);

        byTopicSnap.docs.forEach((conceptDoc) => conceptIdsToDelete.add(conceptDoc.id));

        // Older descendants may not have topicId, even when their parent does.
        const roots = [...new Set([...byTopicSnap.docs, ...byParentSnap.docs].map((item) => item.id))];
        roots.forEach((id) => conceptIdsToDelete.add(id));
        const nestedIds = await getAllNestedConcepts(roots, { serverOnly: true });
        nestedIds.forEach((id) => conceptIdsToDelete.add(id));

        batch.delete(topicDoc.ref);
      }

      if (conceptIdsToDelete.size + topicsSnapshot.size + 1 > 500) {
        throw new Error('Too many items to delete safely in one operation. Delete smaller topics first.');
      }
      await verifyConceptOwnership([...conceptIdsToDelete]);
      conceptIdsToDelete.forEach((conceptId) => {
        batch.delete(doc(db, 'concepts', conceptId));
      });

      // Delete the subject document
      batch.delete(doc(db, 'subjects', subjectId));

      await batch.commit();

      logOperation('DeleteSubject', 'success', { 
        operationId, 
        subjectId,
        topicsDeleted: topicsSnapshot.size,
        conceptsDeleted: conceptIdsToDelete.size
      });

      toast.success(
        `Subject, ${topicsSnapshot.size} topic(s), and ${conceptIdsToDelete.size} concept(s) deleted!`
      );

    } catch (error) {
      logError('DeleteSubject', error, { operationId, subjectId });
      toast.error(error.message || 'Failed to delete subject');
      throw error;
    }
  }, [currentUser, getAllNestedConcepts, verifyConceptOwnership]);

  // ============================================
  // TOGGLE FAVORITE
  // ============================================
  const toggleFavorite = useCallback(async (subjectId) => {
    const operationId = `toggle-favorite-${Date.now()}`;

    try {
      logOperation('ToggleFavorite', 'started', { operationId, subjectId });

      if (!currentUser) {
        throw new Error('User not authenticated');
      }

      const subjectRef = doc(db, 'subjects', subjectId);
      const subjectDoc = await getDoc(subjectRef);

      if (!subjectDoc.exists()) {
        throw new Error('Subject not found');
      }

      const currentData = subjectDoc.data();
      const newFavoriteStatus = !currentData.isFavorite;

      await updateDoc(subjectRef, {
        isFavorite: newFavoriteStatus,
        updatedAt: serverTimestamp(),
      });

      logOperation('ToggleFavorite', 'success', { 
        operationId, 
        subjectId,
        newValue: newFavoriteStatus 
      });

      toast.success(
        newFavoriteStatus 
          ? 'Added to favorites' 
          : 'Removed from favorites'
      );

    } catch (error) {
      logError('ToggleFavorite', error, { operationId, subjectId });
      toast.error('Failed to update favorite status');
      throw error;
    }
  }, [currentUser]);

  // ============================================
  // TOGGLE ARCHIVE
  // ============================================
  const toggleArchive = useCallback(async (subjectId) => {
    const operationId = `toggle-archive-${Date.now()}`;

    try {
      logOperation('ToggleArchive', 'started', { operationId, subjectId });

      if (!currentUser) {
        throw new Error('User not authenticated');
      }

      const subjectRef = doc(db, 'subjects', subjectId);
      const subjectDoc = await getDoc(subjectRef);

      if (!subjectDoc.exists()) {
        throw new Error('Subject not found');
      }

      const currentData = subjectDoc.data();
      const newArchiveStatus = !currentData.isArchived;

      await updateDoc(subjectRef, {
        isArchived: newArchiveStatus,
        updatedAt: serverTimestamp(),
      });

      logOperation('ToggleArchive', 'success', { 
        operationId, 
        subjectId,
        newValue: newArchiveStatus 
      });

      toast.success(
        newArchiveStatus 
          ? 'Archived successfully' 
          : 'Restored from archive'
      );

    } catch (error) {
      logError('ToggleArchive', error, { operationId, subjectId });
      toast.error('Failed to update archive status');
      throw error;
    }
  }, [currentUser]);

  // ============================================
  // UPDATE SUBJECT STATISTICS (Helper)
  // ============================================
  const updateSubjectStatistics = useCallback(async (subjectId) => {
    try {
      if (!currentUser || !subjectId) return;

      const topicsQuery = query(
        collection(db, 'topics'),
        where('subjectId', '==', subjectId),
        where('userId', '==', currentUser.uid)
      );
      const topicsSnapshot = await getDocs(topicsQuery);
      const totalTopics = topicsSnapshot.size;

      let completedTopics = 0;
      topicsSnapshot.docs.forEach((topicDoc) => {
        if (topicDoc.data().status === 'completed') {
          completedTopics++;
        }
      });

      const conceptIdSet = new Set();
      await Promise.all(
        topicsSnapshot.docs.map(async (topicDoc) => {
          const byTopicQuery = query(
            collection(db, 'concepts'),
            where('topicId', '==', topicDoc.id),
            where('userId', '==', currentUser.uid)
          );
          const byParentQuery = query(
            collection(db, 'concepts'),
            where('parentId', '==', topicDoc.id),
            where('parentType', '==', 'topic'),
            where('userId', '==', currentUser.uid)
          );
          const [byTopicSnap, byParentSnap] = await Promise.all([
            getDocs(byTopicQuery),
            getDocs(byParentQuery),
          ]);
          byTopicSnap.docs.forEach((cDoc) => conceptIdSet.add(cDoc.id));
          await Promise.all(
            byParentSnap.docs.map(async (cDoc) => {
              conceptIdSet.add(cDoc.id);
              if (!cDoc.data().topicId) {
                const nestedIds = await getAllNestedConcepts(cDoc.id);
                nestedIds.forEach((id) => conceptIdSet.add(id));
              }
            })
          );
        })
      );

      const totalConcepts = conceptIdSet.size;

      const subjectRef = doc(db, 'subjects', subjectId);
      const subjectDoc = await getDoc(subjectRef);
      if (subjectDoc.exists()) {
        await updateDoc(subjectRef, {
          statistics: {
            totalTopics,
            completedTopics,
            totalConcepts,
          },
          updatedAt: serverTimestamp(),
        });
      }

      logOperation('UpdateSubjectStatistics', 'success', {
        subjectId,
        totalTopics,
        completedTopics,
        totalConcepts,
      });

    } catch (error) {
      logError('UpdateSubjectStatistics', error, { subjectId });
    }
  }, [currentUser, getAllNestedConcepts]);

  // ============================================
  // CREATE TOPIC
  // ============================================
  const createTopic = useCallback(async (subjectId, topicData) => {
    const operationId = `create-topic-${Date.now()}`;

    try {
      logOperation('CreateTopic', 'started', { operationId, subjectId });

      if (!currentUser) {
        throw new Error('User not authenticated');
      }

      if (!subjectId) {
        throw new Error('Subject ID is required');
      }

      if (!topicData.title || topicData.title.trim().length === 0) {
        throw new Error('Topic title is required');
      }

      const topic = {
        title: topicData.title.trim(),
        description: topicData.description?.trim() || '',
        subjectId,
        type: 'topic',
        level: 1,
        parentId: subjectId,
        parentType: 'subject',
        userId: currentUser.uid,
        status: topicData.status || 'not-started',
        order: topicData.order || generateOrderNumber(),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      const docRef = await addDoc(collection(db, 'topics'), topic);

      void updateSubjectStatistics(subjectId);

      logOperation('CreateTopic', 'success', { 
        operationId, 
        topicId: docRef.id 
      });

      toast.success('Topic created successfully!');
      return docRef.id;

    } catch (error) {
      logError('CreateTopic', error, { operationId, subjectId });
      toast.error(error.message || 'Failed to create topic');
      throw error;
    }
  }, [currentUser, updateSubjectStatistics]);

  // ============================================
  // UPDATE TOPIC
  // ============================================
  const updateTopic = useCallback(async (topicId, updates) => {
    const operationId = `update-topic-${Date.now()}`;

    try {
      logOperation('UpdateTopic', 'started', { operationId, topicId });

      if (!currentUser) {
        throw new Error('User not authenticated');
      }

      if (!topicId) {
        throw new Error('Topic ID is required');
      }

      const topicRef = doc(db, 'topics', topicId);
      const topicDoc = await getDoc(topicRef);

      if (!topicDoc.exists()) {
        throw new Error('Topic not found');
      }

      const existingTopicData = topicDoc.data();

      if (existingTopicData.userId !== currentUser.uid) {
        throw new Error('Permission denied');
      }

      const updateData = {
        ...updates,
        type: 'topic',
        updatedAt: serverTimestamp(),
      };

      Object.keys(updateData).forEach(key => {
        if (updateData[key] === undefined) {
          delete updateData[key];
        }
      });

      await updateDoc(topicRef, updateData);

      if (existingTopicData.subjectId) {
        void updateSubjectStatistics(existingTopicData.subjectId);
      }

      logOperation('UpdateTopic', 'success', { operationId, topicId });
      toast.success('Topic updated successfully!');

    } catch (error) {
      logError('UpdateTopic', error, { operationId, topicId });
      toast.error(error.message || 'Failed to update topic');
      throw error;
    }
  }, [currentUser, updateSubjectStatistics]);

  // ============================================
  // DELETE TOPIC
  // ============================================
  const deleteTopic = useCallback(async (topicId, subjectId) => {
    const operationId = `delete-topic-${Date.now()}`;

    try {
      logOperation('DeleteTopic', 'started', { operationId, topicId });

      if (!currentUser) {
        throw new Error('User not authenticated');
      }
      if (backendDeletionEnabled) {
        await deleteWithBackend('topic', topicId);
        toast.success('Topic and its contents deleted.');
        return;
      }

      const topicSnap = await getDocFromServer(doc(db, 'topics', topicId));
      if (!topicSnap.exists() || topicSnap.data().userId !== currentUser.uid) throw new Error('Topic not found or permission denied.');
      const resolvedSubjectId = topicSnap.data().subjectId || subjectId;

      const conceptsByTopicQuery = query(
        collection(db, 'concepts'),
        where('topicId', '==', topicId),
        where('userId', '==', currentUser.uid)
      );

      const conceptsByParentQuery = query(
        collection(db, 'concepts'),
        where('parentId', '==', topicId),
        where('parentType', '==', 'topic'),
        where('userId', '==', currentUser.uid)
      );

      const [byTopicSnap, byParentSnap] = await Promise.all([
        getDocsFromServer(conceptsByTopicQuery),
        getDocsFromServer(conceptsByParentQuery),
      ]);

      const conceptIdsToDelete = new Set();
      byTopicSnap.docs.forEach((conceptDoc) => conceptIdsToDelete.add(conceptDoc.id));

      const roots = [...new Set([...byTopicSnap.docs, ...byParentSnap.docs].map((item) => item.id))];
      roots.forEach((id) => conceptIdsToDelete.add(id));
      const nestedIds = await getAllNestedConcepts(roots, { serverOnly: true });
      nestedIds.forEach((id) => conceptIdsToDelete.add(id));

      if (conceptIdsToDelete.size + 1 > 500) {
        throw new Error('Too many items to delete safely in one operation. Delete smaller concept branches first.');
      }
      await verifyConceptOwnership([...conceptIdsToDelete]);
      const batch = writeBatch(db);

      conceptIdsToDelete.forEach((conceptId) => {
        batch.delete(doc(db, 'concepts', conceptId));
      });

      batch.delete(doc(db, 'topics', topicId));

      await batch.commit();

      if (resolvedSubjectId) {
        try { await updateSubjectStatistics(resolvedSubjectId); }
        catch (error) { logError('UpdateStatisticsAfterDelete', error, { resolvedSubjectId }); toast.error('Deleted, but statistics could not be refreshed.'); }
      }

      logOperation('DeleteTopic', 'success', { 
        operationId, 
        topicId,
        conceptsDeleted: conceptIdsToDelete.size 
      });

      toast.success(`Topic and ${conceptIdsToDelete.size} concept(s) deleted!`);

    } catch (error) {
      logError('DeleteTopic', error, { operationId, topicId });
      toast.error(error.message || 'Failed to delete topic');
      throw error;
    }
  }, [currentUser, getAllNestedConcepts, updateSubjectStatistics, verifyConceptOwnership]);

  // ============================================
  // FETCH TOPICS (Real-time)
  // ============================================
  const fetchTopics = useCallback((subjectId, callback) => {
    if (!currentUser || !subjectId) {
      logOperation('FetchTopics', 'skipped', { reason: 'No user or subjectId' });
      callback([]);
      return () => {};
    }

    try {
      logOperation('FetchTopics', 'started', { subjectId });

      const topicsQuery = query(
        collection(db, 'topics'),
        where('subjectId', '==', subjectId),
        where('userId', '==', currentUser.uid)
      );

      const unsubscribe = onSnapshot(
        topicsQuery,
        (snapshot) => {
          const topicsData = snapshot.docs
            .map((doc) => ({
              id: doc.id,
              ...doc.data(),
            }))
            .sort((a, b) => (a.order || 0) - (b.order || 0));

          logOperation('FetchTopics', 'success', { 
            subjectId, 
            count: topicsData.length 
          });

          callback(topicsData);
        },
        (error) => {
          logError('FetchTopics', error, { subjectId });
          toast.error('Failed to load topics');
          callback([]);
        }
      );

      return unsubscribe;
    } catch (error) {
      logError('SetupTopicsListener', error, { subjectId });
      callback([]);
      return () => {};
    }
  }, [currentUser]);

  // ============================================
  // CREATE CONCEPT (PRODUCTION READY)
  // ============================================
  const createConcept = useCallback(async (parentId, parentType, conceptData, level = 2) => {
    const operationId = `create-concept-${Date.now()}`;

    try {
      logOperation('CreateConcept', 'started', {
        operationId,
        parentId,
        parentType,
        level,
      });

      // Validation
      if (!currentUser) throw new Error('User not authenticated');
      if (!parentId) throw new Error('Parent ID is required');
      if (!parentType) throw new Error('Parent type is required');
      if (!conceptData.title || conceptData.title.trim().length === 0) {
        throw new Error('Concept title is required');
      }

      // Get Topic ID
      let topicId = null;

      if (parentType === 'topic') {
        topicId = parentId;
      } else if (parentType === 'concept') {
        const parentConceptDoc = await getDoc(doc(db, 'concepts', parentId));

        if (!parentConceptDoc.exists()) {
          throw new Error('Parent concept not found');
        }

        topicId = parentConceptDoc.data().topicId;

        if (!topicId) {
          throw new Error('Could not determine topic ID from parent hierarchy');
        }
      }

      if (!topicId) throw new Error('Could not determine topic ID for concept');

      // Content Handling
      let contentToSave = null;

      if (conceptData.content) {
        const contentObj = typeof conceptData.content === 'object' 
          ? conceptData.content 
          : JSON.parse(conceptData.content);

        const hasAnyContent =
          (contentObj.content && contentObj.content.trim()) ||
          (contentObj.images && contentObj.images.length > 0) ||
          (contentObj.files && contentObj.files.length > 0) ||
          (contentObj.links && contentObj.links.length > 0) ||
          (contentObj.codeSnippets && contentObj.codeSnippets.length > 0);

        if (hasAnyContent) {
          contentToSave = JSON.stringify(contentObj);

          const sizeInBytes = new Blob([contentToSave]).size;
          
          if (import.meta.env.DEV) {
            console.log('📦 Content size:', Math.round(sizeInBytes / 1024), 'KB');
          }

          if (sizeInBytes > 900000) {
            throw new Error('Content too large (max 900KB). Please reduce images or files.');
          }
        }
      }

      // Build Concept
      const concept = {
        title: conceptData.title.trim(),
        description: conceptData.description?.trim() || '',
        content: contentToSave,
        topicId: topicId,
        parentId: parentId,
        parentType: parentType,
        type: 'concept',
        level: level,
        userId: currentUser.uid,
        order: conceptData.order || generateOrderNumber(),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      // Remove undefined values
      Object.keys(concept).forEach((key) => {
        if (concept[key] === undefined) {
          delete concept[key];
        }
      });

      // Save to Firestore
      const docRef = await addDoc(collection(db, 'concepts'), concept);

      void getDoc(doc(db, 'topics', topicId))
        .then((topicDoc) => {
          if (topicDoc.exists()) {
            const subjectId = topicDoc.data().subjectId;
            if (subjectId) {
              return updateSubjectStatistics(subjectId);
            }
          }
          return null;
        })
        .catch((statsErr) => {
          logError('UpdateStatisticsAfterCreateConcept', statsErr, { topicId });
        });

      logOperation('CreateConcept', 'success', {
        operationId,
        conceptId: docRef.id,
        hadContent: !!contentToSave,
      });

      toast.success('Concept created successfully!');
      return docRef.id;

    } catch (error) {
      console.error('❌ CREATE CONCEPT ERROR:', error);
      logError('CreateConcept', error, {
        operationId,
        parentId,
        parentType,
      });

      let errorMessage = 'Failed to create concept';
      if (error.message.includes('permission')) {
        errorMessage = 'Permission denied. Check Firestore rules.';
      } else if (error.message.includes('too large')) {
        errorMessage = error.message;
      } else if (error.message.includes('topic ID')) {
        errorMessage = error.message;
      }

      toast.error(errorMessage);
      throw error;
    }
  }, [currentUser, updateSubjectStatistics]);

  // ============================================
  // UPDATE CONCEPT (PRODUCTION READY)
  // ============================================
  const updateConcept = useCallback(async (conceptId, updates) => {
    const operationId = `update-concept-${Date.now()}`;

    try {
      logOperation('UpdateConcept', 'started', {
        operationId,
        conceptId,
      });

      // Validation
      if (!currentUser) throw new Error('User not authenticated');
      if (!conceptId) throw new Error('Concept ID is required');

      const conceptRef = doc(db, 'concepts', conceptId);
      const conceptDoc = await getDoc(conceptRef);

      if (!conceptDoc.exists()) throw new Error('Concept not found');
      if (conceptDoc.data().userId !== currentUser.uid) {
        throw new Error('Permission denied');
      }

      // Content Handling
      const updateData = { ...updates };

      if (updateData.content !== undefined) {
        if (updateData.content === null) {
          updateData.content = null;
        } else if (typeof updateData.content === 'object') {
          const contentObj = updateData.content;
          const hasAnyContent =
            (contentObj.content && contentObj.content.trim()) ||
            (contentObj.images && contentObj.images.length > 0) ||
            (contentObj.files && contentObj.files.length > 0) ||
            (contentObj.links && contentObj.links.length > 0) ||
            (contentObj.codeSnippets && contentObj.codeSnippets.length > 0);

          if (!hasAnyContent) {
            updateData.content = null;
          } else {
            const contentStr = JSON.stringify(contentObj);

            const sizeInBytes = new Blob([contentStr]).size;
            if (sizeInBytes > 900000) {
              throw new Error('Content too large (max 900KB)');
            }

            updateData.content = contentStr;
          }
        }
      }

      updateData.type = 'concept';
      updateData.updatedAt = serverTimestamp();

      // Clean undefined (keep null)
      Object.keys(updateData).forEach((key) => {
        if (updateData[key] === undefined) {
          delete updateData[key];
        }
      });

      await updateDoc(conceptRef, updateData);

      logOperation('UpdateConcept', 'success', {
        operationId,
        conceptId,
      });

      toast.success('Concept updated successfully!');

    } catch (error) {
      console.error('❌ UPDATE CONCEPT ERROR:', error);
      logError('UpdateConcept', error, { operationId, conceptId });
      toast.error(error.message || 'Failed to update concept');
      throw error;
    }
  }, [currentUser]);

  // ============================================
  // DELETE CONCEPT
  // ============================================
  const deleteConcept = useCallback(async (conceptId) => {
    const operationId = `delete-concept-${Date.now()}`;

    try {
      logOperation('DeleteConcept', 'started', { operationId, conceptId });

      if (!currentUser) {
        throw new Error('User not authenticated');
      }
      if (backendDeletionEnabled) {
        await deleteWithBackend('concept', conceptId);
        toast.success('Concept and its contents deleted.');
        return;
      }

      // Get concept to find topicId for stats update
      const conceptRef = doc(db, 'concepts', conceptId);
      const conceptDoc = await getDocFromServer(conceptRef);
      if (!conceptDoc.exists() || conceptDoc.data().userId !== currentUser.uid) throw new Error('Concept not found or permission denied.');
      
      let topicId = null;
      if (conceptDoc.exists()) {
        let currentData = conceptDoc.data();
        topicId = currentData.topicId || (currentData.parentType === 'topic' ? currentData.parentId : null);

        const visitedAncestors = new Set([conceptId]);
        while (!topicId && currentData?.parentType === 'concept' && currentData.parentId && !visitedAncestors.has(currentData.parentId)) {
          visitedAncestors.add(currentData.parentId);
          const ancestorSnap = await getDocFromServer(doc(db, 'concepts', currentData.parentId));
          if (!ancestorSnap.exists()) break;
          currentData = ancestorSnap.data();
          topicId = currentData.topicId || (currentData.parentType === 'topic' ? currentData.parentId : null);
        }
      }

      // Get all nested concepts
      const nestedConceptIds = await getAllNestedConcepts(conceptId, { serverOnly: true });

      if (nestedConceptIds.length + 1 > 500) {
        throw new Error('Too many items to delete safely in one operation. Delete smaller concept branches first.');
      }
      await verifyConceptOwnership([conceptId, ...nestedConceptIds]);
      const batch = writeBatch(db);

      // Delete nested concepts
      nestedConceptIds.forEach((id) => {
        batch.delete(doc(db, 'concepts', id));
      });

      // Delete main concept
      batch.delete(conceptRef);

      await batch.commit();

      if (topicId) {
        try {
          const topicDoc = await getDoc(doc(db, 'topics', topicId));
          if (topicDoc.exists() && topicDoc.data().subjectId) {
            await updateSubjectStatistics(topicDoc.data().subjectId);
          }
        } catch (error) {
          logError('UpdateStatisticsAfterDelete', error, { topicId });
          toast.error('Deleted, but statistics could not be refreshed.');
        }
      }

      logOperation('DeleteConcept', 'success', { 
        operationId, 
        conceptId,
        nestedConceptsDeleted: nestedConceptIds.length 
      });

      toast.success(`Concept and ${nestedConceptIds.length} nested concept(s) deleted!`);

    } catch (error) {
      logError('DeleteConcept', error, { operationId, conceptId });
      toast.error(error.message || 'Failed to delete concept');
      throw error;
    }
  }, [currentUser, getAllNestedConcepts, updateSubjectStatistics, verifyConceptOwnership]);

  // ============================================
  // FETCH CONCEPTS (Real-time)
  // ============================================
  const fetchConcepts = useCallback((parentId, parentType, callback) => {
    if (!currentUser || !parentId) {
      logOperation('FetchConcepts', 'skipped', { reason: 'No user or parentId' });
      callback([]);
      return () => {};
    }

    try {
      logOperation('FetchConcepts', 'started', { parentId, parentType });

      const conceptsQuery = query(
        collection(db, 'concepts'),
        where('parentId', '==', parentId),
        where('parentType', '==', parentType),
        where('userId', '==', currentUser.uid)
      );

      const unsubscribe = onSnapshot(
        conceptsQuery,
        (snapshot) => {
          const conceptsData = snapshot.docs
            .map((docSnap) => {
              const data = docSnap.data();
              
              // Parse JSON content back to object
              let parsedContent = data.content;
              if (typeof data.content === 'string' && data.content) {
                try {
                  parsedContent = JSON.parse(data.content);
                } catch (e) {
                  parsedContent = data.content;
                }
              }

              return {
                id: docSnap.id,
                ...data,
                content: parsedContent,
              };
            })
            .sort((a, b) => (a.order || 0) - (b.order || 0));

          logOperation('FetchConcepts', 'success', { 
            parentId, 
            parentType,
            count: conceptsData.length 
          });

          callback(conceptsData);
        },
        (error) => {
          logError('FetchConcepts', error, { parentId, parentType });
          toast.error('Failed to load concepts');
          callback([]);
        }
      );

      return unsubscribe;
    } catch (error) {
      logError('SetupConceptsListener', error, { parentId });
      callback([]);
      return () => {};
    }
  }, [currentUser]);

  // ============================================
  // FETCH SINGLE CONCEPT (One-time)
  // ============================================
  const fetchSingleConcept = useCallback(async (conceptId) => {
    try {
      if (!currentUser || !conceptId) {
        throw new Error('Invalid parameters');
      }

      logOperation('FetchSingleConcept', 'started', { conceptId });

      const conceptRef = doc(db, 'concepts', conceptId);
      const conceptDoc = await getDoc(conceptRef);

      if (!conceptDoc.exists()) {
        throw new Error('Concept not found');
      }

      if (conceptDoc.data().userId !== currentUser.uid) {
        throw new Error('Permission denied');
      }

      const data = conceptDoc.data();
      
      // Parse JSON content
      let parsedContent = data.content;
      if (typeof data.content === 'string' && data.content) {
        try {
          parsedContent = JSON.parse(data.content);
        } catch (e) {
          parsedContent = data.content;
        }
      }

      const concept = {
        id: conceptDoc.id,
        ...data,
        content: parsedContent,
      };

      logOperation('FetchSingleConcept', 'success', { conceptId });

      return concept;

    } catch (error) {
      logError('FetchSingleConcept', error, { conceptId });
      toast.error('Failed to load concept');
      throw error;
    }
  }, [currentUser]);

  // ============================================
  // GET ALL CONCEPTS BY TOPIC (for statistics)
  // ============================================
  const getConceptsByTopic = useCallback(async (topicId) => {
    try {
      if (!currentUser || !topicId) {
        throw new Error('Invalid parameters');
      }

      logOperation('GetConceptsByTopic', 'started', { topicId });

      const conceptsQuery = query(
        collection(db, 'concepts'),
        where('topicId', '==', topicId),
        where('userId', '==', currentUser.uid)
      );

      const snapshot = await getDocs(conceptsQuery);

      const concepts = snapshot.docs.map((docSnap) => {
        const data = docSnap.data();
        
        let parsedContent = data.content;
        if (typeof data.content === 'string' && data.content) {
          try {
            parsedContent = JSON.parse(data.content);
          } catch (e) {
            parsedContent = data.content;
          }
        }

        return {
          id: docSnap.id,
          ...data,
          content: parsedContent,
        };
      });

      logOperation('GetConceptsByTopic', 'success', { 
        topicId, 
        count: concepts.length 
      });

      return concepts;

    } catch (error) {
      logError('GetConceptsByTopic', error, { topicId });
      throw error;
    }
  }, [currentUser]);

  // ============================================
  // RETURN ALL FUNCTIONS & DATA
  // ============================================
  return {
    // State
    subjects,
    loading,
    error,
    
    // Subject Operations
    createSubject,
    updateSubject,
    deleteSubject,
    toggleFavorite,
    toggleArchive,
    
    // Topic Operations
    createTopic,
    updateTopic,
    deleteTopic,
    fetchTopics,
    
    // Concept Operations
    createConcept,
    updateConcept,
    deleteConcept,
    fetchConcepts,
    fetchSingleConcept,
    getConceptsByTopic,
    
    // Image Operations (Base64 - FREE)
    uploadImage,
    deleteImage,
    
    // Utility
    updateSubjectStatistics,
  };
};

export default useNestedNotes;