
// import { useState, useMemo } from 'react';
// import { FiPlus, FiArrowLeft, FiAlertCircle, FiBook, FiLayers, FiCheckCircle, FiTool } from 'react-icons/fi';
// import TopicCard from './TopicCard';
// import TopicForm from './TopicForm';
// import TopicSearch from './TopicSearch';
// import ConceptForm from './ConceptForm';
// import ConceptViewer from './ConceptViewer';
// import Pagination from '../../hooks/Pagination';
// import { useTopics } from '../../hooks/useTopics';
// import { useNestedNotes } from '../../hooks/useNestedNotes';
// import { useAuth } from '../../context/AuthContext';
// import { fixExistingConcepts } from '../../utils/fixConcepts';
// import { motion, AnimatePresence } from 'framer-motion';
// import toast from 'react-hot-toast';

// // ============================================
// // LOGGING UTILITIES
// // ============================================
// const logOperation = (operation, status, details = {}) => {
//   const log = {
//     operation,
//     status,
//     timestamp: new Date().toISOString(),
//     ...details
//   };
//   console.log(`[TopicsView] ${operation}:`, log);
//   return log;
// };

// const logError = (operation, error, context = {}) => {
//   const errorLog = {
//     operation,
//     error: error.message,
//     code: error.code,
//     timestamp: new Date().toISOString(),
//     ...context
//   };
//   console.error(`[TopicsView] ERROR in ${operation}:`, errorLog);
//   return errorLog;
// };

// // ============================================
// // MAIN COMPONENT
// // ============================================
// const TopicsView = ({ subject, onBack }) => {
//   const { currentUser } = useAuth();

//   // ============================================
//   // VALIDATE SUBJECT PROP
//   // ============================================
//   if (!subject || !subject.id) {
//     console.error('[TopicsView] Invalid subject prop');
//     return (
//       <div className="flex items-center justify-center min-h-[60vh] p-4">
//         <motion.div 
//           initial={{ opacity: 0, y: 20 }}
//           animate={{ opacity: 1, y: 0 }}
//           className="text-center max-w-md w-full"
//         >
//           <div className="w-16 h-16 sm:w-20 sm:h-20 mx-auto mb-4 sm:mb-6 rounded-full bg-red-50 flex items-center justify-center">
//             <FiAlertCircle className="text-red-600" size={28} />
//           </div>
//           <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-2">Invalid Subject</h3>
//           <p className="text-sm sm:text-base text-gray-600 mb-4 sm:mb-6 px-4">
//             Please select a valid subject
//           </p>
//           <button
//             onClick={onBack}
//             className="w-full sm:w-auto px-6 py-3 bg-gray-900 text-white rounded-xl hover:bg-black transition-all font-bold shadow-lg active:scale-95"
//           >
//             Go Back
//           </button>
//         </motion.div>
//       </div>
//     );
//   }

//   // ============================================
//   // HOOKS
//   // ============================================
//   const { topics, loading: topicsLoading, error: topicsError } = useTopics(subject.id);
//   const {
//     createTopic,
//     updateTopic,
//     deleteTopic,
//     createConcept,
//     updateConcept,
//     deleteConcept,
//   } = useNestedNotes();

//   // ============================================
//   // STATE MANAGEMENT
//   // ============================================
//   // Form states
//   const [showTopicForm, setShowTopicForm] = useState(false);
//   const [showConceptForm, setShowConceptForm] = useState(false);
//   const [editingItem, setEditingItem] = useState(null);
//   const [isFixing, setIsFixing] = useState(false);
  
//   // Search state
//   const [searchTerm, setSearchTerm] = useState('');
  
//   // ✅ PAGINATION STATE
//   const [currentPage, setCurrentPage] = useState(1);
//   const ITEMS_PER_PAGE = 5;
  
//   // Concept creation states
//   const [selectedTopicId, setSelectedTopicId] = useState(null);
//   const [conceptLevel, setConceptLevel] = useState(2);
//   const [parentConceptId, setParentConceptId] = useState(null);
  
//   // Viewer states
//   const [viewingConcept, setViewingConcept] = useState(null);
//   const [showConceptViewer, setShowConceptViewer] = useState(false);
  
//   // Loading states
//   const [savingTopic, setSavingTopic] = useState(false);
//   const [savingConcept, setSavingConcept] = useState(false);
//   const [deletingItem, setDeletingItem] = useState(false);
//   const [updatingStatus, setUpdatingStatus] = useState(false);

//   // ============================================
//   // FILTERED TOPICS (SEARCH FUNCTIONALITY)
//   // ============================================
//   const filteredTopics = useMemo(() => {
//     if (!searchTerm.trim()) return topics;

//     const search = searchTerm.toLowerCase();
//     return topics.filter(topic => 
//       topic.title.toLowerCase().includes(search) ||
//       (topic.description && topic.description.toLowerCase().includes(search))
//     );
//   }, [topics, searchTerm]);

//   // ✅ PAGINATION LOGIC
//   const paginatedTopics = useMemo(() => {
//     const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
//     const endIndex = startIndex + ITEMS_PER_PAGE;
//     return filteredTopics.slice(startIndex, endIndex);
//   }, [filteredTopics, currentPage]);

//   const totalPages = Math.ceil(filteredTopics.length / ITEMS_PER_PAGE);

//   // Reset to page 1 when search changes
//   useMemo(() => {
//     setCurrentPage(1);
//   }, [searchTerm]);

//   // ============================================
//   // EVENT HANDLERS
//   // ============================================
  
//   // Pagination handler
//   const handlePageChange = (page) => {
//     if (page < 1 || page > totalPages) return;
//     setCurrentPage(page);
//     // Scroll to top of topics section
//     window.scrollTo({ top: 0, behavior: 'smooth' });
//   };

//   // Fix Concepts Utility
//   const handleFixConcepts = async () => {
//     if (!currentUser) {
//       toast.error('User not authenticated');
//       return;
//     }

//     if (!window.confirm('This will fix all concepts missing topicId. Continue?')) {
//       return;
//     }
    
//     setIsFixing(true);
//     try {
//       const result = await fixExistingConcepts(currentUser.uid);
//       toast.success(`Fixed ${result.fixedCount} concepts!`);
//       logOperation('FixConcepts', 'success', { fixedCount: result.fixedCount });
//     } catch (error) {
//       logError('FixConcepts', error);
//       toast.error('Failed to fix concepts');
//     } finally {
//       setIsFixing(false);
//     }
//   };

//   // Topic Submit Handler
//   const handleTopicSubmit = async (formData) => {
//     const operationId = `topic-submit-${Date.now()}`;
//     const isUpdate = editingItem && editingItem.type === 'topic';
    
//     try {
//       logOperation('HandleTopicSubmit', 'started', { 
//         operationId, isUpdate, topicId: editingItem?.id, subjectId: subject.id 
//       });

//       if (!formData || !formData.title) {
//         throw new Error('Invalid topic data');
//       }

//       setSavingTopic(true);
      
//       if (isUpdate) {
//         await updateTopic(editingItem.id, formData);
//         toast.success('Topic updated successfully');
//         logOperation('HandleTopicSubmit', 'updated', { operationId, topicId: editingItem.id });
//       } else {
//         const topicId = await createTopic(subject.id, formData);
//         toast.success('Topic created successfully');
//         logOperation('HandleTopicSubmit', 'created', { operationId, topicId, subjectId: subject.id });
//       }
      
//       setShowTopicForm(false);
//       setEditingItem(null);
      
//     } catch (error) {
//       logError('HandleTopicSubmit', error, { operationId, isUpdate, subjectId: subject.id });
//       toast.error(`Failed to ${isUpdate ? 'update' : 'create'} topic`);
//     } finally {
//       setSavingTopic(false);
//     }
//   };

//   // Concept Submit Handler
//   const handleConceptSubmit = async (formData) => {
//     const operationId = `concept-submit-${Date.now()}`;
//     const isUpdate = editingItem && editingItem.type === 'concept';
    
//     try {
//       logOperation('HandleConceptSubmit', 'started', { 
//         operationId, isUpdate, conceptId: editingItem?.id, parentConceptId, selectedTopicId, level: conceptLevel
//       });

//       if (!formData || !formData.title) {
//         throw new Error('Invalid concept data');
//       }

//       setSavingConcept(true);
      
//       if (isUpdate) {
//         await updateConcept(editingItem.id, formData);
//         toast.success('Concept updated successfully');
//         logOperation('HandleConceptSubmit', 'updated', { operationId, conceptId: editingItem.id });
//       } else {
//         const parentType = parentConceptId ? 'concept' : 'topic';
//         const parentId = parentConceptId || selectedTopicId;

//         if (!parentId) {
//           throw new Error('No parent selected for concept');
//         }

//         const conceptId = await createConcept(parentId, parentType, formData, conceptLevel);
//         toast.success('Concept created successfully');
//         logOperation('HandleConceptSubmit', 'created', { 
//           operationId, conceptId, parentId, parentType, level: conceptLevel 
//         });
//       }
      
//       setShowConceptForm(false);
//       setEditingItem(null);
//       setSelectedTopicId(null);
//       setParentConceptId(null);
//       setConceptLevel(2);
      
//     } catch (error) {
//       logError('HandleConceptSubmit', error, { operationId, isUpdate, parentConceptId, selectedTopicId });
//       toast.error(`Failed to ${isUpdate ? 'update' : 'create'} concept`);
//     } finally {
//       setSavingConcept(false);
//     }
//   };

//   // Add Concept Handler
//   const handleAddConcept = (topicId, level = 2) => {
//     try {
//       logOperation('HandleAddConcept', 'started', { topicId, level });

//       if (!topicId) {
//         throw new Error('Invalid topic ID');
//       }

//       setSelectedTopicId(topicId);
//       setParentConceptId(null);
//       setConceptLevel(level);
//       setEditingItem(null);
//       setShowConceptForm(true);

//       logOperation('HandleAddConcept', 'success', { topicId, level });
//     } catch (error) {
//       logError('HandleAddConcept', error, { topicId, level });
//       toast.error('Failed to open concept form');
//     }
//   };

//   // Add Nested Concept Handler
//   const handleAddNestedConcept = (parentId, level) => {
//     try {
//       logOperation('HandleAddNestedConcept', 'started', { parentId, level });

//       if (!parentId) {
//         throw new Error('Invalid parent concept ID');
//       }

//       setParentConceptId(parentId);
//       setSelectedTopicId(null);
//       setConceptLevel(level);
//       setEditingItem(null);
//       setShowConceptForm(true);

//       logOperation('HandleAddNestedConcept', 'success', { parentId, level });
//     } catch (error) {
//       logError('HandleAddNestedConcept', error, { parentId, level });
//       toast.error('Failed to open nested concept form');
//     }
//   };

//   // Edit Item Handler
//   const handleEditItem = (item) => {
//     try {
//       logOperation('HandleEditItem', 'started', { itemId: item?.id, itemType: item?.type });

//       if (!item || !item.id || !item.type) {
//         throw new Error('Invalid item to edit');
//       }

//       setEditingItem(item);
      
//       if (item.type === 'topic') {
//         setShowTopicForm(true);
//         setShowConceptForm(false);
//       } else if (item.type === 'concept') {
//         setShowConceptForm(true);
//         setShowTopicForm(false);
//         if (item.level) {
//           setConceptLevel(item.level);
//         }
//       } else {
//         throw new Error(`Unknown item type: ${item.type}`);
//       }

//       logOperation('HandleEditItem', 'success', { itemId: item.id, itemType: item.type });
//     } catch (error) {
//       logError('HandleEditItem', error, { item });
//       toast.error('Failed to edit item');
//     }
//   };

//   // View Concept Handler
//   const handleViewConcept = (concept) => {
//     try {
//       logOperation('HandleViewConcept', 'triggered', { conceptId: concept?.id });
      
//       if (!concept || !concept.id) {
//         throw new Error('Invalid concept to view');
//       }

//       setViewingConcept(concept);
//       setShowConceptViewer(true);
      
//       logOperation('HandleViewConcept', 'success', { conceptId: concept.id });
//     } catch (error) {
//       logError('HandleViewConcept', error, { concept });
//       toast.error('Failed to view concept');
//     }
//   };

//   // Close Concept Viewer
//   const handleCloseConceptViewer = () => {
//     logOperation('CloseConceptViewer', 'triggered');
//     setShowConceptViewer(false);
//     setViewingConcept(null);
//   };

//   // Delete Topic Handler
//   const handleDeleteTopic = async (topicId) => {
//     const operationId = `delete-topic-${Date.now()}`;
    
//     try {
//       logOperation('HandleDeleteTopic', 'started', { operationId, topicId, subjectId: subject.id });

//       if (!topicId) {
//         throw new Error('Invalid topic ID');
//       }

//       setDeletingItem(true);
//       await deleteTopic(topicId, subject.id);
//       toast.success('Topic deleted successfully');
      
//       // Adjust current page if needed after deletion
//       const newFilteredLength = filteredTopics.length - 1;
//       const newTotalPages = Math.ceil(newFilteredLength / ITEMS_PER_PAGE);
//       if (currentPage > newTotalPages && newTotalPages > 0) {
//         setCurrentPage(newTotalPages);
//       }
      
//       logOperation('HandleDeleteTopic', 'success', { operationId, topicId });
//     } catch (error) {
//       logError('HandleDeleteTopic', error, { operationId, topicId });
//       toast.error('Failed to delete topic');
//     } finally {
//       setDeletingItem(false);
//     }
//   };

//   // Delete Concept Handler
//   const handleDeleteConcept = async (conceptId) => {
//     const operationId = `delete-concept-${Date.now()}`;
    
//     try {
//       logOperation('HandleDeleteConcept', 'started', { operationId, conceptId });

//       if (!conceptId) {
//         throw new Error('Invalid concept ID');
//       }

//       setDeletingItem(true);
//       await deleteConcept(conceptId);
//       toast.success('Concept deleted successfully');
      
//       logOperation('HandleDeleteConcept', 'success', { operationId, conceptId });
//     } catch (error) {
//       logError('HandleDeleteConcept', error, { operationId, conceptId });
//       toast.error('Failed to delete concept');
//     } finally {
//       setDeletingItem(false);
//     }
//   };

//   // Update Status Handler
//   const handleUpdateStatus = async (topicId, status) => {
//     const operationId = `update-status-${Date.now()}`;
    
//     try {
//       logOperation('HandleUpdateStatus', 'started', { operationId, topicId, status });

//       if (!topicId) {
//         throw new Error('Invalid topic ID');
//       }

//       const validStatuses = ['not-started', 'in-progress', 'completed'];
//       if (!validStatuses.includes(status)) {
//         throw new Error(`Invalid status: ${status}`);
//       }

//       setUpdatingStatus(true);
//       await updateTopic(topicId, { status });
//       toast.success('Status updated successfully');
      
//       logOperation('HandleUpdateStatus', 'success', { operationId, topicId, status });
//     } catch (error) {
//       logError('HandleUpdateStatus', error, { operationId, topicId, status });
//       toast.error('Failed to update status');
//     } finally {
//       setUpdatingStatus(false);
//     }
//   };

//   // Close Topic Form
//   const handleCloseTopicForm = () => {
//     logOperation('CloseTopicForm', 'triggered');
//     setShowTopicForm(false);
//     setEditingItem(null);
//   };

//   // Close Concept Form
//   const handleCloseConceptForm = () => {
//     logOperation('CloseConceptForm', 'triggered');
//     setShowConceptForm(false);
//     setEditingItem(null);
//     setSelectedTopicId(null);
//     setParentConceptId(null);
//     setConceptLevel(2);
//   };

//   // Back Navigation
//   const handleBack = () => {
//     try {
//       logOperation('HandleBack', 'triggered', { subjectId: subject.id });

//       if (typeof onBack === 'function') {
//         onBack();
//       } else {
//         console.warn('[TopicsView] onBack is not a function');
//       }
//     } catch (error) {
//       logError('HandleBack', error);
//     }
//   };

//   // ============================================
//   // COMPUTED VALUES
//   // ============================================
//   const isLoading = topicsLoading || savingTopic || savingConcept || deletingItem || updatingStatus;

//   // ============================================
//   // ERROR STATE
//   // ============================================
//   if (topicsError) {
//     return (
//       <div className="flex items-center justify-center min-h-[60vh] p-4">
//         <motion.div 
//           initial={{ opacity: 0, y: 20 }}
//           animate={{ opacity: 1, y: 0 }}
//           className="text-center max-w-md w-full"
//         >
//           <div className="w-16 h-16 sm:w-20 sm:h-20 mx-auto mb-4 sm:mb-6 rounded-full bg-red-50 flex items-center justify-center">
//             <FiAlertCircle className="text-red-600" size={28} />
//           </div>
//           <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-2">Failed to Load Topics</h3>
//           <p className="text-sm sm:text-base text-gray-600 mb-4 sm:mb-6 px-4">{topicsError}</p>
//           <div className="flex flex-col sm:flex-row gap-3 justify-center px-4">
//             <button
//               onClick={() => window.location.reload()}
//               className="w-full sm:w-auto px-6 py-3 bg-gray-900 text-white rounded-xl hover:bg-black transition-all font-bold shadow-lg active:scale-95"
//             >
//               Retry
//             </button>
//             <button
//               onClick={handleBack}
//               className="w-full sm:w-auto px-6 py-3 bg-gray-200 text-gray-700 rounded-xl hover:bg-gray-300 transition-all font-bold active:scale-95"
//             >
//               Go Back
//             </button>
//           </div>
//         </motion.div>
//       </div>
//     );
//   }

//   // ============================================
//   // MAIN RENDER
//   // ============================================
//   return (
//     <div className="w-full max-w-7xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8 py-4 sm:py-6 lg:py-8 space-y-4 sm:space-y-6">
//       {/* ============================================ */}
//       {/* HEADER SECTION */}
//       {/* ============================================ */}
//       <div className="flex flex-col sm:flex-row items-start gap-3 sm:gap-4">
//         {/* Back Button */}
//         <button
//           onClick={handleBack}
//           className="w-10 h-10 sm:w-11 sm:h-11 flex items-center justify-center text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-xl transition-all disabled:opacity-50 active:scale-95"
//           disabled={isLoading}
//           title="Go back to subjects"
//           aria-label="Go back to subjects"
//         >
//           <FiArrowLeft size={20} className="sm:w-6 sm:h-6" />
//         </button>
        
//         {/* Subject Info */}
//         <div className="flex-1 min-w-0 w-full sm:w-auto">
//           <div className="flex items-start gap-2 sm:gap-3 mb-2 sm:mb-3">
//             <span className="text-2xl sm:text-3xl md:text-4xl flex-shrink-0" role="img" aria-label="Subject icon">
//               {subject.icon || '📚'}
//             </span>
//             <div className="flex-1 min-w-0">
//               <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900 break-words leading-tight">
//                 {subject.title}
//               </h1>
//               {subject.description && (
//                 <p className="text-xs sm:text-sm md:text-base text-gray-600 mt-1 break-words line-clamp-2">
//                   {subject.description}
//                 </p>
//               )}
//             </div>
//           </div>
          
//           {/* Statistics */}
//           <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm">
//             <div className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1 sm:py-1.5 bg-gray-100 text-gray-900 rounded-lg font-bold border border-gray-200">
//               <FiBook size={14} className="flex-shrink-0" />
//               <span>{topics.length} Topic{topics.length !== 1 ? 's' : ''}</span>
//             </div>
//             <div className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1 sm:py-1.5 bg-gray-100 text-gray-900 rounded-lg font-bold border border-gray-200">
//               <FiLayers size={14} className="flex-shrink-0" />
//               <span>{subject.statistics?.totalConcepts || 0} Concept{subject.statistics?.totalConcepts !== 1 ? 's' : ''}</span>
//             </div>
//             {subject.statistics?.completedTopics > 0 && (
//               <div className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1 sm:py-1.5 bg-black text-white rounded-lg font-bold">
//                 <FiCheckCircle size={14} className="flex-shrink-0" />
//                 <span>{subject.statistics.completedTopics} Done</span>
//               </div>
//             )}
            
//             {/* Fix Button */}
//             <button
//               onClick={handleFixConcepts}
//               disabled={isFixing || !currentUser}
//               className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1 sm:py-1.5 bg-gray-700 text-white rounded-lg hover:bg-gray-900 transition-all font-bold disabled:opacity-50 disabled:cursor-not-allowed active:scale-95"
//               title="Fix concepts missing topicId"
//               aria-label="Fix concepts"
//             >
//               <FiTool size={14} className="flex-shrink-0" />
//               <span className="hidden xs:inline">{isFixing ? 'Fixing...' : 'Fix'}</span>
//             </button>
//           </div>
//         </div>
        
//         {/* New Topic Button */}
//         <button
//           onClick={() => {
//             setEditingItem(null);
//             setShowTopicForm(true);
//           }}
//           className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 sm:px-5 lg:px-6 py-2.5 sm:py-3 bg-gray-900 text-white rounded-xl hover:bg-black transition-all shadow-lg hover:shadow-xl font-bold disabled:opacity-50 disabled:cursor-not-allowed active:scale-95"
//           disabled={isLoading}
//           title="Create new topic"
//           aria-label="Create new topic"
//         >
//           <FiPlus size={18} className="sm:w-5 sm:h-5 flex-shrink-0" />
//           <span>New Topic</span>
//         </button>
//       </div>

//       {/* ============================================ */}
//       {/* SEARCH BAR (Only show if topics exist) */}
//       {/* ============================================ */}
//       {topics.length > 0 && (
//         <TopicSearch
//           searchTerm={searchTerm}
//           onSearchChange={setSearchTerm}
//           resultCount={filteredTopics.length}
//           totalCount={topics.length}
//         />
//       )}

//       {/* ============================================ */}
//       {/* LOADING STATE */}
//       {/* ============================================ */}
//       {topicsLoading ? (
//         <div className="flex justify-center py-12 sm:py-16 lg:py-20">
//           <div className="text-center">
//             <div className="animate-spin rounded-full h-12 w-12 sm:h-16 sm:w-16 border-b-2 border-gray-900 mx-auto mb-4"></div>
//             <p className="text-sm sm:text-base text-gray-600 font-medium">Loading topics...</p>
//           </div>
//         </div>
//       ) : filteredTopics.length === 0 ? (
//         /* ============================================ */
//         /* EMPTY STATE */
//         /* ============================================ */
//         <motion.div
//           initial={{ opacity: 0, y: 20 }}
//           animate={{ opacity: 1, y: 0 }}
//           className="text-center py-12 sm:py-16 lg:py-20 bg-white rounded-xl sm:rounded-2xl shadow-lg border-2 border-gray-200"
//         >
//           <div className="w-16 h-16 sm:w-20 sm:h-20 mx-auto mb-4 sm:mb-6 rounded-full bg-gray-100 flex items-center justify-center">
//             <FiBook className="text-gray-400" size={28} />
//           </div>
//           <h3 className="text-lg sm:text-xl lg:text-2xl font-bold text-gray-900 mb-2 px-4">
//             {topics.length === 0 ? 'No topics yet' : 'No topics found'}
//           </h3>
//           <p className="text-sm sm:text-base text-gray-600 mb-4 sm:mb-6 max-w-md mx-auto px-4">
//             {topics.length === 0
//               ? 'Create your first topic to organize your notes and concepts'
//               : `No topics match "${searchTerm}". Try a different search.`}
//           </p>
//           {topics.length === 0 && (
//             <button
//               onClick={() => {
//                 setEditingItem(null);
//                 setShowTopicForm(true);
//               }}
//               className="px-5 sm:px-6 lg:px-8 py-2.5 sm:py-3 bg-gray-900 text-white rounded-xl hover:bg-black transition-all font-bold shadow-lg disabled:opacity-50 active:scale-95"
//               disabled={isLoading}
//             >
//               Create First Topic
//             </button>
//           )}
//         </motion.div>
//       ) : (
//         <>
//           {/* ============================================ */}
//           {/* TOPICS LIST (PAGINATED) */}
//           {/* ============================================ */}
//           <motion.div layout className="space-y-3 sm:space-y-4">
//             <AnimatePresence mode="popLayout">
//               {paginatedTopics.map((topic) => (
//                 <motion.div
//                   key={topic.id}
//                   initial={{ opacity: 0, y: 20 }}
//                   animate={{ opacity: 1, y: 0 }}
//                   exit={{ opacity: 0, y: -20 }}
//                   transition={{ duration: 0.2 }}
//                   layout
//                 >
//                   <TopicCard
//                     topic={topic}
//                     onEdit={handleEditItem}
//                     onDelete={handleDeleteTopic}
//                     onUpdateStatus={handleUpdateStatus}
//                     onAddConcept={(topicId) => handleAddConcept(topicId, 2)}
//                     onAddNestedConcept={handleAddNestedConcept}
//                     onDeleteConcept={handleDeleteConcept}
//                     onEditConcept={handleEditItem}
//                     onViewConcept={handleViewConcept}
//                     disabled={isLoading}
//                   />
//                 </motion.div>
//               ))}
//             </AnimatePresence>
//           </motion.div>

//           {/* ============================================ */}
//           {/* PAGINATION */}
//           {/* ============================================ */}
//           <Pagination
//             currentPage={currentPage}
//             totalPages={totalPages}
//             onPageChange={handlePageChange}
//             itemsPerPage={ITEMS_PER_PAGE}
//             totalItems={filteredTopics.length}
//             disabled={isLoading}
//           />
//         </>
//       )}

//       {/* ============================================ */}
//       {/* GLOBAL LOADING OVERLAY */}
//       {/* ============================================ */}
//       {(deletingItem || updatingStatus) && (
//         <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-40 p-4">
//           <div className="bg-white rounded-xl sm:rounded-2xl p-6 sm:p-8 shadow-2xl max-w-sm w-full">
//             <div className="animate-spin rounded-full h-12 w-12 sm:h-16 sm:w-16 border-b-2 border-gray-900 mx-auto mb-4"></div>
//             <p className="text-sm sm:text-base text-gray-900 font-bold text-center">
//               {deletingItem ? 'Deleting...' : 'Updating...'}
//             </p>
//           </div>
//         </div>
//       )}

//       {/* ============================================ */}
//       {/* MODALS */}
//       {/* ============================================ */}
      
//       {/* Topic Form Modal */}
//       <AnimatePresence>
//         {showTopicForm && (
//           <TopicForm
//             topic={editingItem && editingItem.type === 'topic' ? editingItem : null}
//             onSubmit={handleTopicSubmit}
//             onClose={handleCloseTopicForm}
//             isLoading={savingTopic}
//           />
//         )}
//       </AnimatePresence>

//       {/* Concept Form Modal */}
//       <AnimatePresence>
//         {showConceptForm && (
//           <ConceptForm
//             concept={editingItem && editingItem.type === 'concept' ? editingItem : null}
//             level={conceptLevel}
//             onSubmit={handleConceptSubmit}
//             onClose={handleCloseConceptForm}
//             isLoading={savingConcept}
//           />
//         )}
//       </AnimatePresence>

//       {/* Concept Viewer Modal */}
//       <AnimatePresence>
//         {showConceptViewer && viewingConcept && (
//           <ConceptViewer
//             concept={viewingConcept}
//             isOpen={showConceptViewer}
//             onClose={handleCloseConceptViewer}
//             onEdit={(concept) => {
//               handleCloseConceptViewer();
//               handleEditItem(concept);
//             }}
//           />
//         )}
//       </AnimatePresence>
//     </div>
//   );
// };

// export default TopicsView; 
import { useState, useMemo } from 'react';
import { 
  FiPlus, 
  FiArrowLeft, 
  FiAlertCircle, 
  FiBook, 
  FiLayers, 
  FiCheckCircle, 
  FiTool,
  FiCode,
  FiCpu,
  FiDatabase,
  FiGlobe,
  FiMusic,
  FiPenTool,
  FiTrendingUp,
  FiZap,
  FiActivity,
  FiAperture,
  FiBox,
  FiCloud,
  FiCommand,
  FiCompass,
  FiHeart,
  FiTarget,
  FiAward
} from 'react-icons/fi';
import TopicCard from './TopicCard';
import TopicForm from './TopicForm';
import TopicSearch from './TopicSearch';
import ConceptForm from './ConceptForm';
import ConceptViewer from './ConceptViewer';
import Pagination from '../../hooks/Pagination';
import { useTopics } from '../../hooks/useTopics';
import { useNestedNotes } from '../../hooks/useNestedNotes';
import { useAuth } from '../../context/AuthContext';
import { fixExistingConcepts } from '../../utils/fixConcepts';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';

// ============================================
// ICON MAPPING (Same as SubjectCard)
// ============================================
const iconMap = {
  FiBook: FiBook,
  FiCode: FiCode,
  FiCpu: FiCpu,
  FiDatabase: FiDatabase,
  FiGlobe: FiGlobe,
  FiLayers: FiLayers,
  FiMusic: FiMusic,
  FiPenTool: FiPenTool,
  FiTrendingUp: FiTrendingUp,
  FiZap: FiZap,
  FiActivity: FiActivity,
  FiAperture: FiAperture,
  FiBox: FiBox,
  FiCloud: FiCloud,
  FiCommand: FiCommand,
  FiCompass: FiCompass,
  FiHeart: FiHeart,
  FiTarget: FiTarget,
  FiAward: FiAward,
};

// Get icon component from string name
const getIconComponent = (iconName) => {
  return iconMap[iconName] || FiBook;
};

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
    console.log(`[TopicsView] ${operation}:`, log);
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
  console.error(`[TopicsView] ERROR in ${operation}:`, errorLog);
  return errorLog;
};

// ============================================
// MAIN COMPONENT
// ============================================
const TopicsView = ({ subject, onBack }) => {
  const { currentUser } = useAuth();

  // ============================================
  // VALIDATE SUBJECT PROP
  // ============================================
  if (!subject || !subject.id) {
    console.error('[TopicsView] Invalid subject prop');
    return (
      <div className="flex items-center justify-center min-h-[60vh] p-4">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center max-w-md w-full"
        >
          <div className="w-16 h-16 sm:w-20 sm:h-20 mx-auto mb-4 sm:mb-6 rounded-full bg-red-50 flex items-center justify-center">
            <FiAlertCircle className="text-red-600" size={28} />
          </div>
          <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-2">Invalid Subject</h3>
          <p className="text-sm sm:text-base text-gray-600 mb-4 sm:mb-6 px-4">
            Please select a valid subject
          </p>
          <button
            onClick={onBack}
            className="w-full sm:w-auto px-6 py-3 bg-gray-900 text-white rounded-xl hover:bg-black transition-all font-bold shadow-lg active:scale-95"
          >
            Go Back
          </button>
        </motion.div>
      </div>
    );
  }

  // ============================================
  // HOOKS
  // ============================================
  const { topics, loading: topicsLoading, error: topicsError } = useTopics(subject.id);
  const {
    createTopic,
    updateTopic,
    deleteTopic,
    createConcept,
    updateConcept,
    deleteConcept,
  } = useNestedNotes();

  // ============================================
  // STATE MANAGEMENT
  // ============================================
  const [showTopicForm, setShowTopicForm] = useState(false);
  const [showConceptForm, setShowConceptForm] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [isFixing, setIsFixing] = useState(false);
  const [imageError, setImageError] = useState(false);
  
  const [searchTerm, setSearchTerm] = useState('');
  
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 5;
  
  const [selectedTopicId, setSelectedTopicId] = useState(null);
  const [conceptLevel, setConceptLevel] = useState(2);
  const [parentConceptId, setParentConceptId] = useState(null);
  
  const [viewingConcept, setViewingConcept] = useState(null);
  const [showConceptViewer, setShowConceptViewer] = useState(false);
  
  const [savingTopic, setSavingTopic] = useState(false);
  const [savingConcept, setSavingConcept] = useState(false);
  const [deletingItem, setDeletingItem] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  // ============================================
  // GET SUBJECT ICON/THUMBNAIL
  // ============================================
  const hasThumbnail = subject.thumbnailUrl && !imageError;
  const IconComponent = getIconComponent(subject.icon);

  // ============================================
  // FILTERED TOPICS (SEARCH FUNCTIONALITY)
  // ============================================
  const filteredTopics = useMemo(() => {
    if (!searchTerm.trim()) return topics;

    const search = searchTerm.toLowerCase();
    return topics.filter(topic => 
      topic.title.toLowerCase().includes(search) ||
      (topic.description && topic.description.toLowerCase().includes(search))
    );
  }, [topics, searchTerm]);

  // PAGINATION LOGIC
  const paginatedTopics = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    const endIndex = startIndex + ITEMS_PER_PAGE;
    return filteredTopics.slice(startIndex, endIndex);
  }, [filteredTopics, currentPage]);

  const totalPages = Math.ceil(filteredTopics.length / ITEMS_PER_PAGE);

  useMemo(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  // ============================================
  // EVENT HANDLERS
  // ============================================
  
  const handlePageChange = (page) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFixConcepts = async () => {
    if (!currentUser) {
      toast.error('User not authenticated');
      return;
    }

    if (!window.confirm('This will fix all concepts missing topicId. Continue?')) {
      return;
    }
    
    setIsFixing(true);
    try {
      const result = await fixExistingConcepts(currentUser.uid);
      toast.success(`Fixed ${result.fixedCount} concepts!`);
      logOperation('FixConcepts', 'success', { fixedCount: result.fixedCount });
    } catch (error) {
      logError('FixConcepts', error);
      toast.error('Failed to fix concepts');
    } finally {
      setIsFixing(false);
    }
  };

  const handleTopicSubmit = async (formData) => {
    const operationId = `topic-submit-${Date.now()}`;
    const isUpdate = editingItem && editingItem.type === 'topic';
    
    try {
      logOperation('HandleTopicSubmit', 'started', { 
        operationId, isUpdate, topicId: editingItem?.id, subjectId: subject.id 
      });

      if (!formData || !formData.title) {
        throw new Error('Invalid topic data');
      }

      setSavingTopic(true);
      
      if (isUpdate) {
        await updateTopic(editingItem.id, formData);
        toast.success('Topic updated successfully');
        logOperation('HandleTopicSubmit', 'updated', { operationId, topicId: editingItem.id });
      } else {
        const topicId = await createTopic(subject.id, formData);
        toast.success('Topic created successfully');
        logOperation('HandleTopicSubmit', 'created', { operationId, topicId, subjectId: subject.id });
      }
      
      setShowTopicForm(false);
      setEditingItem(null);
      
    } catch (error) {
      logError('HandleTopicSubmit', error, { operationId, isUpdate, subjectId: subject.id });
      toast.error(`Failed to ${isUpdate ? 'update' : 'create'} topic`);
    } finally {
      setSavingTopic(false);
    }
  };

  const handleConceptSubmit = async (formData) => {
    const operationId = `concept-submit-${Date.now()}`;
    const isUpdate = editingItem && editingItem.type === 'concept';
    
    try {
      logOperation('HandleConceptSubmit', 'started', { 
        operationId, isUpdate, conceptId: editingItem?.id, parentConceptId, selectedTopicId, level: conceptLevel
      });

      if (!formData || !formData.title) {
        throw new Error('Invalid concept data');
      }

      setSavingConcept(true);
      
      if (isUpdate) {
        await updateConcept(editingItem.id, formData);
        toast.success('Concept updated successfully');
        logOperation('HandleConceptSubmit', 'updated', { operationId, conceptId: editingItem.id });
      } else {
        const parentType = parentConceptId ? 'concept' : 'topic';
        const parentId = parentConceptId || selectedTopicId;

        if (!parentId) {
          throw new Error('No parent selected for concept');
        }

        const conceptId = await createConcept(parentId, parentType, formData, conceptLevel);
        toast.success('Concept created successfully');
        logOperation('HandleConceptSubmit', 'created', { 
          operationId, conceptId, parentId, parentType, level: conceptLevel 
        });
      }
      
      setShowConceptForm(false);
      setEditingItem(null);
      setSelectedTopicId(null);
      setParentConceptId(null);
      setConceptLevel(2);
      
    } catch (error) {
      logError('HandleConceptSubmit', error, { operationId, isUpdate, parentConceptId, selectedTopicId });
      toast.error(`Failed to ${isUpdate ? 'update' : 'create'} concept`);
    } finally {
      setSavingConcept(false);
    }
  };

  const handleAddConcept = (topicId, level = 2) => {
    try {
      logOperation('HandleAddConcept', 'started', { topicId, level });

      if (!topicId) {
        throw new Error('Invalid topic ID');
      }

      setSelectedTopicId(topicId);
      setParentConceptId(null);
      setConceptLevel(level);
      setEditingItem(null);
      setShowConceptForm(true);

      logOperation('HandleAddConcept', 'success', { topicId, level });
    } catch (error) {
      logError('HandleAddConcept', error, { topicId, level });
      toast.error('Failed to open concept form');
    }
  };

  const handleAddNestedConcept = (parentId, level) => {
    try {
      logOperation('HandleAddNestedConcept', 'started', { parentId, level });

      if (!parentId) {
        throw new Error('Invalid parent concept ID');
      }

      setParentConceptId(parentId);
      setSelectedTopicId(null);
      setConceptLevel(level);
      setEditingItem(null);
      setShowConceptForm(true);

      logOperation('HandleAddNestedConcept', 'success', { parentId, level });
    } catch (error) {
      logError('HandleAddNestedConcept', error, { parentId, level });
      toast.error('Failed to open nested concept form');
    }
  };

  const handleEditItem = (item) => {
    try {
      logOperation('HandleEditItem', 'started', { itemId: item?.id, itemType: item?.type });

      if (!item || !item.id || !item.type) {
        throw new Error('Invalid item to edit');
      }

      setEditingItem(item);
      
      if (item.type === 'topic') {
        setShowTopicForm(true);
        setShowConceptForm(false);
      } else if (item.type === 'concept') {
        setShowConceptForm(true);
        setShowTopicForm(false);
        if (item.level) {
          setConceptLevel(item.level);
        }
      } else {
        throw new Error(`Unknown item type: ${item.type}`);
      }

      logOperation('HandleEditItem', 'success', { itemId: item.id, itemType: item.type });
    } catch (error) {
      logError('HandleEditItem', error, { item });
      toast.error('Failed to edit item');
    }
  };

  const handleViewConcept = (concept) => {
    try {
      logOperation('HandleViewConcept', 'triggered', { conceptId: concept?.id });
      
      if (!concept || !concept.id) {
        throw new Error('Invalid concept to view');
      }

      setViewingConcept(concept);
      setShowConceptViewer(true);
      
      logOperation('HandleViewConcept', 'success', { conceptId: concept.id });
    } catch (error) {
      logError('HandleViewConcept', error, { concept });
      toast.error('Failed to view concept');
    }
  };

  const handleCloseConceptViewer = () => {
    logOperation('CloseConceptViewer', 'triggered');
    setShowConceptViewer(false);
    setViewingConcept(null);
  };

  const handleDeleteTopic = async (topicId) => {
    const operationId = `delete-topic-${Date.now()}`;
    
    try {
      logOperation('HandleDeleteTopic', 'started', { operationId, topicId, subjectId: subject.id });

      if (!topicId) {
        throw new Error('Invalid topic ID');
      }

      setDeletingItem(true);
      await deleteTopic(topicId, subject.id);
      toast.success('Topic deleted successfully');
      
      const newFilteredLength = filteredTopics.length - 1;
      const newTotalPages = Math.ceil(newFilteredLength / ITEMS_PER_PAGE);
      if (currentPage > newTotalPages && newTotalPages > 0) {
        setCurrentPage(newTotalPages);
      }
      
      logOperation('HandleDeleteTopic', 'success', { operationId, topicId });
    } catch (error) {
      logError('HandleDeleteTopic', error, { operationId, topicId });
      toast.error('Failed to delete topic');
    } finally {
      setDeletingItem(false);
    }
  };

  const handleDeleteConcept = async (conceptId) => {
    const operationId = `delete-concept-${Date.now()}`;
    
    try {
      logOperation('HandleDeleteConcept', 'started', { operationId, conceptId });

      if (!conceptId) {
        throw new Error('Invalid concept ID');
      }

      setDeletingItem(true);
      await deleteConcept(conceptId);
      toast.success('Concept deleted successfully');
      
      logOperation('HandleDeleteConcept', 'success', { operationId, conceptId });
    } catch (error) {
      logError('HandleDeleteConcept', error, { operationId, conceptId });
      toast.error('Failed to delete concept');
    } finally {
      setDeletingItem(false);
    }
  };

  const handleUpdateStatus = async (topicId, status) => {
    const operationId = `update-status-${Date.now()}`;
    
    try {
      logOperation('HandleUpdateStatus', 'started', { operationId, topicId, status });

      if (!topicId) {
        throw new Error('Invalid topic ID');
      }

      const validStatuses = ['not-started', 'in-progress', 'completed'];
      if (!validStatuses.includes(status)) {
        throw new Error(`Invalid status: ${status}`);
      }

      setUpdatingStatus(true);
      await updateTopic(topicId, { status });
      toast.success('Status updated successfully');
      
      logOperation('HandleUpdateStatus', 'success', { operationId, topicId, status });
    } catch (error) {
      logError('HandleUpdateStatus', error, { operationId, topicId, status });
      toast.error('Failed to update status');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleCloseTopicForm = () => {
    logOperation('CloseTopicForm', 'triggered');
    setShowTopicForm(false);
    setEditingItem(null);
  };

  const handleCloseConceptForm = () => {
    logOperation('CloseConceptForm', 'triggered');
    setShowConceptForm(false);
    setEditingItem(null);
    setSelectedTopicId(null);
    setParentConceptId(null);
    setConceptLevel(2);
  };

  const handleBack = () => {
    try {
      logOperation('HandleBack', 'triggered', { subjectId: subject.id });

      if (typeof onBack === 'function') {
        onBack();
      } else {
        console.warn('[TopicsView] onBack is not a function');
      }
    } catch (error) {
      logError('HandleBack', error);
    }
  };

  const isLoading = topicsLoading || savingTopic || savingConcept || deletingItem || updatingStatus;

  // ============================================
  // ERROR STATE
  // ============================================
  if (topicsError) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] p-4">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center max-w-md w-full"
        >
          <div className="w-16 h-16 sm:w-20 sm:h-20 mx-auto mb-4 sm:mb-6 rounded-full bg-red-50 flex items-center justify-center">
            <FiAlertCircle className="text-red-600" size={28} />
          </div>
          <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-2">Failed to Load Topics</h3>
          <p className="text-sm sm:text-base text-gray-600 mb-4 sm:mb-6 px-4">{topicsError}</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center px-4">
            <button
              onClick={() => window.location.reload()}
              className="w-full sm:w-auto px-6 py-3 bg-gray-900 text-white rounded-xl hover:bg-black transition-all font-bold shadow-lg active:scale-95"
            >
              Retry
            </button>
            <button
              onClick={handleBack}
              className="w-full sm:w-auto px-6 py-3 bg-gray-200 text-gray-700 rounded-xl hover:bg-gray-300 transition-all font-bold active:scale-95"
            >
              Go Back
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  // ============================================
  // MAIN RENDER
  // ============================================
  return (
    <div className="w-full max-w-7xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8 py-4 sm:py-6 lg:py-8 space-y-4 sm:space-y-6">
      
      {/* ============================================ */}
      {/* HEADER SECTION WITH THUMBNAIL/ICON */}
      {/* ============================================ */}
      <div className="flex flex-col sm:flex-row items-start gap-3 sm:gap-4">
        
        {/* Back Button */}
        <button
          onClick={handleBack}
          className="w-10 h-10 sm:w-11 sm:h-11 flex items-center justify-center text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-xl transition-all disabled:opacity-50 active:scale-95 flex-shrink-0"
          disabled={isLoading}
          title="Go back to subjects"
          aria-label="Go back to subjects"
        >
          <FiArrowLeft size={20} className="sm:w-6 sm:h-6" />
        </button>
        
        {/* Subject Info with Thumbnail/Icon */}
        <div className="flex-1 min-w-0 w-full sm:w-auto">
          <div className="flex items-start gap-3 sm:gap-4 mb-2 sm:mb-3">
            
            {/* ✅ SUBJECT THUMBNAIL OR ICON */}
            <div className="flex-shrink-0">
              {hasThumbnail ? (
                // Show Thumbnail Image
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  className="relative"
                >
                  <img
                    src={subject.thumbnailUrl}
                    alt={subject.title}
                    className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 rounded-2xl object-cover shadow-lg border-2 border-gray-200"
                    onError={() => setImageError(true)}
                  />
                  {/* Overlay with subject color */}
                  <div 
                    className="absolute inset-0 rounded-2xl border-4 opacity-30"
                    style={{ borderColor: subject.color || '#1F2937' }}
                  />
                </motion.div>
              ) : (
                // Show Icon Component
                <motion.div
                  whileHover={{ scale: 1.05, rotate: 5 }}
                  className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 rounded-2xl shadow-lg flex items-center justify-center"
                  style={{ 
                    background: `linear-gradient(135deg, ${subject.color || '#1F2937'}, ${subject.color || '#1F2937'}dd)` 
                  }}
                >
                  <IconComponent 
                    className="text-white" 
                    size={32} 
                    strokeWidth={1.5}
                  />
                </motion.div>
              )}
            </div>

            {/* Title and Description */}
            <div className="flex-1 min-w-0">
              <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900 break-words leading-tight mb-1">
                {subject.title}
              </h1>
              {subject.description && (
                <p className="text-xs sm:text-sm md:text-base text-gray-600 mt-1 break-words line-clamp-2">
                  {subject.description}
                </p>
              )}
            </div>
          </div>
          
          {/* Statistics */}
          <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm">
            <div className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1 sm:py-1.5 bg-gradient-to-r from-blue-50 to-blue-100 text-blue-700 rounded-lg font-bold border border-blue-200">
              <FiBook size={14} className="flex-shrink-0" />
              <span>{topics.length} Topic{topics.length !== 1 ? 's' : ''}</span>
            </div>
            
            <div className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1 sm:py-1.5 bg-gradient-to-r from-purple-50 to-purple-100 text-purple-700 rounded-lg font-bold border border-purple-200">
              <FiLayers size={14} className="flex-shrink-0" />
              <span>{subject.statistics?.totalConcepts || 0} Concept{subject.statistics?.totalConcepts !== 1 ? 's' : ''}</span>
            </div>
            
            {subject.statistics?.completedTopics > 0 && (
              <div className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1 sm:py-1.5 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white rounded-lg font-bold shadow-md">
                <FiCheckCircle size={14} className="flex-shrink-0" />
                <span>{subject.statistics.completedTopics} Done</span>
              </div>
            )}
            
            {/* Fix Concepts Utility */}
            {currentUser && (
              <button
                onClick={handleFixConcepts}
                disabled={isFixing || !currentUser}
                className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1 sm:py-1.5 bg-gray-700 text-white rounded-lg hover:bg-gray-900 transition-all font-bold disabled:opacity-50 disabled:cursor-not-allowed active:scale-95 shadow-md"
                title="Fix concepts missing topicId"
                aria-label="Fix concepts"
              >
                <FiTool size={14} className="flex-shrink-0" />
                <span className="hidden xs:inline">{isFixing ? 'Fixing...' : 'Fix'}</span>
              </button>
            )}
          </div>
        </div>
        
        {/* New Topic Button */}
        <button
          onClick={() => {
            setEditingItem(null);
            setShowTopicForm(true);
          }}
          className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 sm:px-5 lg:px-6 py-2.5 sm:py-3 bg-gray-900 text-white rounded-xl hover:bg-black transition-all shadow-lg hover:shadow-xl font-bold disabled:opacity-50 disabled:cursor-not-allowed active:scale-95"
          disabled={isLoading}
          title="Create new topic"
          aria-label="Create new topic"
        >
          <FiPlus size={18} className="sm:w-5 sm:h-5 flex-shrink-0" />
          <span>New Topic</span>
        </button>
      </div>

      {/* ============================================ */}
      {/* SEARCH BAR */}
      {/* ============================================ */}
      {topics.length > 0 && (
        <TopicSearch
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          resultCount={filteredTopics.length}
          totalCount={topics.length}
        />
      )}

      {/* ============================================ */}
      {/* LOADING STATE */}
      {/* ============================================ */}
      {topicsLoading ? (
        <div className="flex justify-center py-12 sm:py-16 lg:py-20">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 sm:h-16 sm:h-16 border-b-2 border-gray-900 mx-auto mb-4"></div>
            <p className="text-sm sm:text-base text-gray-600 font-medium">Loading topics...</p>
          </div>
        </div>
      ) : filteredTopics.length === 0 ? (
        
   
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center py-12 sm:py-16 lg:py-20 bg-white rounded-xl sm:rounded-2xl shadow-lg border-2 border-gray-200"
        >
          <div className="w-16 h-16 sm:w-20 sm:h-20 mx-auto mb-4 sm:mb-6 rounded-full bg-gray-100 flex items-center justify-center">
            <FiBook className="text-gray-400" size={28} />
          </div>
          <h3 className="text-lg sm:text-xl lg:text-2xl font-bold text-gray-900 mb-2 px-4">
            {topics.length === 0 ? 'No topics yet' : 'No topics found'}
          </h3>
          <p className="text-sm sm:text-base text-gray-600 mb-4 sm:mb-6 max-w-md mx-auto px-4">
            {topics.length === 0
              ? 'Create your first topic to organize your notes and concepts'
              : `No topics match "${searchTerm}". Try a different search.`}
          </p>
          {topics.length === 0 && (
            <button
              onClick={() => {
                setEditingItem(null);
                setShowTopicForm(true);
              }}
              className="px-5 sm:px-6 lg:px-8 py-2.5 sm:py-3 bg-gray-900 text-white rounded-xl hover:bg-black transition-all font-bold shadow-lg disabled:opacity-50 active:scale-95"
              disabled={isLoading}
            >
              Create First Topic
            </button>
          )}
        </motion.div>
      ) : (
        <>
          {/* ============================================ */}
          {/* TOPICS LIST (PAGINATED) */}
          {/* ============================================ */}
          <motion.div layout className="space-y-3 sm:space-y-4">
            <AnimatePresence mode="popLayout">
              {paginatedTopics.map((topic) => (
                <motion.div
                  key={topic.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.2 }}
                  layout
                >
                  <TopicCard
                    topic={topic}
                    onEdit={handleEditItem}
                    onDelete={handleDeleteTopic}
                    onUpdateStatus={handleUpdateStatus}
                    onAddConcept={(topicId) => handleAddConcept(topicId, 2)}
                    onAddNestedConcept={handleAddNestedConcept}
                    onDeleteConcept={handleDeleteConcept}
                    onEditConcept={handleEditItem}
                    onViewConcept={handleViewConcept}
                    disabled={isLoading}
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>

       
       
          {filteredTopics.length > ITEMS_PER_PAGE && (
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={handlePageChange}
              itemsPerPage={ITEMS_PER_PAGE}
              totalItems={filteredTopics.length}
              disabled={isLoading}
            />
          )}
        </>
      )}

      {(deletingItem || updatingStatus) && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-40 p-4">
          <div className="bg-white rounded-xl sm:rounded-2xl p-6 sm:p-8 shadow-2xl max-w-sm w-full">
            <div className="animate-spin rounded-full h-12 w-12 sm:h-16 sm:w-16 border-b-2 border-gray-900 mx-auto mb-4"></div>
            <p className="text-sm sm:text-base text-gray-900 font-bold text-center">
              {deletingItem ? 'Deleting...' : 'Updating...'}
            </p>
          </div>
        </div>
      )}

      {/* ============================================ */}
      {/* MODALS */}
      {/* ============================================ */}
      
      {/* Topic Form Modal */}
      <AnimatePresence>
        {showTopicForm && (
          <TopicForm
            topic={editingItem && editingItem.type === 'topic' ? editingItem : null}
            onSubmit={handleTopicSubmit}
            onClose={handleCloseTopicForm}
            isLoading={savingTopic}
          />
        )}
      </AnimatePresence>

      {/* Concept Form Modal */}
      <AnimatePresence>
        {showConceptForm && (
          <ConceptForm
            concept={editingItem && editingItem.type === 'concept' ? editingItem : null}
            level={conceptLevel}
            onSubmit={handleConceptSubmit}
            onClose={handleCloseConceptForm}
            isLoading={savingConcept}
          />
        )}
      </AnimatePresence>

      {/* Concept Viewer Modal */}
      <AnimatePresence>
        {showConceptViewer && viewingConcept && (
          <ConceptViewer
            concept={viewingConcept}
            isOpen={showConceptViewer}
            onClose={handleCloseConceptViewer}
            onEdit={(concept) => {
              handleCloseConceptViewer();
              handleEditItem(concept);
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default TopicsView;