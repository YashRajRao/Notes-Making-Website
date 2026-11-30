
// import { useState, useMemo, useCallback } from 'react';
// import { FiPlus, FiGrid, FiList, FiAlertCircle, FiSearch, FiX, FiFilter } from 'react-icons/fi';
// import SubjectCard from './SubjectCard';
// import SubjectForm from './SubjectForm';
// import Pagination from '../../hooks/Pagination';
// import { useNestedNotes } from '../../hooks/useNestedNotes';
// import { motion, AnimatePresence } from 'framer-motion';
// import toast from 'react-hot-toast';

// // Production logging
// const logOperation = (operation, status, details = {}) => {
//   const log = {
//     operation,
//     status,
//     timestamp: new Date().toISOString(),
//     ...details
//   };
//   console.log(`[SubjectsView] ${operation}:`, log);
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
//   console.error(`[SubjectsView] ERROR in ${operation}:`, errorLog);
//   return errorLog;
// };

// const SubjectsView = ({ onSelectSubject }) => {
//   const {
//     subjects,
//     loading,
//     error: hookError,
//     createSubject,
//     updateSubject,
//     deleteSubject,
//     toggleFavorite,
//     toggleArchive,
//     uploadImage, // Add this to your hook
//   } = useNestedNotes();

//   const [showForm, setShowForm] = useState(false);
//   const [editingSubject, setEditingSubject] = useState(null);
//   const [filter, setFilter] = useState('all');
//   const [viewMode, setViewMode] = useState('grid');
//   const [searchTerm, setSearchTerm] = useState('');
//   const [isSubmitting, setIsSubmitting] = useState(false);
//   const [isDeleting, setIsDeleting] = useState(false);

//   // Pagination state
//   const [currentPage, setCurrentPage] = useState(1);
//   const ITEMS_PER_PAGE = 6;

//   // Safe subjects filtering with memoization
//   const filteredSubjects = useMemo(() => {
//     try {
//       logOperation('FilterSubjects', 'started', { 
//         filter, 
//         searchTerm, 
//         totalSubjects: subjects?.length || 0 
//       });

//       if (!subjects || !Array.isArray(subjects)) {
//         logOperation('FilterSubjects', 'no_data', { subjects });
//         return [];
//       }

//       const filtered = subjects.filter((subject) => {
//         if (!subject || typeof subject !== 'object') {
//           console.warn('[SubjectsView] Invalid subject object:', subject);
//           return false;
//         }

//         const title = subject.title || '';
//         const description = subject.description || '';
//         const isFavorite = subject.isFavorite || false;
//         const isArchived = subject.isArchived || false;

//         const matchesSearch = searchTerm.trim() === '' || 
//           title.toLowerCase().includes(searchTerm.toLowerCase().trim()) ||
//           description.toLowerCase().includes(searchTerm.toLowerCase().trim());

//         if (filter === 'favorites') {
//           return matchesSearch && isFavorite && !isArchived;
//         }
//         if (filter === 'archived') {
//           return matchesSearch && isArchived;
//         }
//         return matchesSearch && !isArchived;
//       });

//       logOperation('FilterSubjects', 'success', { 
//         filteredCount: filtered.length,
//         filter,
//         searchTerm: searchTerm.trim() 
//       });

//       return filtered;

//     } catch (error) {
//       logError('FilterSubjects', error, { filter, searchTerm });
//       toast.error('Error filtering subjects');
//       return [];
//     }
//   }, [subjects, searchTerm, filter]);

//   // Paginated subjects
//   const paginatedSubjects = useMemo(() => {
//     const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
//     const endIndex = startIndex + ITEMS_PER_PAGE;
//     return filteredSubjects.slice(startIndex, endIndex);
//   }, [filteredSubjects, currentPage]);

//   const totalPages = Math.ceil(filteredSubjects.length / ITEMS_PER_PAGE);

//   // Reset to page 1 when filter/search changes
//   useMemo(() => {
//     setCurrentPage(1);
//   }, [searchTerm, filter]);

//   // Pagination handler
//   const handlePageChange = (page) => {
//     if (page < 1 || page > totalPages) return;
//     setCurrentPage(page);
//     window.scrollTo({ top: 0, behavior: 'smooth' });
//   };

//   // Handle image upload
//   const handleImageUpload = useCallback(async (file) => {
//     try {
//       logOperation('ImageUpload', 'started', { fileName: file.name, fileSize: file.size });
      
//       if (uploadImage) {
//         const downloadUrl = await uploadImage(file, 'subjects');
//         logOperation('ImageUpload', 'success', { downloadUrl });
//         return downloadUrl;
//       } else {
//         // Fallback: Convert to base64
//         return new Promise((resolve, reject) => {
//           const reader = new FileReader();
//           reader.onload = () => resolve(reader.result);
//           reader.onerror = reject;
//           reader.readAsDataURL(file);
//         });
//       }
//     } catch (error) {
//       logError('ImageUpload', error);
//       throw error;
//     }
//   }, [uploadImage]);

//   // Handle form submission
//   const handleSubmit = useCallback(async (formData) => {
//     const operationId = `submit-subject-${Date.now()}`;
    
//     try {
//       logOperation('HandleSubmit', 'started', { 
//         operationId,
//         isEditing: !!editingSubject,
//         subjectId: editingSubject?.id 
//       });

//       if (!formData || !formData.title || formData.title.trim().length === 0) {
//         throw new Error('Subject title is required');
//       }

//       setIsSubmitting(true);

//       if (editingSubject) {
//         await updateSubject(editingSubject.id, formData);
//         toast.success('Subject updated successfully');
//         logOperation('HandleSubmit', 'updated', { operationId, subjectId: editingSubject.id });
//       } else {
//         const subjectId = await createSubject(formData);
//         toast.success('Subject created successfully');
//         logOperation('HandleSubmit', 'created', { operationId, subjectId });
//       }

//       setShowForm(false);
//       setEditingSubject(null);

//     } catch (error) {
//       logError('HandleSubmit', error, { operationId, isEditing: !!editingSubject });
//       toast.error(error.message || 'Failed to save subject');
//     } finally {
//       setIsSubmitting(false);
//     }
//   }, [editingSubject, updateSubject, createSubject]);

//   const handleEdit = useCallback((subject) => {
//     try {
//       logOperation('HandleEdit', 'triggered', { subjectId: subject?.id });
//       if (!subject || !subject.id) {
//         throw new Error('Invalid subject to edit');
//       }
//       setEditingSubject(subject);
//       setShowForm(true);
//     } catch (error) {
//       logError('HandleEdit', error, { subject });
//       toast.error('Failed to edit subject');
//     }
//   }, []);

//   const handleDelete = useCallback(async (subjectId) => {
//     const operationId = `delete-subject-${Date.now()}`;
    
//     try {
//       logOperation('HandleDelete', 'started', { operationId, subjectId });
//       if (!subjectId) {
//         throw new Error('Invalid subject ID');
//       }

//       setIsDeleting(true);
//       await deleteSubject(subjectId);
//       toast.success('Subject deleted successfully');
      
//       // Adjust page after deletion
//       const newFilteredLength = filteredSubjects.length - 1;
//       const newTotalPages = Math.ceil(newFilteredLength / ITEMS_PER_PAGE);
//       if (currentPage > newTotalPages && newTotalPages > 0) {
//         setCurrentPage(newTotalPages);
//       }
      
//       logOperation('HandleDelete', 'success', { operationId, subjectId });

//     } catch (error) {
//       logError('HandleDelete', error, { operationId, subjectId });
//       toast.error('Failed to delete subject');
//     } finally {
//       setIsDeleting(false);
//     }
//   }, [deleteSubject, filteredSubjects.length, currentPage]);

//   const handleToggleFavorite = useCallback(async (subjectId) => {
//     try {
//       logOperation('ToggleFavorite', 'triggered', { subjectId });
//       if (!subjectId) {
//         throw new Error('Invalid subject ID');
//       }
//       await toggleFavorite(subjectId);
//       toast.success('Favorite status updated');
//     } catch (error) {
//       logError('ToggleFavorite', error, { subjectId });
//       toast.error('Failed to update favorite status');
//     }
//   }, [toggleFavorite]);

//   const handleToggleArchive = useCallback(async (subjectId) => {
//     try {
//       logOperation('ToggleArchive', 'triggered', { subjectId });
//       if (!subjectId) {
//         throw new Error('Invalid subject ID');
//       }
//       await toggleArchive(subjectId);
//       toast.success('Archive status updated');
//     } catch (error) {
//       logError('ToggleArchive', error, { subjectId });
//       toast.error('Failed to update archive status');
//     }
//   }, [toggleArchive]);

//   const handleSelectSubject = useCallback((subject) => {
//     try {
//       logOperation('SelectSubject', 'triggered', { subjectId: subject?.id });
//       if (!subject || !subject.id) {
//         throw new Error('Invalid subject to select');
//       }
//       if (typeof onSelectSubject === 'function') {
//         onSelectSubject(subject);
//       } else {
//         console.warn('[SubjectsView] onSelectSubject is not a function');
//       }
//     } catch (error) {
//       logError('SelectSubject', error, { subject });
//       toast.error('Failed to open subject');
//     }
//   }, [onSelectSubject]);

//   const handleCloseForm = useCallback(() => {
//     logOperation('CloseForm', 'triggered');
//     setShowForm(false);
//     setEditingSubject(null);
//   }, []);

//   // Loading State
//   if (loading) {
//     return (
//       <div className="flex items-center justify-center min-h-[60vh]">
//         <motion.div
//           initial={{ opacity: 0, scale: 0.9 }}
//           animate={{ opacity: 1, scale: 1 }}
//           className="text-center"
//         >
//           <div className="relative mx-auto mb-6 w-16 h-16 sm:w-20 sm:h-20">
//             <div className="absolute inset-0 border-4 border-gray-200 rounded-full"></div>
//             <div className="absolute inset-0 border-4 border-gray-900 rounded-full border-t-transparent animate-spin"></div>
//           </div>
//           <p className="text-gray-900 text-base sm:text-lg font-semibold mb-2">Loading subjects...</p>
//           <p className="text-gray-500 text-sm">Please wait</p>
//         </motion.div>
//       </div>
//     );
//   }

//   // Error State
//   if (hookError) {
//     return (
//       <motion.div
//         initial={{ opacity: 0, y: 20 }}
//         animate={{ opacity: 1, y: 0 }}
//         className="flex items-center justify-center min-h-[60vh]"
//       >
//         <div className="text-center max-w-md bg-white rounded-2xl shadow-xl p-8 sm:p-10 border border-gray-200">
//           <FiAlertCircle className="mx-auto text-red-600 mb-4" size={64} />
//           <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mb-3">Failed to Load Subjects</h3>
//           <p className="text-gray-600 mb-6 text-sm sm:text-base">{hookError}</p>
//           <button
//             onClick={() => window.location.reload()}
//             className="px-6 py-3 bg-gradient-to-r from-gray-900 to-black text-white rounded-xl hover:from-black hover:to-gray-900 transition-all duration-300 font-semibold shadow-lg hover:shadow-xl transform hover:scale-105"
//           >
//             Retry
//           </button>
//         </div>
//       </motion.div>
//     );
//   }

//   return (
//     <div className="space-y-4 sm:space-y-6 lg:space-y-8">
//       {/* Header */}
//       <motion.div
//         initial={{ opacity: 0, y: -20 }}
//         animate={{ opacity: 1, y: 0 }}
//         className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 sm:gap-6"
//       >
//         <div>
//           <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 mb-1 sm:mb-2">
//             My Subjects
//           </h1>
//           <p className="text-sm sm:text-base text-gray-600 font-medium">
//             {subjects?.length || 0} total • {filteredSubjects.length} showing
//           </p>
//         </div>
//         <motion.button
//           whileHover={{ scale: isSubmitting || isDeleting ? 1 : 1.05 }}
//           whileTap={{ scale: isSubmitting || isDeleting ? 1 : 0.95 }}
//           onClick={() => setShowForm(true)}
//           disabled={isSubmitting || isDeleting}
//           className="flex items-center gap-2 px-5 sm:px-6 lg:px-8 py-3 sm:py-3.5 bg-gradient-to-r from-gray-900 via-gray-800 to-black text-white rounded-xl sm:rounded-2xl hover:from-black hover:via-gray-900 hover:to-gray-800 transition-all duration-300 shadow-lg hover:shadow-2xl font-bold text-sm sm:text-base disabled:opacity-50 disabled:cursor-not-allowed w-full sm:w-auto justify-center"
//         >
//           <FiPlus size={20} strokeWidth={2.5} />
//           <span>New Subject</span>
//         </motion.button>
//       </motion.div>

//       {/* Search & Filters */}
//       <motion.div
//         initial={{ opacity: 0, y: 20 }}
//         animate={{ opacity: 1, y: 0 }}
//         transition={{ delay: 0.1 }}
//         className="flex flex-col lg:flex-row gap-3 sm:gap-4"
//       >
//         {/* Search Bar */}
//         <div className="flex-1 relative group">
//           <FiSearch className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-gray-700 transition-colors" size={20} />
//           <input
//             type="text"
//             value={searchTerm}
//             onChange={(e) => setSearchTerm(e.target.value)}
//             placeholder="Search subjects..."
//             className="w-full pl-10 sm:pl-12 pr-10 sm:pr-12 py-3 sm:py-3.5 lg:py-4 border-2 border-gray-200 rounded-xl sm:rounded-2xl focus:ring-2 focus:ring-gray-900 focus:border-gray-900 transition-all duration-300 text-sm sm:text-base text-gray-900 placeholder-gray-400 bg-gray-50 hover:bg-white font-medium"
//             disabled={isSubmitting || isDeleting}
//           />
//           {searchTerm && (
//             <button
//               onClick={() => setSearchTerm('')}
//               className="absolute right-3 sm:right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 p-1 rounded-lg hover:bg-gray-100 transition-all"
//               title="Clear search"
//             >
//               <FiX size={18} strokeWidth={2.5} />
//             </button>
//           )}
//         </div>
        
//         {/* Filters */}
//         <div className="flex gap-2 sm:gap-3">
//           <div className="relative flex-1 sm:flex-initial">
//             <FiFilter className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none" size={18} />
//             <select
//               value={filter}
//               onChange={(e) => setFilter(e.target.value)}
//               disabled={isSubmitting || isDeleting}
//               className="w-full sm:w-auto appearance-none pl-10 sm:pl-11 pr-8 sm:pr-10 py-3 sm:py-3.5 lg:py-4 border-2 border-gray-200 rounded-xl sm:rounded-2xl focus:ring-2 focus:ring-gray-900 focus:border-gray-900 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base font-semibold text-gray-900 bg-gray-50 hover:bg-white cursor-pointer"
//             >
//               <option value="all">📚 All Subjects</option>
//               <option value="favorites">⭐ Favorites</option>
//               <option value="archived">📦 Archived</option>
//             </select>
//           </div>

//           {/* View Toggle */}
//           <div className="flex border-2 border-gray-200 rounded-xl sm:rounded-2xl overflow-hidden bg-gray-50">
//             <button
//               onClick={() => setViewMode('grid')}
//               disabled={isSubmitting || isDeleting}
//               className={`px-3 sm:px-4 py-3 sm:py-3.5 transition-all duration-300 disabled:opacity-50 ${
//                 viewMode === 'grid' 
//                   ? 'bg-gradient-to-r from-gray-900 to-black text-white shadow-lg' 
//                   : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
//               }`}
//               title="Grid view"
//             >
//               <FiGrid size={20} strokeWidth={2} />
//             </button>
//             <button
//               onClick={() => setViewMode('list')}
//               disabled={isSubmitting || isDeleting}
//               className={`px-3 sm:px-4 py-3 sm:py-3.5 transition-all duration-300 disabled:opacity-50 ${
//                 viewMode === 'list' 
//                   ? 'bg-gradient-to-r from-gray-900 to-black text-white shadow-lg' 
//                   : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
//               }`}
//               title="List view"
//             >
//               <FiList size={20} strokeWidth={2} />
//             </button>
//           </div>
//         </div>
//       </motion.div>

//       {/* Active Filters */}
//       <AnimatePresence>
//         {(filter !== 'all' || searchTerm.trim()) && (
//           <motion.div
//             initial={{ opacity: 0, height: 0 }}
//             animate={{ opacity: 1, height: 'auto' }}
//             exit={{ opacity: 0, height: 0 }}
//             className="flex flex-wrap items-center gap-2 text-xs sm:text-sm"
//           >
//             <span className="text-gray-600 font-semibold">Active filters:</span>
//             {filter !== 'all' && (
//               <span className="px-3 py-1.5 bg-gray-900 text-white rounded-lg font-semibold shadow-md">
//                 {filter === 'favorites' ? '⭐ Favorites' : '📦 Archived'}
//               </span>
//             )}
//             {searchTerm.trim() && (
//               <span className="px-3 py-1.5 bg-gray-700 text-white rounded-lg font-semibold shadow-md">
//                 🔍 "{searchTerm.trim()}"
//               </span>
//             )}
//             <button
//               onClick={() => {
//                 setFilter('all');
//                 setSearchTerm('');
//               }}
//               className="ml-2 text-gray-900 hover:text-black font-bold underline underline-offset-2 transition-colors"
//             >
//               Clear all
//             </button>
//           </motion.div>
//         )}
//       </AnimatePresence>

//       {/* Subjects Grid/List */}
//       {filteredSubjects.length === 0 ? (
//         <motion.div
//           initial={{ opacity: 0, y: 20 }}
//           animate={{ opacity: 1, y: 0 }}
//           className="text-center py-12 sm:py-16 lg:py-20 bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl sm:rounded-3xl shadow-lg border border-gray-200"
//         >
//           <motion.div
//             initial={{ scale: 0 }}
//             animate={{ scale: 1 }}
//             transition={{ type: 'spring', stiffness: 200, delay: 0.2 }}
//             className="text-5xl sm:text-6xl lg:text-7xl mb-4 sm:mb-6"
//           >
//             {!subjects || subjects.length === 0 ? '📚' : '🔍'}
//           </motion.div>
//           <h3 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 mb-2 sm:mb-3">
//             {!subjects || subjects.length === 0 ? 'No subjects yet' : 'No subjects found'}
//           </h3>
//           <p className="text-gray-600 text-sm sm:text-base lg:text-lg mb-6 sm:mb-8 px-4">
//             {!subjects || subjects.length === 0
//               ? 'Create your first subject to get started!'
//               : 'Try adjusting your search or filters.'}
//           </p>
//           {(!subjects || subjects.length === 0) && (
//             <motion.button
//               whileHover={{ scale: 1.05 }}
//               whileTap={{ scale: 0.95 }}
//               onClick={() => setShowForm(true)}
//               disabled={isSubmitting || isDeleting}
//               className="px-6 sm:px-8 py-3 sm:py-4 bg-gradient-to-r from-gray-900 to-black text-white rounded-xl sm:rounded-2xl hover:from-black hover:to-gray-900 transition-all duration-300 font-bold shadow-lg hover:shadow-xl disabled:opacity-50 text-sm sm:text-base"
//             >
//               Create Your First Subject
//             </motion.button>
//           )}
//         </motion.div>
//       ) : (
//         <>
//           {/* Paginated Subjects List */}
//           <motion.div
//             layout
//             className={
//               viewMode === 'grid'
//                 ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 lg:gap-6'
//                 : 'space-y-4 sm:space-y-5'
//             }
//           >
//             <AnimatePresence mode="popLayout">
//               {paginatedSubjects.map((subject, index) => (
//                 <motion.div
//                   key={subject.id}
//                   layout
//                   initial={{ opacity: 0, scale: 0.9 }}
//                   animate={{ opacity: 1, scale: 1 }}
//                   exit={{ opacity: 0, scale: 0.9 }}
//                   transition={{ duration: 0.3, delay: index * 0.05 }}
//                 >
//                   <SubjectCard
//                     subject={subject}
//                     onEdit={() => handleEdit(subject)}
//                     onDelete={() => handleDelete(subject.id)}
//                     onToggleFavorite={() => handleToggleFavorite(subject.id)}
//                     onToggleArchive={() => handleToggleArchive(subject.id)}
//                     onClick={() => handleSelectSubject(subject)}
//                     viewMode={viewMode}
//                     disabled={isSubmitting || isDeleting}
//                   />
//                 </motion.div>
//               ))}
//             </AnimatePresence>
//           </motion.div>

//           {/* Pagination Component */}
//           {filteredSubjects.length > ITEMS_PER_PAGE && (
//             <Pagination
//               currentPage={currentPage}
//               totalPages={totalPages}
//               onPageChange={handlePageChange}
//               itemsPerPage={ITEMS_PER_PAGE}
//               totalItems={filteredSubjects.length}
//               disabled={isSubmitting || isDeleting}
//             />
//           )}
//         </>
//       )}

//       {/* Global Loading Overlay */}
//       <AnimatePresence>
//         {isDeleting && (
//           <motion.div
//             initial={{ opacity: 0 }}
//             animate={{ opacity: 1 }}
//             exit={{ opacity: 0 }}
//             className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
//           >
//             <motion.div
//               initial={{ scale: 0.9, y: 20 }}
//               animate={{ scale: 1, y: 0 }}
//               exit={{ scale: 0.9, y: 20 }}
//               className="bg-white rounded-2xl p-6 sm:p-8 shadow-2xl max-w-sm w-full"
//             >
//               <div className="relative mx-auto mb-4 w-12 h-12 sm:w-16 sm:h-16">
//                 <div className="absolute inset-0 border-4 border-gray-200 rounded-full"></div>
//                 <div className="absolute inset-0 border-4 border-gray-900 rounded-full border-t-transparent animate-spin"></div>
//               </div>
//               <p className="text-gray-900 font-bold text-center text-base sm:text-lg">Deleting subject...</p>
//               <p className="text-gray-600 text-center text-sm mt-2">Please wait</p>
//             </motion.div>
//           </motion.div>
//         )}
//       </AnimatePresence>

//       {/* Form Modal */}
//       <AnimatePresence>
//         {showForm && (
//           <SubjectForm
//             subject={editingSubject}
//             onSubmit={handleSubmit}
//             onClose={handleCloseForm}
//             isLoading={isSubmitting}
//             onUploadImage={handleImageUpload}
//           />
//         )}
//       </AnimatePresence>
//     </div>
//   );
// };

// export default SubjectsView; 
import { useState, useMemo, useCallback, useRef, useEffect } from 'react';
import { FiPlus, FiGrid, FiList, FiAlertCircle, FiSearch, FiX, FiFilter, FiChevronDown, FiCheck } from 'react-icons/fi';
import SubjectCard from './SubjectCard';
import SubjectForm from './SubjectForm';
import Pagination from '../../hooks/Pagination';
import { useNestedNotes } from '../../hooks/useNestedNotes';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';

// Production logging
const logOperation = (operation, status, details = {}) => {
  const log = {
    operation,
    status,
    timestamp: new Date().toISOString(),
    ...details
  };
  console.log(`[SubjectsView] ${operation}:`, log);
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
  console.error(`[SubjectsView] ERROR in ${operation}:`, errorLog);
  return errorLog;
};

// ==================== PREMIUM FILTER DROPDOWN COMPONENT ====================
const PremiumFilterDropdown = ({ value, onChange, disabled = false }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  const filterOptions = [
    { value: 'all', label: 'All Subjects', icon: '📚', color: 'from-blue-500 to-indigo-600' },
    { value: 'favorites', label: 'Favorites', icon: '⭐', color: 'from-yellow-500 to-orange-600' },
    { value: 'archived', label: 'Archived', icon: '📦', color: 'from-gray-500 to-gray-700' },
  ];

  const selectedOption = filterOptions.find(opt => opt.value === value) || filterOptions[0];

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleEscape);
      return () => {
        document.removeEventListener('mousedown', handleClickOutside);
        document.removeEventListener('keydown', handleEscape);
      };
    }
  }, [isOpen]);

  const handleSelect = (optionValue) => {
    onChange(optionValue);
    setIsOpen(false);
  };

  return (
    <div className="relative flex-1 sm:flex-initial" ref={dropdownRef}>
      {/* Trigger Button */}
      <motion.button
        whileHover={!disabled ? { scale: 1.02 } : {}}
        whileTap={!disabled ? { scale: 0.98 } : {}}
        onClick={() => !disabled && setIsOpen(!isOpen)}
        disabled={disabled}
        className={`
          w-full sm:w-auto min-w-[180px] sm:min-w-[200px]
          flex items-center justify-between gap-3
          pl-4 pr-3 sm:pl-5 sm:pr-4 
          py-3 sm:py-3.5 lg:py-4
          border-2 border-gray-200 
          rounded-xl sm:rounded-2xl
          transition-all duration-300
          font-semibold text-sm sm:text-base
          ${isOpen 
            ? 'bg-white border-gray-900 ring-2 ring-gray-900 ring-opacity-20 shadow-lg' 
            : 'bg-gray-50 hover:bg-white hover:border-gray-300 shadow-sm'
          }
          ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
          group
        `}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
      >
        <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0">
          <motion.div
            initial={false}
            animate={{ rotate: isOpen ? 180 : 0 }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
          >
            <FiFilter 
              className={`flex-shrink-0 transition-colors duration-300 ${
                isOpen ? 'text-gray-900' : 'text-gray-500 group-hover:text-gray-700'
              }`} 
              size={18} 
              strokeWidth={2.5}
            />
          </motion.div>
          
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <span className="text-lg sm:text-xl flex-shrink-0">{selectedOption.icon}</span>
            <span className="text-gray-900 truncate">{selectedOption.label}</span>
          </div>
        </div>

        <motion.div
          initial={false}
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.3, ease: 'easeInOut' }}
        >
          <FiChevronDown 
            className={`flex-shrink-0 transition-colors duration-300 ${
              isOpen ? 'text-gray-900' : 'text-gray-400 group-hover:text-gray-600'
            }`} 
            size={20} 
            strokeWidth={2.5}
          />
        </motion.div>
      </motion.button>

      {/* Dropdown Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="absolute top-full left-0 right-0 mt-2 z-50"
          >
            <div className="bg-white border-2 border-gray-200 rounded-xl sm:rounded-2xl shadow-2xl overflow-hidden backdrop-blur-sm">
              <div className="p-1.5 sm:p-2">
                {filterOptions.map((option, index) => {
                  const isSelected = option.value === value;
                  
                  return (
                    <motion.button
                      key={option.value}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      whileHover={{ scale: 1.02, x: 4 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => handleSelect(option.value)}
                      className={`
                        w-full flex items-center justify-between gap-3
                        px-3 sm:px-4 py-2.5 sm:py-3
                        rounded-lg sm:rounded-xl
                        transition-all duration-200
                        font-semibold text-sm sm:text-base
                        group
                        ${isSelected
                          ? 'bg-gradient-to-r ' + option.color + ' text-white shadow-md'
                          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                        }
                      `}
                      role="option"
                      aria-selected={isSelected}
                    >
                      <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0">
                        <span className="text-lg sm:text-xl flex-shrink-0">
                          {option.icon}
                        </span>
                        <span className="truncate">{option.label}</span>
                      </div>

                      <AnimatePresence>
                        {isSelected && (
                          <motion.div
                            initial={{ scale: 0, rotate: -180 }}
                            animate={{ scale: 1, rotate: 0 }}
                            exit={{ scale: 0, rotate: 180 }}
                            transition={{ type: 'spring', stiffness: 200, damping: 15 }}
                          >
                            <FiCheck 
                              className="flex-shrink-0" 
                              size={18} 
                              strokeWidth={3}
                            />
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.button>
                  );
                })}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// ==================== MAIN COMPONENT ====================
const SubjectsView = ({ onSelectSubject }) => {
  const {
    subjects,
    loading,
    error: hookError,
    createSubject,
    updateSubject,
    deleteSubject,
    toggleFavorite,
    toggleArchive,
    uploadImage,
  } = useNestedNotes();

  const [showForm, setShowForm] = useState(false);
  const [editingSubject, setEditingSubject] = useState(null);
  const [filter, setFilter] = useState('all');
  const [viewMode, setViewMode] = useState('grid');
  const [searchTerm, setSearchTerm] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 6;

  // Safe subjects filtering with memoization
  const filteredSubjects = useMemo(() => {
    try {
      logOperation('FilterSubjects', 'started', { 
        filter, 
        searchTerm, 
        totalSubjects: subjects?.length || 0 
      });

      if (!subjects || !Array.isArray(subjects)) {
        logOperation('FilterSubjects', 'no_data', { subjects });
        return [];
      }

      const filtered = subjects.filter((subject) => {
        if (!subject || typeof subject !== 'object') {
          console.warn('[SubjectsView] Invalid subject object:', subject);
          return false;
        }

        const title = subject.title || '';
        const description = subject.description || '';
        const isFavorite = subject.isFavorite || false;
        const isArchived = subject.isArchived || false;

        const matchesSearch = searchTerm.trim() === '' || 
          title.toLowerCase().includes(searchTerm.toLowerCase().trim()) ||
          description.toLowerCase().includes(searchTerm.toLowerCase().trim());

        if (filter === 'favorites') {
          return matchesSearch && isFavorite && !isArchived;
        }
        if (filter === 'archived') {
          return matchesSearch && isArchived;
        }
        return matchesSearch && !isArchived;
      });

      logOperation('FilterSubjects', 'success', { 
        filteredCount: filtered.length,
        filter,
        searchTerm: searchTerm.trim() 
      });

      return filtered;

    } catch (error) {
      logError('FilterSubjects', error, { filter, searchTerm });
      toast.error('Error filtering subjects');
      return [];
    }
  }, [subjects, searchTerm, filter]);

  // Paginated subjects
  const paginatedSubjects = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    const endIndex = startIndex + ITEMS_PER_PAGE;
    return filteredSubjects.slice(startIndex, endIndex);
  }, [filteredSubjects, currentPage]);

  const totalPages = Math.ceil(filteredSubjects.length / ITEMS_PER_PAGE);

  // Reset to page 1 when filter/search changes
  useMemo(() => {
    setCurrentPage(1);
  }, [searchTerm, filter]);

  // Pagination handler
  const handlePageChange = (page) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Handle image upload
  const handleImageUpload = useCallback(async (file) => {
    try {
      logOperation('ImageUpload', 'started', { fileName: file.name, fileSize: file.size });
      
      if (uploadImage) {
        const downloadUrl = await uploadImage(file, 'subjects');
        logOperation('ImageUpload', 'success', { downloadUrl });
        return downloadUrl;
      } else {
        // Fallback: Convert to base64
        return new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result);
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });
      }
    } catch (error) {
      logError('ImageUpload', error);
      throw error;
    }
  }, [uploadImage]);

  // Handle form submission
  const handleSubmit = useCallback(async (formData) => {
    const operationId = `submit-subject-${Date.now()}`;
    
    try {
      logOperation('HandleSubmit', 'started', { 
        operationId,
        isEditing: !!editingSubject,
        subjectId: editingSubject?.id 
      });

      if (!formData || !formData.title || formData.title.trim().length === 0) {
        throw new Error('Subject title is required');
      }

      setIsSubmitting(true);

      if (editingSubject) {
        await updateSubject(editingSubject.id, formData);
        toast.success('Subject updated successfully');
        logOperation('HandleSubmit', 'updated', { operationId, subjectId: editingSubject.id });
      } else {
        const subjectId = await createSubject(formData);
        toast.success('Subject created successfully');
        logOperation('HandleSubmit', 'created', { operationId, subjectId });
      }

      setShowForm(false);
      setEditingSubject(null);

    } catch (error) {
      logError('HandleSubmit', error, { operationId, isEditing: !!editingSubject });
      toast.error(error.message || 'Failed to save subject');
    } finally {
      setIsSubmitting(false);
    }
  }, [editingSubject, updateSubject, createSubject]);

  const handleEdit = useCallback((subject) => {
    try {
      logOperation('HandleEdit', 'triggered', { subjectId: subject?.id });
      if (!subject || !subject.id) {
        throw new Error('Invalid subject to edit');
      }
      setEditingSubject(subject);
      setShowForm(true);
    } catch (error) {
      logError('HandleEdit', error, { subject });
      toast.error('Failed to edit subject');
    }
  }, []);

  const handleDelete = useCallback(async (subjectId) => {
    const operationId = `delete-subject-${Date.now()}`;
    
    try {
      logOperation('HandleDelete', 'started', { operationId, subjectId });
      if (!subjectId) {
        throw new Error('Invalid subject ID');
      }

      setIsDeleting(true);
      await deleteSubject(subjectId);
      toast.success('Subject deleted successfully');
      
      // Adjust page after deletion
      const newFilteredLength = filteredSubjects.length - 1;
      const newTotalPages = Math.ceil(newFilteredLength / ITEMS_PER_PAGE);
      if (currentPage > newTotalPages && newTotalPages > 0) {
        setCurrentPage(newTotalPages);
      }
      
      logOperation('HandleDelete', 'success', { operationId, subjectId });

    } catch (error) {
      logError('HandleDelete', error, { operationId, subjectId });
      toast.error('Failed to delete subject');
    } finally {
      setIsDeleting(false);
    }
  }, [deleteSubject, filteredSubjects.length, currentPage]);

  const handleToggleFavorite = useCallback(async (subjectId) => {
    try {
      logOperation('ToggleFavorite', 'triggered', { subjectId });
      if (!subjectId) {
        throw new Error('Invalid subject ID');
      }
      await toggleFavorite(subjectId);
      toast.success('Favorite status updated');
    } catch (error) {
      logError('ToggleFavorite', error, { subjectId });
      toast.error('Failed to update favorite status');
    }
  }, [toggleFavorite]);

  const handleToggleArchive = useCallback(async (subjectId) => {
    try {
      logOperation('ToggleArchive', 'triggered', { subjectId });
      if (!subjectId) {
        throw new Error('Invalid subject ID');
      }
      await toggleArchive(subjectId);
      toast.success('Archive status updated');
    } catch (error) {
      logError('ToggleArchive', error, { subjectId });
      toast.error('Failed to update archive status');
    }
  }, [toggleArchive]);

  const handleSelectSubject = useCallback((subject) => {
    try {
      logOperation('SelectSubject', 'triggered', { subjectId: subject?.id });
      if (!subject || !subject.id) {
        throw new Error('Invalid subject to select');
      }
      if (typeof onSelectSubject === 'function') {
        onSelectSubject(subject);
      } else {
        console.warn('[SubjectsView] onSelectSubject is not a function');
      }
    } catch (error) {
      logError('SelectSubject', error, { subject });
      toast.error('Failed to open subject');
    }
  }, [onSelectSubject]);

  const handleCloseForm = useCallback(() => {
    logOperation('CloseForm', 'triggered');
    setShowForm(false);
    setEditingSubject(null);
  }, []);

  // Loading State
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <div className="relative mx-auto mb-6 w-16 h-16 sm:w-20 sm:h-20">
            <div className="absolute inset-0 border-4 border-gray-200 rounded-full"></div>
            <div className="absolute inset-0 border-4 border-gray-900 rounded-full border-t-transparent animate-spin"></div>
          </div>
          <p className="text-gray-900 text-base sm:text-lg font-semibold mb-2">Loading subjects...</p>
          <p className="text-gray-500 text-sm">Please wait</p>
        </motion.div>
      </div>
    );
  }

  // Error State
  if (hookError) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-center min-h-[60vh]"
      >
        <div className="text-center max-w-md bg-white rounded-2xl shadow-xl p-8 sm:p-10 border border-gray-200">
          <FiAlertCircle className="mx-auto text-red-600 mb-4" size={64} />
          <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mb-3">Failed to Load Subjects</h3>
          <p className="text-gray-600 mb-6 text-sm sm:text-base">{hookError}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-6 py-3 bg-gradient-to-r from-gray-900 to-black text-white rounded-xl hover:from-black hover:to-gray-900 transition-all duration-300 font-semibold shadow-lg hover:shadow-xl transform hover:scale-105"
          >
            Retry
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6 lg:space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 sm:gap-6"
      >
        <div>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 mb-1 sm:mb-2">
            My Subjects
          </h1>
          <p className="text-sm sm:text-base text-gray-600 font-medium">
            {subjects?.length || 0} total • {filteredSubjects.length} showing
          </p>
        </div>
        <motion.button
          whileHover={{ scale: isSubmitting || isDeleting ? 1 : 1.05 }}
          whileTap={{ scale: isSubmitting || isDeleting ? 1 : 0.95 }}
          onClick={() => setShowForm(true)}
          disabled={isSubmitting || isDeleting}
          className="flex items-center gap-2 px-5 sm:px-6 lg:px-8 py-3 sm:py-3.5 bg-gradient-to-r from-gray-900 via-gray-800 to-black text-white rounded-xl sm:rounded-2xl hover:from-black hover:via-gray-900 hover:to-gray-800 transition-all duration-300 shadow-lg hover:shadow-2xl font-bold text-sm sm:text-base disabled:opacity-50 disabled:cursor-not-allowed w-full sm:w-auto justify-center"
        >
          <FiPlus size={20} strokeWidth={2.5} />
          <span>New Subject</span>
        </motion.button>
      </motion.div>

      {/* Search & Filters */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="flex flex-col lg:flex-row gap-3 sm:gap-4"
      >
        {/* Search Bar */}
        <div className="flex-1 relative group">
          <FiSearch className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-gray-700 transition-colors" size={20} />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search subjects..."
            className="w-full pl-10 sm:pl-12 pr-10 sm:pr-12 py-3 sm:py-3.5 lg:py-4 border-2 border-gray-200 rounded-xl sm:rounded-2xl focus:ring-2 focus:ring-gray-900 focus:border-gray-900 transition-all duration-300 text-sm sm:text-base text-gray-900 placeholder-gray-400 bg-gray-50 hover:bg-white font-medium"
            disabled={isSubmitting || isDeleting}
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="absolute right-3 sm:right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 p-1 rounded-lg hover:bg-gray-100 transition-all"
              title="Clear search"
            >
              <FiX size={18} strokeWidth={2.5} />
            </button>
          )}
        </div>
        
        {/* Filters */}
        <div className="flex gap-2 sm:gap-3">
          {/* Premium Filter Dropdown */}
          <PremiumFilterDropdown
            value={filter}
            onChange={setFilter}
            disabled={isSubmitting || isDeleting}
          />

          {/* View Toggle */}
          <div className="flex border-2 border-gray-200 rounded-xl sm:rounded-2xl overflow-hidden bg-gray-50">
            <motion.button
              whileHover={!isSubmitting && !isDeleting ? { scale: 1.05 } : {}}
              whileTap={!isSubmitting && !isDeleting ? { scale: 0.95 } : {}}
              onClick={() => setViewMode('grid')}
              disabled={isSubmitting || isDeleting}
              className={`px-3 sm:px-4 py-3 sm:py-3.5 transition-all duration-300 disabled:opacity-50 ${
                viewMode === 'grid' 
                  ? 'bg-gradient-to-r from-gray-900 to-black text-white shadow-lg' 
                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
              }`}
              title="Grid view"
            >
              <FiGrid size={20} strokeWidth={2} />
            </motion.button>
            <motion.button
              whileHover={!isSubmitting && !isDeleting ? { scale: 1.05 } : {}}
              whileTap={!isSubmitting && !isDeleting ? { scale: 0.95 } : {}}
              onClick={() => setViewMode('list')}
              disabled={isSubmitting || isDeleting}
              className={`px-3 sm:px-4 py-3 sm:py-3.5 transition-all duration-300 disabled:opacity-50 ${
                viewMode === 'list' 
                  ? 'bg-gradient-to-r from-gray-900 to-black text-white shadow-lg' 
                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
              }`}
              title="List view"
            >
              <FiList size={20} strokeWidth={2} />
            </motion.button>
          </div>
        </div>
      </motion.div>

      {/* Active Filters */}
      <AnimatePresence>
        {(filter !== 'all' || searchTerm.trim()) && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="flex flex-wrap items-center gap-2 text-xs sm:text-sm"
          >
            <span className="text-gray-600 font-semibold">Active filters:</span>
            {filter !== 'all' && (
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0 }}
                className="px-3 py-1.5 bg-gray-900 text-white rounded-lg font-semibold shadow-md"
              >
                {filter === 'favorites' ? '⭐ Favorites' : '📦 Archived'}
              </motion.span>
            )}
            {searchTerm.trim() && (
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0 }}
                className="px-3 py-1.5 bg-gray-700 text-white rounded-lg font-semibold shadow-md"
              >
                🔍 "{searchTerm.trim()}"
              </motion.span>
            )}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                setFilter('all');
                setSearchTerm('');
              }}
              className="ml-2 text-gray-900 hover:text-black font-bold underline underline-offset-2 transition-colors"
            >
              Clear all
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Subjects Grid/List */}
      {filteredSubjects.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center py-12 sm:py-16 lg:py-20 bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl sm:rounded-3xl shadow-lg border border-gray-200"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 200, delay: 0.2 }}
            className="text-5xl sm:text-6xl lg:text-7xl mb-4 sm:mb-6"
          >
            {!subjects || subjects.length === 0 ? '📚' : '🔍'}
          </motion.div>
          <h3 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 mb-2 sm:mb-3">
            {!subjects || subjects.length === 0 ? 'No subjects yet' : 'No subjects found'}
          </h3>
          <p className="text-gray-600 text-sm sm:text-base lg:text-lg mb-6 sm:mb-8 px-4">
            {!subjects || subjects.length === 0
              ? 'Create your first subject to get started!'
              : 'Try adjusting your search or filters.'}
          </p>
          {(!subjects || subjects.length === 0) && (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowForm(true)}
              disabled={isSubmitting || isDeleting}
              className="px-6 sm:px-8 py-3 sm:py-4 bg-gradient-to-r from-gray-900 to-black text-white rounded-xl sm:rounded-2xl hover:from-black hover:to-gray-900 transition-all duration-300 font-bold shadow-lg hover:shadow-xl disabled:opacity-50 text-sm sm:text-base"
            >
              Create Your First Subject
            </motion.button>
          )}
        </motion.div>
      ) : (
        <>
          {/* Paginated Subjects List */}
          <motion.div
            layout
            className={
              viewMode === 'grid'
                ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 lg:gap-6'
                : 'space-y-4 sm:space-y-5'
            }
          >
            <AnimatePresence mode="popLayout">
              {paginatedSubjects.map((subject, index) => (
                <motion.div
                  key={subject.id}
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                >
                  <SubjectCard
                    subject={subject}
                    onEdit={() => handleEdit(subject)}
                    onDelete={() => handleDelete(subject.id)}
                    onToggleFavorite={() => handleToggleFavorite(subject.id)}
                    onToggleArchive={() => handleToggleArchive(subject.id)}
                    onClick={() => handleSelectSubject(subject)}
                    viewMode={viewMode}
                    disabled={isSubmitting || isDeleting}
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>

          {/* Pagination Component */}
          {filteredSubjects.length > ITEMS_PER_PAGE && (
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={handlePageChange}
              itemsPerPage={ITEMS_PER_PAGE}
              totalItems={filteredSubjects.length}
              disabled={isSubmitting || isDeleting}
            />
          )}
        </>
      )}

      {/* Global Loading Overlay */}
      <AnimatePresence>
        {isDeleting && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white rounded-2xl p-6 sm:p-8 shadow-2xl max-w-sm w-full"
            >
              <div className="relative mx-auto mb-4 w-12 h-12 sm:w-16 sm:h-16">
                <div className="absolute inset-0 border-4 border-gray-200 rounded-full"></div>
                <div className="absolute inset-0 border-4 border-gray-900 rounded-full border-t-transparent animate-spin"></div>
              </div>
              <p className="text-gray-900 font-bold text-center text-base sm:text-lg">Deleting subject...</p>
              <p className="text-gray-600 text-center text-sm mt-2">Please wait</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Form Modal */}
      <AnimatePresence>
        {showForm && (
          <SubjectForm
            subject={editingSubject}
            onSubmit={handleSubmit}
            onClose={handleCloseForm}
            isLoading={isSubmitting}
            onUploadImage={handleImageUpload}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default SubjectsView;