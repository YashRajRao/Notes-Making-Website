import { collection, query, where, getDocs, updateDoc, doc } from 'firebase/firestore';
import { db } from '../config/firebase';

export const fixExistingConcepts = async (userId) => {
  try {
    console.log('🔧 Starting concept fix...');
    
    const conceptsQuery = query(
      collection(db, 'concepts'),
      where('userId', '==', userId)
    );
    
    const snapshot = await getDocs(conceptsQuery);
    console.log(`📊 Found ${snapshot.size} concepts to check`);
    
    const conceptMap = new Map();
    snapshot.docs.forEach((conceptDoc) => {
      conceptMap.set(conceptDoc.id, { ...conceptDoc.data() });
    });

    const resolveTopicId = (conceptId, visited = new Set()) => {
      if (!conceptId || visited.has(conceptId)) return null;
      visited.add(conceptId);

      const data = conceptMap.get(conceptId);
      if (!data) return null;

      if (data.topicId) {
        return data.topicId;
      }

      if (data.parentType === 'topic' && data.parentId) {
        return data.parentId;
      }

      if (data.parentType === 'concept' && data.parentId) {
        return resolveTopicId(data.parentId, visited);
      }

      return null;
    };

    let fixedCount = 0;
    let skippedCount = 0;
    
    for (const conceptDoc of snapshot.docs) {
      const conceptData = conceptMap.get(conceptDoc.id);
      
      if (!conceptData.topicId) {
        console.log(`⚠️ Concept ${conceptDoc.id} missing topicId`);
        
        const topicId = resolveTopicId(conceptDoc.id);
        
        if (topicId) {
          await updateDoc(doc(db, 'concepts', conceptDoc.id), {
            topicId: topicId
          });
          conceptData.topicId = topicId;
          
          console.log(`✅ Fixed concept ${conceptDoc.id} with topicId: ${topicId}`);
          fixedCount++;
        } else {
          console.log(`❌ Could not determine topicId for concept ${conceptDoc.id}`);
          skippedCount++;
        }
      } else {
        console.log(`✓ Concept ${conceptDoc.id} already has topicId`);
        skippedCount++;
      }
    }
    
    console.log(`🎉 Fix complete!`);
    console.log(`✅ Fixed: ${fixedCount}`);
    console.log(`⏭️ Skipped: ${skippedCount}`);
    
    return { fixedCount, skippedCount, total: snapshot.size };
    
  } catch (error) {
    console.error('❌ Error fixing concepts:', error);
    throw error;
  }
};