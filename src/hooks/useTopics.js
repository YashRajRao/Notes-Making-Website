
import { useState, useEffect } from 'react';
import { 
  collection, 
  query, 
  where, 
  onSnapshot, 
  orderBy, 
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
  const { currentUser } = useAuth();

  useEffect(() => {
    if (!subjectId || !currentUser) {
      setTopics([]);
      setLoading(false);
      return;
    }

    const fetchTopics = async () => {
      try {
        setLoading(true);
        
        // Verify that the subject exists and belongs to the user
        const subjectRef = doc(db, 'subjects', subjectId);
        const subjectSnap = await getDoc(subjectRef);
        
        if (!subjectSnap.exists()) {
          console.error('Subject not found');
          setTopics([]);
          setLoading(false);
          return;
        }
        
        const subjectData = subjectSnap.data();
        if (subjectData.userId !== currentUser.uid) {
          console.error('Permission denied to access this subject');
          setTopics([]);
          setLoading(false);
          return;
        }
        
        // Query topics with the verified subject ID
        const topicsQuery = query(
          collection(db, 'topics'),
          where('subjectId', '==', subjectId),
          where('userId', '==', currentUser.uid),
          orderBy('order', 'asc')
        );
        
        const unsubscribe = onSnapshot(
          topicsQuery,
          (snapshot) => {
            const topicsData = snapshot.docs.map((doc) => ({
              id: doc.id,
              ...doc.data(),
            }));
            setTopics(topicsData);
            setLoading(false);
          },
          (error) => {
            console.error('Topics fetch error:', error);
            
            // Fallback to getDocs if onSnapshot fails
            if (error.code === 'permission-denied') {
              console.log('Falling back to getDocs for topics');
              fallbackFetchTopics();
            } else {
              setLoading(false);
              toast.error('Failed to load topics');
            }
          }
        );
        
        return () => unsubscribe();
      } catch (error) {
        console.error('Error in topics setup:', error);
        setLoading(false);
        toast.error('Error loading topics');
      }
    };
    
    const fallbackFetchTopics = async () => {
      try {
        const topicsQuery = query(
          collection(db, 'topics'),
          where('subjectId', '==', subjectId),
          where('userId', '==', currentUser.uid),
          orderBy('order', 'asc')
        );
        
        const snapshot = await getDocs(topicsQuery);
        const topicsData = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        
        setTopics(topicsData);
      } catch (error) {
        console.error('Fallback topics fetch error:', error);
        toast.error('Failed to load topics');
      } finally {
        setLoading(false);
      }
    };
    
    fetchTopics();
  }, [subjectId, currentUser]);

  return { topics, loading };
};