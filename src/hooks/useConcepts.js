
import { useState, useEffect } from 'react';
import { 
  collection, 
  query, 
  where, 
  onSnapshot, 
  orderBy,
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
  
  if (process.env.NODE_ENV === 'development') {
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
    stack: process.env.NODE_ENV === 'development' ? error.stack : undefined,
    timestamp: new Date().toISOString(),
    ...additionalInfo
  };
  
  console.error(`[useConcepts] ERROR in ${context}:`, errorLog);
  
  // TODO: Send to error tracking service (Sentry, LogRocket, etc.)
  // Example: Sentry.captureException(error, { extra: errorLog });
  
  return errorLog;
};

// ============================================
// CONTENT PARSING UTILITY (CRITICAL FIX)
// ============================================
const parseConceptContent = (content) => {
  if (!content) {
    return null;
  }
  
  // ✅ If already an object, validate and return
  if (typeof content === 'object' && content !== null) {
    // Validate structure
    const hasValidStructure = 
      typeof content.content === 'string' &&
      Array.isArray(content.images) &&
      Array.isArray(content.files) &&
      Array.isArray(content.links) &&
       Array.isArray(content.codeSnippets); 
    
    if (hasValidStructure) {
      return content;
    }
    
    // If invalid structure but object, try to fix
    return {
      content: content.content || '',
      images: Array.isArray(content.images) ? content.images : [],
      files: Array.isArray(content.files) ? content.files : [],
      links: Array.isArray(content.links) ? content.links : [],
      metadata: content.metadata || {}
    };
  }
  
  // ✅ If string, parse to object
  if (typeof content === 'string') {
    try {
      const parsed = JSON.parse(content);
      
      // Validate parsed result
      if (typeof parsed === 'object' && parsed !== null) {
        const validContent = {
          content: parsed.content || '',
          images: Array.isArray(parsed.images) ? parsed.images : [],
          files: Array.isArray(parsed.files) ? parsed.files : [],
          links: Array.isArray(parsed.links) ? parsed.links : [],
          codeSnippets: Array.isArray(parsed.codeSnippets) ? parsed.codeSnippets : [],
          metadata: parsed.metadata || {}
        };
        
        if (process.env.NODE_ENV === 'development') {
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
  
  // Unknown type
  console.warn('⚠️ [useConcepts] Unknown content type:', typeof content);
  return null;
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
export const useConcepts = (parentId, parentType) => {
  const [concepts, setConcepts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { currentUser } = useAuth();

  useEffect(() => {
    // Early return conditions
    if (!parentId || !currentUser) {
      setConcepts([]);
      setLoading(false);
      setError(null);
      logOperation('FetchConcepts', 'skipped', { 
        reason: !parentId ? 'No parentId' : 'No user' 
      });
      return;
    }

    // Validate inputs
    try {
      validateInputs(parentId, parentType, currentUser);
    } catch (validationError) {
      logError('InputValidation', validationError, { parentId, parentType });
      setError(validationError.message);
      setLoading(false);
      return;
    }

    let unsubscribe = () => {};
    let isSubscribed = true;

    // ============================================
    // REALTIME LISTENER SETUP
    // ============================================
    const setupRealtimeListener = () => {
      try {
        logOperation('SetupListener', 'started', {
          parentId, 
          parentType,
          userId: currentUser.uid 
        });

        const conceptsQuery = query(
          collection(db, 'concepts'),
          where('parentId', '==', parentId),
          where('parentType', '==', parentType),
          where('userId', '==', currentUser.uid),
          orderBy('order', 'asc')
        );

        unsubscribe = onSnapshot(
          conceptsQuery,
          (snapshot) => {
            if (!isSubscribed) {
              logOperation('SnapshotReceived', 'ignored', { 
                reason: 'Component unmounted' 
              });
              return;
            }

            try {
              // ✅ CRITICAL: Parse content for each concept
              const conceptsData = snapshot.docs.map((doc) => {
                const data = doc.data();
                
                // Parse content from STRING to OBJECT
                const parsedContent = parseConceptContent(data.content);
                
                // Validate concept structure
                const validConcept = {
                  id: doc.id,
                  title: data.title || '',
                  description: data.description || '',
                  content: parsedContent, // ✅ PARSED OBJECT
                  topicId: data.topicId || null,
                  parentId: data.parentId || null,
                  parentType: data.parentType || null,
                  type: data.type || 'concept',
                  level: data.level || 2,
                  order: data.order || 0,
                  userId: data.userId || null,
                  createdAt: data.createdAt || null,
                  updatedAt: data.updatedAt || null,
                };
                
                // Debug log in development
                if (process.env.NODE_ENV === 'development') {
                  console.log(`📦 [useConcepts] Concept ${doc.id}:`, {
                    title: validConcept.title,
                    hasRawContent: !!data.content,
                    contentType: typeof data.content,
                    hasParsedContent: !!parsedContent,
                    parsedStructure: parsedContent ? {
                      hasText: !!(parsedContent.content && parsedContent.content.trim()),
                      imagesCount: parsedContent.images?.length || 0,
                      filesCount: parsedContent.files?.length || 0,
                      linksCount: parsedContent.links?.length || 0
                    } : null
                  });
                }
                
                return validConcept;
              });
              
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
          (firestoreError) => {
            if (!isSubscribed) return;

            logError('RealtimeListener', firestoreError, { 
              parentId, 
              parentType, 
              userId: currentUser.uid 
            });
            
            // Handle specific error cases
            if (firestoreError.code === 'permission-denied') {
              logOperation('FallbackTriggered', 'permission-denied', { parentId });
              toast.error('Limited access - using fallback mode');
              fallbackFetchConcepts();
            } else if (firestoreError.code === 'failed-precondition' || 
                       firestoreError.message.includes('index')) {
              logOperation('FallbackTriggered', 'missing-index', { parentId });
              toast.error('Database index required. Please contact support.');
              setError('Database configuration needed');
              setLoading(false);
            } else if (firestoreError.code === 'unavailable') {
              logOperation('FallbackTriggered', 'network-error', { parentId });
              toast.error('Network error. Retrying...');
              // Retry after 2 seconds
              setTimeout(() => {
                if (isSubscribed) fallbackFetchConcepts();
              }, 2000);
            } else {
              setError(firestoreError.message || 'Failed to load concepts');
              setLoading(false);
              toast.error('Failed to load concepts');
            }
          }
        );
      } catch (setupError) {
        logError('SetupListener', setupError, { parentId, parentType });
        setError('Failed to setup concepts listener');
        setLoading(false);
        toast.error('Failed to initialize concepts');
      }
    };

    // ============================================
    // FALLBACK FETCH (One-time read)
    // ============================================
    const fallbackFetchConcepts = async () => {
      try {
        logOperation('FallbackFetch', 'started', { parentId, parentType });

        const conceptsQuery = query(
          collection(db, 'concepts'),
          where('parentId', '==', parentId),
          where('parentType', '==', parentType),
          where('userId', '==', currentUser.uid),
          orderBy('order', 'asc')
        );
        
        const snapshot = await getDocs(conceptsQuery);
        
        if (!isSubscribed) {
          logOperation('FallbackFetch', 'aborted', { 
            reason: 'Component unmounted' 
          });
          return;
        }

        // ✅ CRITICAL: Parse content in fallback too
        const conceptsData = snapshot.docs.map((doc) => {
          const data = doc.data();
          const parsedContent = parseConceptContent(data.content);
          
          return {
            id: doc.id,
            title: data.title || '',
            description: data.description || '',
            content: parsedContent, // ✅ PARSED OBJECT
            topicId: data.topicId || null,
            parentId: data.parentId || null,
            parentType: data.parentType || null,
            type: data.type || 'concept',
            level: data.level || 2,
            order: data.order || 0,
            userId: data.userId || null,
            createdAt: data.createdAt || null,
            updatedAt: data.updatedAt || null,
          };
        });
        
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

    // Start realtime listener
    setupRealtimeListener();

    // ============================================
    // CLEANUP
    // ============================================
    return () => {
      isSubscribed = false;
      unsubscribe();
      logOperation('Cleanup', 'success', { 
        parentId,
        component: 'useConcepts' 
      });
    };
  }, [parentId, parentType, currentUser]);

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