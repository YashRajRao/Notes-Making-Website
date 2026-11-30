// import { useState, useCallback } from 'react';
// import { FiChevronRight, FiCircle } from 'react-icons/fi';
// import { motion, AnimatePresence } from 'framer-motion';

// const ConceptTreeNode = ({ 
//   concept, 
//   level, 
//   isActive, 
//   onSelect, 
//   children,
//   defaultExpanded = false 
// }) => {
//   const [isExpanded, setIsExpanded] = useState(defaultExpanded || level === 1);

//   const hasChildren = children && children.length > 0;
  
//   // Level-based indentation and styling
//   const getIndentation = useCallback(() => {
//     return level * 12; // 12px per level
//   }, [level]);

//   // Level-based background gradient
//   const getBgGradient = useCallback(() => {
//     const gradients = {
//       1: 'hover:bg-gradient-to-r hover:from-gray-50 hover:to-transparent',
//       2: 'hover:bg-gradient-to-r hover:from-gray-100/50 hover:to-transparent',
//       3: 'hover:bg-gradient-to-r hover:from-gray-200/30 hover:to-transparent',
//       4: 'hover:bg-gradient-to-r hover:from-gray-300/20 hover:to-transparent',
//     };
//     return gradients[Math.min(level, 4)] || gradients[4];
//   }, [level]);

//   // Toggle expand/collapse
//   const handleToggle = useCallback((e) => {
//     e.stopPropagation();
//     if (hasChildren) {
//       setIsExpanded(prev => !prev);
//     }
//   }, [hasChildren]);

//   // Handle concept selection
//   const handleClick = useCallback(() => {
//     onSelect(concept.id);
//   }, [concept.id, onSelect]);

//   // Check if concept has content
//   const hasContent = concept.content && (
//     concept.content.content ||
//     (concept.content.images && concept.content.images.length > 0) ||
//     (concept.content.files && concept.content.files.length > 0) ||
//     (concept.content.links && concept.content.links.length > 0) ||
//     (concept.content.codeSnippets && concept.content.codeSnippets.length > 0)
//   );

//   return (
//     <div className="w-full select-none">
//       {/* Node Row */}
//       <motion.div
//         initial={{ opacity: 0, x: -10 }}
//         animate={{ opacity: 1, x: 0 }}
//         exit={{ opacity: 0, x: -10 }}
//         transition={{ duration: 0.15 }}
//         style={{ paddingLeft: `${getIndentation()}px` }}
//         className={`
//           flex items-center gap-1.5 py-2 px-2 rounded-lg cursor-pointer group
//           transition-all duration-200
//           ${getBgGradient()}
//           ${isActive 
//             ? 'bg-gray-900 text-white shadow-lg ring-2 ring-gray-900 ring-opacity-20' 
//             : 'text-gray-700 hover:text-gray-900'
//           }
//         `}
//         onClick={handleClick}
//       >
//         {/* Expand/Collapse Icon */}
//         {hasChildren ? (
//           <button
//             onClick={handleToggle}
//             type="button"
//             className={`
//               flex-shrink-0 w-5 h-5 flex items-center justify-center
//               rounded transition-all
//               ${isActive 
//                 ? 'text-white hover:bg-gray-800' 
//                 : 'text-gray-500 hover:bg-gray-200'
//               }
//             `}
//             aria-label={isExpanded ? 'Collapse' : 'Expand'}
//             title={isExpanded ? 'Collapse' : 'Expand'}
//           >
//             <motion.div
//               initial={false}
//               animate={{ rotate: isExpanded ? 90 : 0 }}
//               transition={{ duration: 0.2, ease: "easeOut" }}
//             >
//               <FiChevronRight size={14} />
//             </motion.div>
//           </button>
//         ) : (
//           <div className="w-5 h-5 flex items-center justify-center">
//             <FiCircle 
//               size={5} 
//               className={`${isActive ? 'text-white fill-white' : 'text-gray-400'}`} 
//             />
//           </div>
//         )}

//         {/* Concept Title */}
//         <div className="flex-1 min-w-0 flex items-center gap-2">
//           <span 
//             className={`
//               text-xs font-medium truncate
//               ${isActive ? 'font-bold' : 'group-hover:font-semibold'}
//             `}
//             title={concept.title}
//           >
//             {concept.title}
//           </span>
          
//           {/* Content Indicator Dot */}
//           {hasContent && (
//             <span 
//               className={`
//                 flex-shrink-0 w-1.5 h-1.5 rounded-full
//                 ${isActive ? 'bg-green-300' : 'bg-green-500'}
//               `}
//               title="Has content"
//             />
//           )}
//         </div>

//         {/* Child Count Badge */}
//         {hasChildren && (
//           <span 
//             className={`
//               flex-shrink-0 text-[10px] px-1.5 py-0.5 rounded-full font-bold
//               ${isActive 
//                 ? 'bg-white text-gray-900' 
//                 : 'bg-gray-200 text-gray-700 group-hover:bg-gray-300'
//               }
//             `}
//             title={`${children.length} nested concept${children.length !== 1 ? 's' : ''}`}
//           >
//             {children.length}
//           </span>
//         )}

//         {/* Level Badge */}
//         <span 
//           className={`
//             flex-shrink-0 text-[9px] px-1.5 py-0.5 rounded font-bold
//             ${isActive 
//               ? 'bg-gray-800 text-white' 
//               : 'bg-gray-100 text-gray-600 group-hover:bg-gray-200'
//             }
//           `}
//           title={`Level ${level}`}
//         >
//           L{level}
//         </span>
//       </motion.div>

//       {/* Children - Recursive Rendering */}
//       <AnimatePresence>
//         {isExpanded && hasChildren && (
//           <motion.div
//             initial={{ height: 0, opacity: 0 }}
//             animate={{ height: 'auto', opacity: 1 }}
//             exit={{ height: 0, opacity: 0 }}
//             transition={{ duration: 0.2, ease: "easeInOut" }}
//             className="overflow-hidden"
//           >
//             <div className="space-y-0.5 py-0.5">
//               {children}
//             </div>
//           </motion.div>
//         )}
//       </AnimatePresence>
//     </div>
//   );
// };

// export default ConceptTreeNode; 

import { useState } from 'react';
import { FiChevronRight, FiCircle } from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';

const ConceptTreeNode = ({ 
  concept, 
  level, 
  isActive, 
  onSelect, 
  children 
}) => {
  const [isExpanded, setIsExpanded] = useState(level === 1);

  const hasChildren = children && children.length > 0;
  
  const levelStyles = {
    1: 'pl-2 bg-gradient-to-r from-gray-50 to-transparent',
    2: 'pl-4 bg-gradient-to-r from-gray-100/50 to-transparent',
    3: 'pl-6 bg-gradient-to-r from-gray-200/30 to-transparent',
    4: 'pl-8 bg-gradient-to-r from-gray-300/20 to-transparent',
  };

  const levelClass = levelStyles[Math.min(level, 4)] || `pl-${Math.min(level * 2, 12)}`;

  const handleToggle = (e) => {
    e.stopPropagation();
    if (hasChildren) {
      setIsExpanded(!isExpanded);
    }
  };

  const handleClick = () => {
    onSelect(concept.id);
  };

  return (
    <div className="w-full">
      <motion.div
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -10 }}
        className={`
          flex items-center gap-1.5 sm:gap-2 py-1.5 sm:py-2 px-2 
          rounded-lg cursor-pointer group
          transition-all duration-200
          ${levelClass}
          ${isActive 
            ? 'bg-gray-900 text-white shadow-md' 
            : 'hover:bg-gray-100 text-gray-700 hover:text-gray-900'
          }
        `}
        onClick={handleClick}
      >
        {hasChildren ? (
          <button
            onClick={handleToggle}
            className={`
              flex-shrink-0 w-5 h-5 sm:w-6 sm:h-6 flex items-center justify-center
              rounded transition-all
              ${isActive 
                ? 'text-white hover:bg-gray-800' 
                : 'text-gray-500 hover:bg-gray-200'
              }
            `}
            aria-label={isExpanded ? 'Collapse' : 'Expand'}
          >
            <motion.div
              initial={false}
              animate={{ rotate: isExpanded ? 90 : 0 }}
              transition={{ duration: 0.2 }}
            >
              <FiChevronRight size={14} className="sm:w-4 sm:h-4" />
            </motion.div>
          </button>
        ) : (
          <div className="w-5 h-5 sm:w-6 sm:h-6 flex items-center justify-center">
            <FiCircle 
              size={6} 
              className={`${isActive ? 'text-white fill-white' : 'text-gray-400'}`} 
            />
          </div>
        )}

        <div className="flex-1 min-w-0 flex items-center gap-2">
          <span 
            className={`
              text-xs sm:text-sm font-medium truncate
              ${isActive ? 'font-bold' : 'group-hover:font-semibold'}
            `}
            title={concept.title}
          >
            {concept.title}
          </span>
          
          {hasChildren && (
            <span 
              className={`
                flex-shrink-0 text-[10px] sm:text-xs px-1.5 py-0.5 rounded-full font-bold
                ${isActive 
                  ? 'bg-white text-gray-900' 
                  : 'bg-gray-200 text-gray-700 group-hover:bg-gray-300'
                }
              `}
            >
              {children.length}
            </span>
          )}

          {concept.content && (
            <span 
              className={`
                flex-shrink-0 w-1.5 h-1.5 rounded-full
                ${isActive ? 'bg-green-300' : 'bg-green-500'}
              `}
              title="Has content"
            />
          )}
        </div>

        <span 
          className={`
            flex-shrink-0 text-[9px] sm:text-[10px] px-1.5 py-0.5 rounded font-bold
            ${isActive 
              ? 'bg-gray-800 text-white' 
              : 'bg-gray-100 text-gray-600 group-hover:bg-gray-200'
            }
          `}
        >
          L{level}
        </span>
      </motion.div>

      <AnimatePresence>
        {isExpanded && hasChildren && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden space-y-0.5"
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ConceptTreeNode;