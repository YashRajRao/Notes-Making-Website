import { collection, query, where, getDocs, updateDoc, doc } from 'firebase/firestore';
import { db } from '../config/firebase';

export const fixExistingConcepts = async (userId) => {
  try {
    console.log('🔧 Starting concept fix...');
    
    // Get all concepts for user
    const conceptsQuery = query(
      collection(db, 'concepts'),
      where('userId', '==', userId)
    );
    
    const snapshot = await getDocs(conceptsQuery);
    console.log(`📊 Found ${snapshot.size} concepts to check`);
    
    let fixedCount = 0;
    let skippedCount = 0;
    
    for (const conceptDoc of snapshot.docs) {
      const conceptData = conceptDoc.data();
      
      // Check if topicId is missing
      if (!conceptData.topicId) {
        console.log(`⚠️ Concept ${conceptDoc.id} missing topicId`);
        
        // Try to get topicId from parent
        let topicId = null;
        
        if (conceptData.parentType === 'topic') {
          // Parent is topic, use parentId as topicId
          topicId = conceptData.parentId;
        } else if (conceptData.parentType === 'concept' && conceptData.parentId) {
          // Parent is concept, get topicId from parent
          const parentDoc = await getDocs(
            query(
              collection(db, 'concepts'),
              where('__name__', '==', conceptData.parentId)
            )
          );
          
          if (!parentDoc.empty) {
            const parentData = parentDoc.docs[0].data();
            topicId = parentData.topicId;
          }
        }
        
        if (topicId) {
          // Update concept with topicId
          await updateDoc(doc(db, 'concepts', conceptDoc.id), {
            topicId: topicId
          });
          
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