
import { useState, useEffect } from 'react';
import { 
  collection, 
  query, 
  where, 
  onSnapshot, 
  getDocs, 
  doc, 
  getDoc 
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export const useTopics = (subjectId) => {
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { currentUser } = useAuth();

  useEffect(() => {
    if (!subjectId || !currentUser) {
      setTopics([]);
      setLoading(false);
      setError(null);
      return;
    }

    let isSubscribed = true;
    let unsubscribe = () => {};

    const fallbackFetchTopics = async () => {
      try {
        const topicsQuery = query(
          collection(db, 'topics'),
          where('subjectId', '==', subjectId),
          where('userId', '==', currentUser.uid)
        );
        
        const snapshot = await getDocs(topicsQuery);
        if (!isSubscribed) return;

        const topicsData = snapshot.docs
          .map((topicDoc) => ({
            id: topicDoc.id,
            ...topicDoc.data(),
          }))
          .sort((a, b) => (a.order || 0) - (b.order || 0));
        
        setTopics(topicsData);
        setError(null);
      } catch (fallbackError) {
        if (!isSubscribed) return;
        console.error('Fallback topics fetch error:', fallbackError);
        setError(fallbackError.message || 'Failed to load topics');
        toast.error('Failed to load topics');
      } finally {
        if (isSubscribed) {
          setLoading(false);
        }
      }
    };

    const setupTopicsListener = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const subjectRef = doc(db, 'subjects', subjectId);
        const subjectSnap = await getDoc(subjectRef);
        
        if (!isSubscribed) return;

        if (!subjectSnap.exists()) {
          console.error('Subject not found');
          setTopics([]);
          setError('Subject not found');
          setLoading(false);
          return;
        }
        
        const subjectData = subjectSnap.data();
        if (subjectData.userId !== currentUser.uid) {
          console.error('Permission denied to access this subject');
          setTopics([]);
          setError('Permission denied to access this subject');
          setLoading(false);
          return;
        }
        
        const topicsQuery = query(
          collection(db, 'topics'),
          where('subjectId', '==', subjectId),
          where('userId', '==', currentUser.uid)
        );
        
        unsubscribe = onSnapshot(
          topicsQuery,
          (snapshot) => {
            if (!isSubscribed) return;
            const topicsData = snapshot.docs
              .map((topicDoc) => ({
                id: topicDoc.id,
                ...topicDoc.data(),
              }))
              .sort((a, b) => (a.order || 0) - (b.order || 0));
            setTopics(topicsData);
            setError(null);
            setLoading(false);
          },
          (listenerError) => {
            if (!isSubscribed) return;
            console.error('Topics fetch error:', listenerError);
            
            if (listenerError.code === 'permission-denied') {
              console.log('Falling back to getDocs for topics');
              fallbackFetchTopics();
            } else {
              setError(listenerError.message || 'Failed to load topics');
              setLoading(false);
              toast.error('Failed to load topics');
            }
          }
        );
      } catch (setupError) {
        if (!isSubscribed) return;
        console.error('Error in topics setup:', setupError);
        setError(setupError.message || 'Error loading topics');
        setLoading(false);
        toast.error('Error loading topics');
      }
    };
    
    setupTopicsListener();

    return () => {
      isSubscribed = false;
      unsubscribe();
    };
  }, [subjectId, currentUser]);

  return { topics, loading, error };
};