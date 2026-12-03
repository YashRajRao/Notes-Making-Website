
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
import { useState, useMemo, useEffect, useRef } from 'react';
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
import SortSelect from '../Common/SortSelect';
import { useWorkspace } from '../../context/useWorkspace';
import { sortWorkspaceItems } from '../../utils/workspaceFeatures';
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
  if (import.meta.env.DEV) {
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
const TopicsView = ({ subject, onBack, navigationTarget }) => {
  const { currentUser } = useAuth();
  const { sort, recordRecent, data: workspaceData, synced: workspaceSynced } = useWorkspace();

  // ============================================
  // HOOKS
  // ============================================
  const { topics, loading: topicsLoading, error: topicsError } = useTopics(subject?.id);
  const {
    subjects,
    createTopic,
    updateTopic,
    deleteTopic,
    createConcept,
    updateConcept,
    deleteConcept,
  } = useNestedNotes({ subscribeSubjects: false });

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
  const handledNavigation = useRef(null);
  const ITEMS_PER_PAGE = 2;
  
  const [selectedTopicId, setSelectedTopicId] = useState(null);
  const [conceptLevel, setConceptLevel] = useState(2);
  const [parentConceptId, setParentConceptId] = useState(null);
  
  const [viewingConcept, setViewingConcept] = useState(null);
  const [showConceptViewer, setShowConceptViewer] = useState(false);
  
  const [savingTopic, setSavingTopic] = useState(false);
  const [savingConcept, setSavingConcept] = useState(false);
  const [deletingItem, setDeletingItem] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  useEffect(() => {
    if (viewingConcept && workspaceSynced?.concepts &&
        !workspaceData?.concepts?.some((item) => item.id === viewingConcept.id)) {
      setViewingConcept(null);
      setShowConceptViewer(false);
    }
  }, [viewingConcept, workspaceData?.concepts, workspaceSynced?.concepts]);

  const currentSubject = useMemo(() => {
    if (!subject?.id) return subject;
    return (
      workspaceData?.subjects?.find((item) => item.id === subject.id) ||
      subjects?.find((item) => item.id === subject.id) ||
      subject
    );
  }, [workspaceData?.subjects, subjects, subject]);

  // ============================================
  // FILTERED TOPICS (SEARCH FUNCTIONALITY)
  // ============================================
  const sortedTopics = useMemo(() => sortWorkspaceItems(topics, sort), [topics, sort]);
  const filteredTopics = useMemo(() => {
    if (!searchTerm.trim()) return sortedTopics;

    const search = searchTerm.toLowerCase();
    return sortedTopics.filter(topic =>
      topic.title.toLowerCase().includes(search) ||
      (topic.description && topic.description.toLowerCase().includes(search))
    );
  }, [sortedTopics, searchTerm]);

  // PAGINATION LOGIC
  const paginatedTopics = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    const endIndex = startIndex + ITEMS_PER_PAGE;
    return filteredTopics.slice(startIndex, endIndex);
  }, [filteredTopics, currentPage]);

  const totalPages = Math.ceil(filteredTopics.length / ITEMS_PER_PAGE);

  useEffect(() => {
    if (!topicsLoading) setCurrentPage((page) => Math.min(page, Math.max(1, totalPages)));
  }, [totalPages, topicsLoading]);

  // Resolve sidebar jumps against the full, unfiltered topic list (including later pages).
  useEffect(() => {
    if (!navigationTarget?.topicId || topicsLoading || handledNavigation.current === navigationTarget) return;
    const index = sortedTopics.findIndex((topic) => topic.id === navigationTarget.topicId);
    if (index < 0) {
      handledNavigation.current = navigationTarget;
      toast.error('This topic is no longer available.');
      return;
    }
    handledNavigation.current = navigationTarget;
    setSearchTerm('');
    setCurrentPage(Math.floor(index / ITEMS_PER_PAGE) + 1);
    setShowConceptViewer(false);
    setViewingConcept(null);
  }, [navigationTarget, sortedTopics, topicsLoading]);

  const previousSort = useRef(sort);
  useEffect(() => {
    if (previousSort.current !== sort) { previousSort.current = sort; setCurrentPage(1); }
  }, [sort]);

  const completedTopicsCount = useMemo(() => {
    if (topics.length > 0) {
      return topics.filter((topic) => topic.status === 'completed').length;
    }
    return currentSubject?.statistics?.completedTopics || 0;
  }, [topics, currentSubject]);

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
  // GET SUBJECT ICON/THUMBNAIL
  // ============================================
  const hasThumbnail = currentSubject.thumbnailUrl && !imageError;
  const IconComponent = getIconComponent(currentSubject.icon);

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
        toast.error('Invalid topic data');
        return;
      }

      setSavingTopic(true);
      
      if (isUpdate) {
        await updateTopic(editingItem.id, formData);
        logOperation('HandleTopicSubmit', 'updated', { operationId, topicId: editingItem.id });
      } else {
        const topicId = await createTopic(subject.id, formData);
        logOperation('HandleTopicSubmit', 'created', { operationId, topicId, subjectId: subject.id });
      }
      
      setShowTopicForm(false);
      setEditingItem(null);
      
    } catch (error) {
      logError('HandleTopicSubmit', error, { operationId, isUpdate, subjectId: subject.id });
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
        toast.error('Invalid concept data');
        return;
      }

      setSavingConcept(true);
      
      if (isUpdate) {
        await updateConcept(editingItem.id, formData);
        logOperation('HandleConceptSubmit', 'updated', { operationId, conceptId: editingItem.id });
      } else {
        const parentType = parentConceptId ? 'concept' : 'topic';
        const parentId = parentConceptId || selectedTopicId;

        if (!parentId) {
          toast.error('No parent selected for concept');
          return;
        }

        const conceptId = await createConcept(parentId, parentType, formData, conceptLevel);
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
        toast.error('Invalid topic ID');
        return;
      }

      setDeletingItem(true);
      await deleteTopic(topicId, subject.id);
      
      const newFilteredLength = filteredTopics.length - 1;
      const newTotalPages = Math.ceil(newFilteredLength / ITEMS_PER_PAGE);
      if (currentPage > newTotalPages && newTotalPages > 0) {
        setCurrentPage(newTotalPages);
      }
      
      logOperation('HandleDeleteTopic', 'success', { operationId, topicId });
    } catch (error) {
      logError('HandleDeleteTopic', error, { operationId, topicId });
    } finally {
      setDeletingItem(false);
    }
  };

  const handleDeleteConcept = async (conceptId) => {
    const operationId = `delete-concept-${Date.now()}`;
    
    try {
      logOperation('HandleDeleteConcept', 'started', { operationId, conceptId });

      if (!conceptId) {
        toast.error('Invalid concept ID');
        return;
      }

      setDeletingItem(true);
      await deleteConcept(conceptId);
      
      logOperation('HandleDeleteConcept', 'success', { operationId, conceptId });
    } catch (error) {
      logError('HandleDeleteConcept', error, { operationId, conceptId });
    } finally {
      setDeletingItem(false);
    }
  };

  const handleUpdateStatus = async (topicId, status) => {
    const operationId = `update-status-${Date.now()}`;
    
    try {
      logOperation('HandleUpdateStatus', 'started', { operationId, topicId, status });

      if (!topicId) {
        toast.error('Invalid topic ID');
        return;
      }

      const validStatuses = ['not-started', 'in-progress', 'completed'];
      if (!validStatuses.includes(status)) {
        toast.error(`Invalid status: ${status}`);
        return;
      }

      setUpdatingStatus(true);
      await updateTopic(topicId, { status });
      
      logOperation('HandleUpdateStatus', 'success', { operationId, topicId, status });
    } catch (error) {
      logError('HandleUpdateStatus', error, { operationId, topicId, status });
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
      <div className="flex items-center justify-center min-h-[55vh] p-4">
        <div className="text-center max-w-md w-full bg-white rounded-xl border border-slate-200 p-6 shadow-xs">
          <div className="w-11 h-11 mx-auto mb-3.5 rounded-lg bg-red-50 border border-red-100 flex items-center justify-center">
            <FiAlertCircle className="text-red-600" size={20} />
          </div>
          <h3 className="text-base font-semibold text-slate-900 mb-1.5">Failed to load topics</h3>
          <p className="text-xs sm:text-sm text-slate-500 mb-5">{topicsError}</p>
          <div className="flex flex-col sm:flex-row gap-2.5 justify-center">
            <button
              onClick={() => window.location.reload()}
              className="h-9 px-4 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors text-xs sm:text-sm font-medium cursor-pointer"
            >
              Retry
            </button>
            <button
              onClick={handleBack}
              className="h-9 px-4 bg-white border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors text-xs sm:text-sm font-medium cursor-pointer"
            >
              Go back
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full space-y-4 sm:space-y-5">
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <div
          className="h-1 w-full"
          style={{ backgroundColor: currentSubject.color || '#0F172A' }}
        />
        <div className="p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3 sm:gap-3.5 flex-1 min-w-0 w-full">
            <button
              onClick={handleBack}
              className="w-8 h-8 mt-0.5 flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-slate-100 border border-slate-200/80 rounded-lg transition-colors disabled:opacity-50 flex-shrink-0 cursor-pointer"
              disabled={isLoading}
              title="Back to subjects"
              aria-label="Back to subjects"
            >
              <FiArrowLeft size={16} />
            </button>

            <div className="flex-shrink-0">
              {hasThumbnail ? (
                <img
                  src={currentSubject.thumbnailUrl}
                  alt={currentSubject.title}
                  className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl object-cover border border-slate-200 shadow-2xs"
                  onError={() => setImageError(true)}
                />
              ) : (
                <div
                  className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl border border-slate-200/80 flex items-center justify-center"
                  style={{
                    backgroundColor: `${currentSubject.color || '#0F172A'}12`,
                  }}
                >
                  <IconComponent
                    style={{ color: currentSubject.color || '#0F172A' }}
                    size={24}
                    strokeWidth={1.8}
                  />
                </div>
              )}
            </div>

            <div className="flex-1 min-w-0">
              <h1 className="text-lg sm:text-xl font-semibold text-slate-900 tracking-tight break-words leading-snug">
                {currentSubject.title}
              </h1>
              {currentSubject.description && (
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5 break-words line-clamp-2">
                  {currentSubject.description}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-1.5 mt-2.5 text-xs">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-slate-50 text-slate-700 rounded-md font-medium border border-slate-200/80 tabular-nums">
                  <FiBook size={12} className="text-slate-400" />
                  <span>{topics.length} Topic{topics.length !== 1 ? 's' : ''}</span>
                </span>

                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-slate-50 text-slate-700 rounded-md font-medium border border-slate-200/80 tabular-nums">
                  <FiLayers size={12} className="text-slate-400" />
                  <span>{currentSubject.statistics?.totalConcepts || 0} Concept{currentSubject.statistics?.totalConcepts !== 1 ? 's' : ''}</span>
                </span>

                {completedTopicsCount > 0 && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 text-emerald-700 rounded-md font-medium border border-emerald-200/80 tabular-nums">
                    <FiCheckCircle size={12} className="text-emerald-600" />
                    <span>{completedTopicsCount} Done</span>
                  </span>
                )}

                {currentUser && (
                  <button
                    onClick={handleFixConcepts}
                    disabled={isFixing || !currentUser}
                    className="inline-flex items-center gap-1 px-2.5 py-1 bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-900 border border-slate-200 rounded-md transition-colors font-medium disabled:opacity-50 cursor-pointer"
                    title="Repair missing topic references on concepts"
                    aria-label="Sync concept references"
                  >
                    <FiTool size={11} className="flex-shrink-0 text-slate-400" />
                    <span>{isFixing ? 'Syncing...' : 'Sync'}</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          <button
            onClick={() => {
              setEditingItem(null);
              setShowTopicForm(true);
            }}
            className="w-full sm:w-auto flex items-center justify-center gap-1.5 h-9 sm:h-10 px-4 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors shadow-2xs font-medium text-xs sm:text-sm disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0 cursor-pointer"
            disabled={isLoading}
            title="Create new topic"
            aria-label="Create new topic"
          >
            <FiPlus size={16} strokeWidth={2.2} />
            <span>New Topic</span>
          </button>
        </div>
      </div>

      {topics.length > 0 && <div className="flex justify-end"><SortSelect align="right" disabled={isLoading} /></div>}
      {topics.length > 0 && (
        <TopicSearch
          searchTerm={searchTerm}
          onSearchChange={(value) => { setSearchTerm(value); setCurrentPage(1); }}
          resultCount={filteredTopics.length}
          totalCount={topics.length}
        />
      )}

      {topicsLoading ? (
        <div className="flex justify-center py-14">
          <div className="text-center">
            <div className="animate-spin rounded-full h-7 w-7 border-2 border-slate-200 border-t-slate-900 mx-auto mb-2.5" />
            <p className="text-xs sm:text-sm text-slate-500 font-medium">Loading topics...</p>
          </div>
        </div>
      ) : filteredTopics.length === 0 ? (
        <div className="text-center py-14 sm:py-16 bg-white rounded-xl border border-slate-200/80 shadow-2xs">
          <div className="w-12 h-12 mx-auto mb-3.5 rounded-xl bg-slate-100 border border-slate-200/70 flex items-center justify-center">
            <FiBook className="text-slate-500" size={20} />
          </div>
          <h3 className="text-base sm:text-lg font-semibold text-slate-900 mb-1 px-4">
            {topics.length === 0 ? 'No topics created yet' : 'No matching topics'}
          </h3>
          <p className="text-xs sm:text-sm text-slate-500 mb-5 max-w-sm mx-auto px-4">
            {topics.length === 0
              ? 'Create your first topic to organize structured concepts, notes, code, and files.'
              : `No topics match "${searchTerm}". Try adjusting your search query.`}
          </p>
          {topics.length === 0 && (
            <button
              onClick={() => {
                setEditingItem(null);
                setShowTopicForm(true);
              }}
              className="h-9 px-4 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors text-xs sm:text-sm font-medium shadow-2xs disabled:opacity-50 cursor-pointer"
              disabled={isLoading}
            >
              Create First Topic
            </button>
          )}
        </div>
      ) : (
        <>
          <motion.div layout className="space-y-3">
            <AnimatePresence mode="popLayout">
              {paginatedTopics.map((topic) => (
                <motion.div
                  key={topic.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.18 }}
                  layout
                >
                  <TopicCard
                    subject={currentSubject}
                    topic={topic}
                    navigationTarget={navigationTarget?.topicId === topic.id ? navigationTarget : null}
                    onEdit={handleEditItem}
                    onDelete={handleDeleteTopic}
                    onUpdateStatus={handleUpdateStatus}
                    onAddConcept={(topicId) => handleAddConcept(topicId, 2)}
                    onAddNestedConcept={handleAddNestedConcept}
                    onDeleteConcept={handleDeleteConcept}
                    onEditConcept={handleEditItem}
                    onViewConcept={(concept) => { recordRecent(currentSubject, topic, concept); handleViewConcept(concept); }}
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
        <div className="fixed inset-0 bg-slate-900/35 backdrop-blur-xs flex items-center justify-center z-40 p-4">
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xl max-w-xs w-full text-center">
            <div className="animate-spin rounded-full h-7 w-7 border-2 border-slate-200 border-t-slate-900 mx-auto mb-3" />
            <p className="text-xs sm:text-sm text-slate-900 font-medium">
              {deletingItem ? 'Deleting item...' : 'Updating status...'}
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