
// import { useState } from 'react';
// import { 
//   FiEdit2, 
//   FiTrash2, 
//   FiStar, 
//   FiArchive, 
//   FiChevronRight, 
//   FiBook, 
//   FiCheckCircle, 
//   FiClock,
//   FiImage,
//   FiCode,
//   FiCpu,
//   FiDatabase,
//   FiGlobe,
//   FiLayers,
//   FiMusic,
//   FiPenTool,
//   FiTrendingUp,
//   FiZap,
//   FiActivity,
//   FiAperture,
//   FiBox,
//   FiCloud,
//   FiCommand,
//   FiCompass,
//   FiHeart,
//   FiTarget,
//   FiAward,
//   FiCalendar,
//   FiFileText
// } from 'react-icons/fi';
// import { motion, AnimatePresence } from 'framer-motion';

// // Icon mapping - converts string to actual icon component
// const iconMap = {
//   FiBook: FiBook,
//   FiCode: FiCode,
//   FiCpu: FiCpu,
//   FiDatabase: FiDatabase,
//   FiGlobe: FiGlobe,
//   FiLayers: FiLayers,
//   FiMusic: FiMusic,
//   FiPenTool: FiPenTool,
//   FiTrendingUp: FiTrendingUp,
//   FiZap: FiZap,
//   FiActivity: FiActivity,
//   FiAperture: FiAperture,
//   FiBox: FiBox,
//   FiCloud: FiCloud,
//   FiCommand: FiCommand,
//   FiCompass: FiCompass,
//   FiHeart: FiHeart,
//   FiTarget: FiTarget,
//   FiAward: FiAward,
// };

// // Get icon component from string name
// const getIconComponent = (iconName) => {
//   return iconMap[iconName] || FiBook;
// };

// // Format date and time
// const formatDateTime = (timestamp) => {
//   if (!timestamp) return { date: 'N/A', time: '' };
  
//   try {
//     const date = timestamp?.toDate ? timestamp.toDate() : new Date(timestamp);
    
//     const dateOptions = { 
//       year: 'numeric', 
//       month: 'short', 
//       day: 'numeric' 
//     };
    
//     const timeOptions = { 
//       hour: '2-digit', 
//       minute: '2-digit',
//       hour12: true 
//     };
    
//     return {
//       date: date.toLocaleDateString('en-US', dateOptions),
//       time: date.toLocaleTimeString('en-US', timeOptions)
//     };
//   } catch (error) {
//     console.error('Error formatting date:', error);
//     return { date: 'N/A', time: '' };
//   }
// };

// const SubjectCard = ({ 
//   subject, 
//   onEdit, 
//   onDelete, 
//   onToggleFavorite, 
//   onToggleArchive, 
//   onClick, 
//   viewMode = 'grid', 
//   disabled = false 
// }) => {
//   const [showActions, setShowActions] = useState(false);
//   const [imageError, setImageError] = useState(false);

//   // Calculate statistics
//   const totalTopics = subject.statistics?.totalTopics || 0;
//   const completedTopics = subject.statistics?.completedTopics || 0;
//   const totalConcepts = subject.statistics?.totalConcepts || 0;
  
//   const completionPercentage = totalTopics > 0
//     ? Math.round((completedTopics / totalTopics) * 100)
//     : 0;

//   // Get progress bar color based on completion
//   const getProgressColor = () => {
//     if (completionPercentage >= 75) return 'from-emerald-500 to-emerald-600';
//     if (completionPercentage >= 50) return 'from-blue-500 to-blue-600';
//     if (completionPercentage >= 25) return 'from-amber-500 to-amber-600';
//     return 'from-gray-400 to-gray-500';
//   };

//   // Get progress badge color
//   const getProgressBadgeColor = () => {
//     if (completionPercentage >= 75) return 'bg-emerald-100 text-emerald-700 border-emerald-200';
//     if (completionPercentage >= 50) return 'bg-blue-100 text-blue-700 border-blue-200';
//     if (completionPercentage >= 25) return 'bg-amber-100 text-amber-700 border-amber-200';
//     return 'bg-gray-100 text-gray-700 border-gray-200';
//   };

//   // Get icon component
//   const IconComponent = getIconComponent(subject.icon);
  
//   // Format created date and time
//   const { date: createdDate, time: createdTime } = formatDateTime(subject.createdAt);

//   // Check if subject has thumbnail
//   const hasThumbnail = subject.thumbnailUrl && !imageError;

//   return (
//     <motion.div
//       initial={{ opacity: 0, y: 20 }}
//       animate={{ opacity: 1, y: 0 }}
//       exit={{ opacity: 0, y: -20 }}
//       whileHover={{ y: disabled ? 0 : -8, transition: { duration: 0.3 } }}
//       className={`bg-white rounded-xl sm:rounded-2xl shadow-md hover:shadow-2xl transition-all duration-300 overflow-hidden border-l-4 ${
//         disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'
//       } ${viewMode === 'list' ? 'flex flex-col sm:flex-row' : ''}`}
//       style={{ borderLeftColor: subject.color || '#1F2937' }}
//       onMouseEnter={() => !disabled && setShowActions(true)}
//       onMouseLeave={() => setShowActions(false)}
//       onClick={() => !disabled && onClick()}
//     >
//       {/* Thumbnail Section */}
//       {viewMode === 'grid' && (
//         <div className="relative h-32 sm:h-40 lg:h-44 bg-gradient-to-br from-gray-100 to-gray-200 overflow-hidden">
//           {hasThumbnail ? (
//             <img
//               src={subject.thumbnailUrl}
//               alt={subject.title}
//               className="w-full h-full object-cover transition-transform duration-500 hover:scale-110"
//               onError={() => setImageError(true)}
//             />
//           ) : (
//             <div 
//               className="w-full h-full flex items-center justify-center"
//               style={{ 
//                 background: `linear-gradient(135deg, ${subject.color || '#1F2937'}20, ${subject.color || '#1F2937'}40)` 
//               }}
//             >
//               <motion.div
//                 whileHover={{ scale: 1.1, rotate: 5 }}
//                 className="p-4 sm:p-5 rounded-2xl bg-white/80 backdrop-blur-sm shadow-lg"
//               >
//                 <IconComponent 
//                   size={40} 
//                   className="sm:w-12 sm:h-12"
//                   style={{ color: subject.color || '#1F2937' }}
//                   strokeWidth={1.5}
//                 />
//               </motion.div>
//             </div>
//           )}
          
//           {/* Overlay badges */}
//           <div className="absolute top-2 sm:top-3 left-2 sm:left-3 flex gap-2">
//             {subject.isFavorite && (
//               <motion.div
//                 initial={{ scale: 0 }}
//                 animate={{ scale: 1 }}
//                 className="p-1.5 sm:p-2 bg-yellow-400 rounded-lg shadow-md"
//               >
//                 <FiStar className="text-white fill-current" size={14} />
//               </motion.div>
//             )}
//             {subject.isArchived && (
//               <span className="px-2 py-1 bg-gray-800/80 text-white text-xs font-semibold rounded-lg backdrop-blur-sm">
//                 Archived
//               </span>
//             )}
//           </div>

//           {/* Completion Badge */}
//           <div className="absolute top-2 sm:top-3 right-2 sm:right-3">
//             <span className={`px-2 sm:px-3 py-1 sm:py-1.5 text-xs sm:text-sm font-bold rounded-lg border ${getProgressBadgeColor()}`}>
//               {completionPercentage}%
//             </span>
//           </div>
//         </div>
//       )}

//       {/* Content Section */}
//       <div className={`p-4 sm:p-5 lg:p-6 ${viewMode === 'list' ? 'flex-1' : ''}`}>
//         {/* Header */}
//         <div className="flex items-start justify-between mb-3 sm:mb-4 gap-3">
//           <div className="flex items-start gap-3 flex-1 min-w-0">
//             {/* Icon for list view or mobile */}
//             {viewMode === 'list' && (
//               <motion.div
//                 whileHover={{ scale: 1.1, rotate: 5 }}
//                 className="relative flex-shrink-0"
//               >
//                 {hasThumbnail ? (
//                   <img
//                     src={subject.thumbnailUrl}
//                     alt={subject.title}
//                     className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl object-cover shadow-md"
//                     onError={() => setImageError(true)}
//                   />
//                 ) : (
//                   <div 
//                     className="p-2.5 sm:p-3 rounded-xl shadow-md"
//                     style={{ 
//                       background: `linear-gradient(135deg, ${subject.color || '#1F2937'}, ${subject.color || '#1F2937'}dd)` 
//                     }}
//                   >
//                     <IconComponent className="text-white" size={24} strokeWidth={2} />
//                   </div>
//                 )}
//               </motion.div>
//             )}

//             {/* Title and Description */}
//             <div className="flex-1 min-w-0">
//               <div className="flex items-center gap-2 flex-wrap mb-1">
//                 <h3 className="text-base sm:text-lg lg:text-xl font-bold text-gray-900 truncate">
//                   {subject.title}
//                 </h3>
//                 {viewMode === 'grid' && subject.isFavorite && (
//                   <motion.div
//                     initial={{ scale: 0 }}
//                     animate={{ scale: 1 }}
//                     transition={{ type: 'spring', stiffness: 300 }}
//                   >
//                     <FiStar className="text-yellow-500 fill-current flex-shrink-0" size={16} />
//                   </motion.div>
//                 )}
//               </div>
//               {subject.description && (
//                 <p className="text-gray-600 text-xs sm:text-sm mt-1 line-clamp-2 leading-relaxed">
//                   {subject.description}
//                 </p>
//               )}
//             </div>
//           </div>

//           {/* Action Buttons */}
//           <AnimatePresence>
//             {showActions && !disabled && (
//               <motion.div
//                 initial={{ opacity: 0, x: 10 }}
//                 animate={{ opacity: 1, x: 0 }}
//                 exit={{ opacity: 0, x: 10 }}
//                 transition={{ duration: 0.2 }}
//                 className="flex gap-1 flex-shrink-0"
//                 onClick={(e) => e.stopPropagation()}
//               >
//                 <button
//                   onClick={(e) => {
//                     e.stopPropagation();
//                     onToggleFavorite(subject.id, subject.isFavorite);
//                   }}
//                   className={`p-1.5 sm:p-2 rounded-lg transition-all duration-200 ${
//                     subject.isFavorite
//                       ? 'text-yellow-600 bg-yellow-50 hover:bg-yellow-100'
//                       : 'text-gray-400 hover:bg-gray-100 hover:text-gray-700'
//                   }`}
//                   title={subject.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
//                 >
//                   <FiStar className={subject.isFavorite ? 'fill-current' : ''} size={16} />
//                 </button>
//                 <button
//                   onClick={(e) => {
//                     e.stopPropagation();
//                     onEdit(subject);
//                   }}
//                   className="p-1.5 sm:p-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-all duration-200 hover:text-gray-900"
//                   title="Edit"
//                 >
//                   <FiEdit2 size={16} />
//                 </button>
//                 <button
//                   onClick={(e) => {
//                     e.stopPropagation();
//                     onToggleArchive(subject.id, subject.isArchived);
//                   }}
//                   className="p-1.5 sm:p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-all duration-200 hover:text-gray-900"
//                   title={subject.isArchived ? 'Unarchive' : 'Archive'}
//                 >
//                   <FiArchive size={16} />
//                 </button>
//                 <button
//                   onClick={(e) => {





//                     e.stopPropagation();
//                     if (window.confirm('Delete this subject and all its contents?')) {
//                       onDelete(subject.id);
//                     }
//                   }}
//                   className="p-1.5 sm:p-2 text-red-600 hover:bg-red-50 rounded-lg transition-all duration-200 hover:text-red-700"
//                   title="Delete"
//                 >
//                   <FiTrash2 size={16} />
//                 </button>
//               </motion.div>
//             )}
//           </AnimatePresence>
//         </div>

//         {/* Statistics Grid */}
//         <div className="grid grid-cols-3 gap-2 sm:gap-3 mb-4">
//           {/* Topics */}
//           <motion.div
//             whileHover={{ scale: 1.03 }}
//             className="text-center p-2.5 sm:p-3 bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl border border-blue-200 hover:border-blue-300 transition-all duration-200"
//           >
//             <div className="flex items-center justify-center gap-1 mb-1">
//               <FiBook className="text-blue-600" size={14} />
//               <span className="text-lg sm:text-xl lg:text-2xl font-bold text-blue-700">
//                 {totalTopics}
//               </span>
//             </div>
//             <div className="text-[10px] sm:text-xs text-blue-600 font-semibold uppercase tracking-wide">
//               Topics
//             </div>
//           </motion.div>

//           {/* Concepts */}
//           <motion.div
//             whileHover={{ scale: 1.03 }}
//             className="text-center p-2.5 sm:p-3 bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl border border-purple-200 hover:border-purple-300 transition-all duration-200"
//           >
//             <div className="flex items-center justify-center gap-1 mb-1">
//               <FiFileText className="text-purple-600" size={14} />
//               <span className="text-lg sm:text-xl lg:text-2xl font-bold text-purple-700">
//                 {totalConcepts}
//               </span>
//             </div>
//             <div className="text-[10px] sm:text-xs text-purple-600 font-semibold uppercase tracking-wide">
//               Concepts
//             </div>
//           </motion.div>

//           {/* Completed */}
//           <motion.div
//             whileHover={{ scale: 1.03 }}
//             className="text-center p-2.5 sm:p-3 bg-gradient-to-br from-emerald-50 to-emerald-100 rounded-xl border border-emerald-200 hover:border-emerald-300 transition-all duration-200"
//           >
//             <div className="flex items-center justify-center gap-1 mb-1">
//               <FiCheckCircle className="text-emerald-600" size={14} />
//               <span className="text-lg sm:text-xl lg:text-2xl font-bold text-emerald-700">
//                 {completedTopics}
//               </span>
//             </div>
//             <div className="text-[10px] sm:text-xs text-emerald-600 font-semibold uppercase tracking-wide">
//               Done
//             </div>
//           </motion.div>
//         </div>

//         {/* Progress Bar */}
//         {totalTopics > 0 && (
//           <div className="space-y-2 mb-4">
//             <div className="flex justify-between text-xs sm:text-sm text-gray-600 font-medium">
//               <span className="flex items-center gap-1.5">
//                 <FiCheckCircle size={14} className="text-gray-500" />
//                 Progress
//               </span>
//               <span className="font-bold text-gray-900">
//                 {completedTopics}/{totalTopics} topics
//               </span>
//             </div>
//             <div className="w-full bg-gray-200 rounded-full h-2.5 sm:h-3 overflow-hidden shadow-inner">
//               <motion.div
//                 initial={{ width: 0 }}
//                 animate={{ width: `${completionPercentage}%` }}
//                 transition={{ duration: 1, ease: 'easeOut', delay: 0.2 }}
//                 className={`bg-gradient-to-r ${getProgressColor()} h-full rounded-full shadow-sm relative overflow-hidden`}
//               >
//                 <div className="absolute inset-0 bg-white/20 animate-pulse"></div>
//               </motion.div>
//             </div>
//           </div>
//         )}

//         {/* Footer - Date & Time */}
//         <div className="flex items-center justify-between pt-3 sm:pt-4 border-t border-gray-100">
//           <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3">
//             <div className="flex items-center gap-1.5 text-xs sm:text-sm text-gray-500">
//               <FiCalendar size={14} className="text-gray-400" />
//               <span className="font-medium">{createdDate}</span>
//             </div>
//             {createdTime && (
//               <div className="flex items-center gap-1.5 text-xs sm:text-sm text-gray-400">
//                 <FiClock size={12} className="text-gray-400" />
//                 <span className="font-medium">{createdTime}</span>
//               </div>
//             )}
//           </div>
//           <motion.div
//             whileHover={{ x: 3 }}
//             transition={{ duration: 0.2 }}
//             className="flex items-center gap-1 text-xs sm:text-sm text-gray-900 font-semibold"
//           >
//             <span className="hidden sm:inline">View Details</span>
//             <FiChevronRight size={18} />
//           </motion.div>
//         </div>
//       </div>
//     </motion.div>
//   );
// };

// export default SubjectCard; 
import { useState, useEffect, useRef } from 'react';
import { 
  FiEdit2, 
  FiTrash2, 
  FiStar, 
  FiArchive, 
  FiChevronRight, 
  FiBook, 
  FiCheckCircle, 
  FiClock,
  FiImage,
  FiCode,
  FiCpu,
  FiDatabase,
  FiGlobe,
  FiLayers,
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
  FiAward,
  FiCalendar,
  FiFileText,
  FiMoreVertical
} from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';

// ============================================
// ICON MAPPING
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

// ============================================
// GET ICON COMPONENT FROM STRING NAME
// ============================================
const getIconComponent = (iconName) => {
  return iconMap[iconName] || FiBook;
};

// ============================================
// FORMAT DATE AND TIME
// ============================================
const formatDateTime = (timestamp) => {
  if (!timestamp) return { date: 'N/A', time: '' };
  
  try {
    const date = typeof timestamp?.toDate === 'function'
      ? timestamp.toDate()
      : typeof timestamp?.seconds === 'number'
      ? new Date(timestamp.seconds * 1000)
      : new Date(timestamp);

    if (Number.isNaN(date.getTime())) {
      return { date: 'N/A', time: '' };
    }
    
    const dateOptions = { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    };
    
    const timeOptions = { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: true 
    };
    
    return {
      date: date.toLocaleDateString('en-US', dateOptions),
      time: date.toLocaleTimeString('en-US', timeOptions)
    };
  } catch (error) {
    console.error('Error formatting date:', error);
    return { date: 'N/A', time: '' };
  }
};

// ============================================
// MAIN COMPONENT
// ============================================
const SubjectCard = ({ 
  subject, 
  onEdit, 
  onDelete, 
  onToggleFavorite, 
  onToggleArchive, 
  onClick, 
  viewMode = 'grid', 
  disabled = false 
}) => {
  const [showActions, setShowActions] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const mobileMenuRef = useRef(null);

  // ============================================
  // CLOSE MOBILE MENU ON CLICK OUTSIDE
  // ============================================
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (mobileMenuRef.current && !mobileMenuRef.current.contains(event.target)) {
        setShowMobileMenu(false);
      }
    };

    if (showMobileMenu) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('touchstart', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, [showMobileMenu]);

  // ============================================
  // CALCULATE STATISTICS
  // ============================================
  const totalTopics = subject.statistics?.totalTopics || 0;
  const completedTopics = subject.statistics?.completedTopics || 0;
  const totalConcepts = subject.statistics?.totalConcepts || 0;
  
  const completionPercentage = totalTopics > 0
    ? Math.round((completedTopics / totalTopics) * 100)
    : 0;

  // ============================================
  // GET PROGRESS BAR COLOR
  // ============================================
  const getProgressColor = () => {
    if (completionPercentage >= 75) return 'from-emerald-500 to-emerald-600';
    if (completionPercentage >= 50) return 'from-blue-500 to-blue-600';
    if (completionPercentage >= 25) return 'from-amber-500 to-amber-600';
    return 'from-gray-400 to-gray-500';
  };

  // ============================================
  // GET PROGRESS BADGE COLOR
  // ============================================
  const getProgressBadgeColor = () => {
    if (completionPercentage >= 75) return 'bg-emerald-100 text-emerald-700 border-emerald-200';
    if (completionPercentage >= 50) return 'bg-blue-100 text-blue-700 border-blue-200';
    if (completionPercentage >= 25) return 'bg-amber-100 text-amber-700 border-amber-200';
    return 'bg-gray-100 text-gray-700 border-gray-200';
  };

  // Get icon component
  const IconComponent = getIconComponent(subject.icon);
  
  // Format created date and time
  const { date: createdDate, time: createdTime } = formatDateTime(subject.createdAt);

  // Check if subject has thumbnail
  const hasThumbnail = subject.thumbnailUrl && !imageError;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      whileHover={{ y: disabled ? 0 : -8, transition: { duration: 0.3 } }}
      className={`bg-white rounded-xl sm:rounded-2xl shadow-md hover:shadow-2xl transition-all duration-300 border-l-4 ${
        disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'
      } ${viewMode === 'list' ? 'flex flex-col sm:flex-row' : ''}`}
      style={{ borderLeftColor: subject.color || '#1F2937' }}
      onMouseEnter={() => !disabled && setShowActions(true)}
      onMouseLeave={() => setShowActions(false)}
      onClick={() => !disabled && onClick()}
    >
      {/* ============================================ */}
      {/* THUMBNAIL SECTION (Grid View Only) */}
      {/* ============================================ */}
      {viewMode === 'grid' && (
        <div className="relative h-32 sm:h-40 lg:h-44 bg-gradient-to-br from-gray-100 to-gray-200 overflow-hidden rounded-t-xl sm:rounded-t-2xl">
          {hasThumbnail ? (
            <img
              src={subject.thumbnailUrl}
              alt={subject.title}
              className="w-full h-full object-cover transition-transform duration-500 hover:scale-110"
              onError={() => setImageError(true)}
            />
          ) : (
            <div 
              className="w-full h-full flex items-center justify-center"
              style={{ 
                background: `linear-gradient(135deg, ${subject.color || '#1F2937'}20, ${subject.color || '#1F2937'}40)` 
              }}
            >
              <motion.div
                whileHover={{ scale: 1.1, rotate: 5 }}
                className="p-4 sm:p-5 rounded-2xl bg-white/80 backdrop-blur-sm shadow-lg"
              >
                <IconComponent 
                  size={40} 
                  className="sm:w-12 sm:h-12"
                  style={{ color: subject.color || '#1F2937' }}
                  strokeWidth={1.5}
                />
              </motion.div>
            </div>
          )}
          
          {/* Overlay Badges */}
          <div className="absolute top-2 sm:top-3 left-2 sm:left-3 flex gap-2">
            {subject.isFavorite && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="p-1.5 sm:p-2 bg-yellow-400 rounded-lg shadow-md"
              >
                <FiStar className="text-white fill-current" size={14} />
              </motion.div>
            )}
            {subject.isArchived && (
              <span className="px-2 py-1 bg-gray-800/80 text-white text-xs font-semibold rounded-lg backdrop-blur-sm">
                Archived
              </span>
            )}
          </div>

          {/* Completion Badge */}
          <div className="absolute top-2 sm:top-3 right-2 sm:right-3">
            <span className={`px-2 sm:px-3 py-1 sm:py-1.5 text-xs sm:text-sm font-bold rounded-lg border ${getProgressBadgeColor()}`}>
              {completionPercentage}%
            </span>
          </div>
        </div>
      )}

      {/* ============================================ */}
      {/* CONTENT SECTION */}
      {/* ============================================ */}
      <div className={`p-4 sm:p-5 lg:p-6 ${viewMode === 'list' ? 'flex-1' : ''}`}>
        
        {/* ============================================ */}
        {/* HEADER - Title, Description, Actions */}
        {/* ============================================ */}
        <div className="flex items-start justify-between mb-3 sm:mb-4 gap-3">
          <div className="flex items-start gap-3 flex-1 min-w-0">
            
            {/* Icon for List View */}
            {viewMode === 'list' && (
              <motion.div
                whileHover={{ scale: 1.1, rotate: 5 }}
                className="relative flex-shrink-0"
              >
                {hasThumbnail ? (
                  <img
                    src={subject.thumbnailUrl}
                    alt={subject.title}
                    className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl object-cover shadow-md"
                    onError={() => setImageError(true)}
                  />
                ) : (
                  <div 
                    className="p-2.5 sm:p-3 rounded-xl shadow-md"
                    style={{ 
                      background: `linear-gradient(135deg, ${subject.color || '#1F2937'}, ${subject.color || '#1F2937'}dd)` 
                    }}
                  >
                    <IconComponent className="text-white" size={24} strokeWidth={2} />
                  </div>
                )}
              </motion.div>
            )}

            {/* Title and Description */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap mb-1">
                <h3 className="text-base sm:text-lg lg:text-xl font-bold text-gray-900 truncate">
                  {subject.title}
                </h3>
                {viewMode === 'grid' && subject.isFavorite && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 300 }}
                  >
                    <FiStar className="text-yellow-500 fill-current flex-shrink-0" size={16} />
                  </motion.div>
                )}
              </div>
              {subject.description && (
                <p className="text-gray-600 text-xs sm:text-sm mt-1 line-clamp-2 leading-relaxed">
                  {subject.description}
                </p>
              )}
            </div>
          </div>

          {/* ============================================ */}
          {/* ACTION BUTTONS - Desktop & Mobile */}
          {/* ============================================ */}
          <div className="flex items-start gap-2 flex-shrink-0" onClick={(e) => e.stopPropagation()}>
            
            {/* MOBILE MENU BUTTON (Visible on mobile & tablet touch screens) */}
            <div className="relative lg:hidden" ref={mobileMenuRef}>
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={(e) => {
                  e.stopPropagation();
                  setShowMobileMenu(!showMobileMenu);
                }}
                disabled={disabled}
                className={`p-2 rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed ${
                  showMobileMenu 
                    ? 'bg-gray-900 text-white' 
                    : 'text-gray-700 bg-gray-100 hover:bg-gray-200'
                }`}
                title="Actions"
              >
                <FiMoreVertical size={18} />
              </motion.button>

              {/* Mobile Dropdown Menu */}
              <AnimatePresence>
                {showMobileMenu && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: -10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: -10 }}
                    transition={{ duration: 0.2 }}
                    className="absolute right-0 top-full mt-2 bg-white rounded-xl shadow-2xl border-2 border-gray-200 overflow-hidden z-50 min-w-[180px]"
                  >
                    {/* Favorite/Unfavorite */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleFavorite(subject.id, subject.isFavorite);
                        setShowMobileMenu(false);
                      }}
                      className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-semibold transition-colors ${
                        subject.isFavorite
                          ? 'text-yellow-600 bg-yellow-50 hover:bg-yellow-100'
                          : 'text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      <FiStar className={subject.isFavorite ? 'fill-current' : ''} size={18} />
                      <span>{subject.isFavorite ? 'Remove Favorite' : 'Add Favorite'}</span>
                    </button>

                    {/* Edit */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onEdit(subject);
                        setShowMobileMenu(false);
                      }}
                      className="w-full flex items-center gap-3 px-4 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                      <FiEdit2 size={18} />
                      <span>Edit Subject</span>
                    </button>

                    {/* Archive/Unarchive */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleArchive(subject.id, subject.isArchived);
                        setShowMobileMenu(false);
                      }}
                      className="w-full flex items-center gap-3 px-4 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                      <FiArchive size={18} />
                      <span>{subject.isArchived ? 'Unarchive' : 'Archive'}</span>
                    </button>

                    {/* Divider */}
                    <div className="border-t-2 border-gray-100"></div>

                    {/* Delete */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        if (window.confirm(`Delete "${subject.title}" and all its contents?\n\nThis action cannot be undone.`)) {
                          onDelete(subject.id);
                        }
                        setShowMobileMenu(false);
                      }}
                      className="w-full flex items-center gap-3 px-4 py-3 text-sm font-semibold text-red-600 hover:bg-red-50 transition-colors"
                    >
                      <FiTrash2 size={18} />
                      <span>Delete Subject</span>
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* DESKTOP ACTION BUTTONS (Visible on hover for desktop) */}
            <AnimatePresence>
              {showActions && !disabled && (
                <motion.div
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  transition={{ duration: 0.2 }}
                  className="hidden lg:flex gap-1 flex-shrink-0"
                >
                  {/* Favorite */}
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleFavorite(subject.id, subject.isFavorite);
                    }}
                    className={`p-1.5 sm:p-2 rounded-lg transition-all duration-200 ${
                      subject.isFavorite
                        ? 'text-yellow-600 bg-yellow-50 hover:bg-yellow-100'
                        : 'text-gray-400 hover:bg-gray-100 hover:text-gray-700'
                    }`}
                    title={subject.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
                  >
                    <FiStar className={subject.isFavorite ? 'fill-current' : ''} size={16} />
                  </motion.button>

                  {/* Edit */}
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={(e) => {
                      e.stopPropagation();
                      onEdit(subject);
                    }}
                    className="p-1.5 sm:p-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-all duration-200 hover:text-gray-900"
                    title="Edit"
                  >
                    <FiEdit2 size={16} />
                  </motion.button>

                  {/* Archive */}
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleArchive(subject.id, subject.isArchived);
                    }}
                    className="p-1.5 sm:p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-all duration-200 hover:text-gray-900"
                    title={subject.isArchived ? 'Unarchive' : 'Archive'}
                  >
                    <FiArchive size={16} />
                  </motion.button>

                  {/* Delete */}
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (window.confirm(`Delete "${subject.title}" and all its contents?\n\nThis action cannot be undone.`)) {
                        onDelete(subject.id);
                      }
                    }}
                    className="p-1.5 sm:p-2 text-red-600 hover:bg-red-50 rounded-lg transition-all duration-200 hover:text-red-700"
                    title="Delete"
                  >
                    <FiTrash2 size={16} />
                  </motion.button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* ============================================ */}
        {/* STATISTICS GRID */}
        {/* ============================================ */}
        <div className="grid grid-cols-3 gap-2 sm:gap-3 mb-4">
          
          {/* Topics */}
          <motion.div
            whileHover={{ scale: 1.03 }}
            className="text-center p-2.5 sm:p-3 bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl border border-blue-200 hover:border-blue-300 transition-all duration-200"
          >
            <div className="flex items-center justify-center gap-1 mb-1">
              <FiBook className="text-blue-600" size={14} />
              <span className="text-lg sm:text-xl lg:text-2xl font-bold text-blue-700">
                {totalTopics}
              </span>
            </div>
            <div className="text-[10px] sm:text-xs text-blue-600 font-semibold uppercase tracking-wide">
              Topics
            </div>
          </motion.div>

          {/* Concepts */}
          <motion.div
            whileHover={{ scale: 1.03 }}
            className="text-center p-2.5 sm:p-3 bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl border border-purple-200 hover:border-purple-300 transition-all duration-200"
          >
            <div className="flex items-center justify-center gap-1 mb-1">
              <FiFileText className="text-purple-600" size={14} />
              <span className="text-lg sm:text-xl lg:text-2xl font-bold text-purple-700">
                {totalConcepts}
              </span>
            </div>
            <div className="text-[10px] sm:text-xs text-purple-600 font-semibold uppercase tracking-wide">
              Concepts
            </div>
          </motion.div>

          {/* Completed */}
          <motion.div
            whileHover={{ scale: 1.03 }}
            className="text-center p-2.5 sm:p-3 bg-gradient-to-br from-emerald-50 to-emerald-100 rounded-xl border border-emerald-200 hover:border-emerald-300 transition-all duration-200"
          >
            <div className="flex items-center justify-center gap-1 mb-1">
              <FiCheckCircle className="text-emerald-600" size={14} />
              <span className="text-lg sm:text-xl lg:text-2xl font-bold text-emerald-700">
                {completedTopics}
              </span>
            </div>
            <div className="text-[10px] sm:text-xs text-emerald-600 font-semibold uppercase tracking-wide">
              Done
            </div>
          </motion.div>
        </div>

        {/* ============================================ */}
        {/* PROGRESS BAR */}
        {/* ============================================ */}
        {totalTopics > 0 && (
          <div className="space-y-2 mb-4">
            <div className="flex justify-between text-xs sm:text-sm text-gray-600 font-medium">
              <span className="flex items-center gap-1.5">
                <FiCheckCircle size={14} className="text-gray-500" />
                Progress
              </span>
              <span className="font-bold text-gray-900">
                {completedTopics}/{totalTopics} topics
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2.5 sm:h-3 overflow-hidden shadow-inner">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${completionPercentage}%` }}
                transition={{ duration: 1, ease: 'easeOut', delay: 0.2 }}
                className={`bg-gradient-to-r ${getProgressColor()} h-full rounded-full shadow-sm relative overflow-hidden`}
              >
                <div className="absolute inset-0 bg-white/20 animate-pulse"></div>
              </motion.div>
            </div>
          </div>
        )}

        {/* ============================================ */}
        {/* FOOTER - Date & Time */}
        {/* ============================================ */}
        <div className="flex items-center justify-between pt-3 sm:pt-4 border-t border-gray-100">
          <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3">
            <div className="flex items-center gap-1.5 text-xs sm:text-sm text-gray-500">
              <FiCalendar size={14} className="text-gray-400" />
              <span className="font-medium">{createdDate}</span>
            </div>
            {createdTime && (
              <div className="flex items-center gap-1.5 text-xs sm:text-sm text-gray-400">
                <FiClock size={12} className="text-gray-400" />
                <span className="font-medium">{createdTime}</span>
              </div>
            )}
          </div>
          <motion.div
            whileHover={{ x: 3 }}
            transition={{ duration: 0.2 }}
            className="flex items-center gap-1 text-xs sm:text-sm text-gray-900 font-semibold"
          >
            <span className="hidden sm:inline">View Details</span>
            <FiChevronRight size={18} />
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
};

export default SubjectCard;