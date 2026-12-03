
import { useState, useEffect } from 'react';
import { 
  collection, 
  query, 
  where, 
  onSnapshot, 
  getDocs 
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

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
    console.log(`[useConcepts] ${operation}:`, log);
  }
  
  // TODO: Send to analytics/monitoring service
  // Example: analytics.track('useConcepts', log);
  
  return log;
};

const logError = (context, error, additionalInfo = {}) => {
  const errorLog = {
    context,
    error: error.message,
    code: error.code,
    stack: import.meta.env.DEV ? error.stack : undefined,
    timestamp: new Date().toISOString(),
    ...additionalInfo
  };
  
  console.error(`[useConcepts] ERROR in ${context}:`, errorLog);
  
  // TODO: Send to error tracking service (Sentry, LogRocket, etc.)
  // Example: Sentry.captureException(error, { extra: errorLog });
  
  return errorLog;
};

// ============================================
// CONTENT PARSING UTILITY
// ============================================
const parsedContentCache = new Map();
const MAX_PARSED_CONTENT_CACHE = 250;

const parseConceptContent = (content) => {
  if (!content) {
    return null;
  }
  
  if (typeof content === 'object' && content !== null) {
    const hasValidStructure = 
      typeof content.content === 'string' &&
      Array.isArray(content.images) &&
      Array.isArray(content.files) &&
      Array.isArray(content.links) &&
      Array.isArray(content.codeSnippets); 
    
    if (hasValidStructure) {
      return content;
    }
    
    return {
      content: content.content || '',
      images: Array.isArray(content.images) ? content.images : [],
      files: Array.isArray(content.files) ? content.files : [],
      links: Array.isArray(content.links) ? content.links : [],
      codeSnippets: Array.isArray(content.codeSnippets) ? content.codeSnippets : [],
      metadata: content.metadata || {}
    };
  }
  
  if (typeof content === 'string') {
    if (parsedContentCache.has(content)) {
      return parsedContentCache.get(content);
    }
    try {
      const parsed = JSON.parse(content);
      
      if (typeof parsed === 'object' && parsed !== null) {
        const validContent = {
          content: parsed.content || '',
          images: Array.isArray(parsed.images) ? parsed.images : [],
          files: Array.isArray(parsed.files) ? parsed.files : [],
          links: Array.isArray(parsed.links) ? parsed.links : [],
          codeSnippets: Array.isArray(parsed.codeSnippets) ? parsed.codeSnippets : [],
          metadata: parsed.metadata || {}
        };
        if (parsedContentCache.size >= MAX_PARSED_CONTENT_CACHE) {
          const oldestKey = parsedContentCache.keys().next().value;
          parsedContentCache.delete(oldestKey);
        }
        parsedContentCache.set(content, validContent);
        
        if (import.meta.env.DEV) {
          console.log('✅ [useConcepts] Content parsed successfully:', {
            hasText: !!(validContent.content && validContent.content.trim()),
            imagesCount: validContent.images.length,
            filesCount: validContent.files.length,
            linksCount: validContent.links.length,
            codeSnippetsCount: validContent.codeSnippets.length 
          });
        }
        
        return validContent;
      }
      
      console.warn('⚠️ [useConcepts] Parsed content is not a valid object:', typeof parsed);
      return null;
    } catch (parseError) {
      console.error('❌ [useConcepts] JSON parse failed:', parseError.message);
      logError('ContentParsing', parseError, { 
        contentPreview: content.substring(0, 100) 
      });
      return null;
    }
  }
  
  console.warn('⚠️ [useConcepts] Unknown content type:', typeof content);
  return null;
};

const mapConceptDoc = (conceptDoc) => {
  const data = conceptDoc.data();
  const parsedContent = parseConceptContent(data.content);

  const validConcept = {
    id: conceptDoc.id,
    title: data.title || '',
    description: data.description || '',
    content: parsedContent,
    topicId: data.topicId || null,
    parentId: data.parentId || null,
    parentType: data.parentType || null,
    type: data.type || 'concept',
    level: data.level || 2,
    order: data.order || 0,
    userId: data.userId || null,
    isBookmarked: data.isBookmarked === true,
    createdAt: data.createdAt || null,
    updatedAt: data.updatedAt || null,
  };

  if (import.meta.env.DEV) {
    console.log(`📦 [useConcepts] Concept ${conceptDoc.id}:`, {
      title: validConcept.title,
      hasRawContent: !!data.content,
      contentType: typeof data.content,
      hasParsedContent: !!parsedContent,
      parsedStructure: parsedContent ? {
        hasText: !!(parsedContent.content && parsedContent.content.trim()),
        imagesCount: parsedContent.images?.length || 0,
        filesCount: parsedContent.files?.length || 0,
        linksCount: parsedContent.links?.length || 0,
        codeSnippetsCount: parsedContent.codeSnippets?.length || 0
      } : null
    });
  }

  return validConcept;
};

// ============================================
// INPUT VALIDATION
// ============================================
const validateInputs = (parentId, parentType, currentUser) => {
  if (!parentId || typeof parentId !== 'string') {
    throw new Error('Invalid parentId: must be a non-empty string');
  }
  
  if (!parentType || typeof parentType !== 'string') {
    throw new Error('Invalid parentType: must be a non-empty string');
  }
  
  const validParentTypes = ['topic', 'concept'];
  if (!validParentTypes.includes(parentType)) {
    throw new Error(`Invalid parentType: must be one of ${validParentTypes.join(', ')}`);
  }
  
  if (!currentUser || !currentUser.uid) {
    throw new Error('User not authenticated');
  }
  
  return true;
};

// ============================================
// MAIN HOOK
// ============================================
export const useConcepts = (parentId, parentType, includeDescendants = false) => {
  const [concepts, setConcepts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { currentUser } = useAuth();

  useEffect(() => {
    if (!parentId || !currentUser) {
      setConcepts([]);
      setLoading(false);
      setError(null);
      logOperation('FetchConcepts', 'skipped', { 
        reason: !parentId ? 'No parentId' : 'No user' 
      });
      return;
    }

    try {
      validateInputs(parentId, parentType, currentUser);
    } catch (validationError) {
      logError('InputValidation', validationError, { parentId, parentType });
      setError(validationError.message);
      setLoading(false);
      return;
    }

    let unsubscribes = [];
    let isSubscribed = true;
    let retryTimer = null;

    const handleListenerError = (firestoreError) => {
      if (!isSubscribed) return;

      logError('RealtimeListener', firestoreError, { 
        parentId, 
        parentType, 
        userId: currentUser.uid 
      });
      
      if (firestoreError.code === 'permission-denied') {
        logOperation('FallbackTriggered', 'permission-denied', { parentId });
        toast.error('Limited access - using fallback mode');
        fallbackFetchConcepts();
      } else if (firestoreError.code === 'failed-precondition' || 
                 firestoreError.message.includes('index')) {
        logOperation('FallbackTriggered', 'missing-index', { parentId });
        fallbackFetchConcepts();
      } else if (firestoreError.code === 'unavailable') {
        logOperation('FallbackTriggered', 'network-error', { parentId });
        toast.error('Network error. Retrying...');
        retryTimer = setTimeout(() => {
          if (isSubscribed) fallbackFetchConcepts();
        }, 2000);
      } else {
        setError(firestoreError.message || 'Failed to load concepts');
        setLoading(false);
        toast.error('Failed to load concepts');
      }
    };

    // ============================================
    // FALLBACK FETCH (One-time read)
    // ============================================
    const fallbackFetchConcepts = async () => {
      try {
        logOperation('FallbackFetch', 'started', { parentId, parentType });

        const directQuery = query(
          collection(db, 'concepts'),
          where('parentId', '==', parentId),
          where('parentType', '==', parentType),
          where('userId', '==', currentUser.uid)
        );

        const snapshots = [await getDocs(directQuery)];

        if (parentType === 'topic' && includeDescendants) {
          const topicConceptsQuery = query(
            collection(db, 'concepts'),
            where('topicId', '==', parentId),
            where('userId', '==', currentUser.uid)
          );
          snapshots.push(await getDocs(topicConceptsQuery));
        }
        
        if (!isSubscribed) {
          logOperation('FallbackFetch', 'aborted', { 
            reason: 'Component unmounted' 
          });
          return;
        }

        const mergedMap = new Map();
        snapshots.forEach((snap) => {
          snap.docs.forEach((conceptDoc) => {
            mergedMap.set(conceptDoc.id, mapConceptDoc(conceptDoc));
          });
        });

        const conceptsData = Array.from(mergedMap.values()).sort(
          (a, b) => (a.order || 0) - (b.order || 0)
        );
        
        logOperation('FallbackFetch', 'success', { 
          parentId,
          count: conceptsData.length 
        });
        
        setConcepts(conceptsData);
        setError(null);
      } catch (fallbackError) {
        logError('FallbackFetch', fallbackError, { parentId, parentType });
        
        if (!isSubscribed) return;

        if (fallbackError.message.includes('index')) {
          setError('Database index required');
          toast.error('Please create required database index');
        } else if (fallbackError.code === 'permission-denied') {
          setError('Permission denied');
          toast.error('You do not have permission to view these concepts');
        } else {
          setError(fallbackError.message || 'Failed to load concepts');
          toast.error('Failed to load concepts');
        }
      } finally {
        if (isSubscribed) {
          setLoading(false);
        }
      }
    };

    // ============================================
    // REALTIME LISTENER SETUP
    // ============================================
    const setupRealtimeListener = () => {
      try {
        logOperation('SetupListener', 'started', {
          parentId, 
          parentType,
          includeDescendants,
          userId: currentUser.uid 
        });

        const directQuery = query(
          collection(db, 'concepts'),
          where('parentId', '==', parentId),
          where('parentType', '==', parentType),
          where('userId', '==', currentUser.uid)
        );

        if (parentType === 'topic' && includeDescendants) {
          const topicConceptsQuery = query(
            collection(db, 'concepts'),
            where('topicId', '==', parentId),
            where('userId', '==', currentUser.uid)
          );

          let directDocs = [];
          let topicDocs = [];
          let directReady = false;
          let topicReady = false;

          const updateCombinedConcepts = () => {
            if (!isSubscribed) return;
            try {
              const rawDocMap = new Map();
              directDocs.forEach((conceptDoc) => {
                rawDocMap.set(conceptDoc.id, conceptDoc);
              });
              topicDocs.forEach((conceptDoc) => {
                rawDocMap.set(conceptDoc.id, conceptDoc);
              });

              const conceptsData = Array.from(rawDocMap.values())
                .map(mapConceptDoc)
                .sort((a, b) => (a.order || 0) - (b.order || 0));

              setConcepts(conceptsData);
              setError(null);
              if (directReady && topicReady) {
                setLoading(false);
              }
            } catch (parseError) {
              logError('DataParsing', parseError, { parentId, parentType });
              setError('Failed to parse concepts data');
              setLoading(false);
              toast.error('Failed to process concepts data');
            }
          };

          const unsubDirect = onSnapshot(
            directQuery,
            (snapshot) => {
              directDocs = snapshot.docs;
              directReady = true;
              updateCombinedConcepts();
            },
            handleListenerError
          );

          const unsubTopic = onSnapshot(
            topicConceptsQuery,
            (snapshot) => {
              topicDocs = snapshot.docs;
              topicReady = true;
              updateCombinedConcepts();
            },
            handleListenerError
          );

          unsubscribes = [unsubDirect, unsubTopic];
          return;
        }

        const unsubSingle = onSnapshot(
          directQuery,
          (snapshot) => {
            if (!isSubscribed) {
              logOperation('SnapshotReceived', 'ignored', { 
                reason: 'Component unmounted' 
              });
              return;
            }

            try {
              const conceptsData = snapshot.docs
                .map(mapConceptDoc)
                .sort((a, b) => (a.order || 0) - (b.order || 0));
              
              logOperation('FetchConcepts', 'success', { 
                parentId,
                parentType,
                count: conceptsData.length,
                userId: currentUser.uid 
              });
              
              setConcepts(conceptsData);
              setError(null);
              setLoading(false);
            } catch (parseError) {
              logError('DataParsing', parseError, { parentId, parentType });
              setError('Failed to parse concepts data');
              setLoading(false);
              toast.error('Failed to process concepts data');
            }
          },
          handleListenerError
        );

        unsubscribes = [unsubSingle];
      } catch (setupError) {
        logError('SetupListener', setupError, { parentId, parentType });
        setError('Failed to setup concepts listener');
        setLoading(false);
        toast.error('Failed to initialize concepts');
      }
    };

    setupRealtimeListener();

    // ============================================
    // CLEANUP
    // ============================================
    return () => {
      isSubscribed = false;
      if (retryTimer) {
        clearTimeout(retryTimer);
      }
      unsubscribes.forEach((unsub) => unsub());
      logOperation('Cleanup', 'success', { 
        parentId,
        component: 'useConcepts' 
      });
    };
  }, [parentId, parentType, includeDescendants, currentUser]);

  return { 
    concepts, 
    loading, 
    error 
  };
};

// ============================================
// EXPORT UTILITY FUNCTION (for testing/debugging)
// ============================================
export { parseConceptContent };