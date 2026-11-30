
import { useState } from 'react';
import { FiChevronRight, FiChevronDown, FiCircle } from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';

const ConceptTreeNode = ({ 
  concept, 
  level, 
  isActive, 
  onSelect, 
  children 
}) => {
  const [isExpanded, setIsExpanded] = useState(level === 1); // Auto-expand level 1

  const hasChildren = children && children.length > 0;
  
  // Level-based styling
  const levelStyles = {
    1: 'pl-2 bg-gradient-to-r from-gray-50 to-transparent',
    2: 'pl-4 bg-gradient-to-r from-gray-100/50 to-transparent',
    3: 'pl-6 bg-gradient-to-r from-gray-200/30 to-transparent',
    4: 'pl-8 bg-gradient-to-r from-gray-300/20 to-transparent',
  };

  const levelClass = levelStyles[Math.min(level, 4)] || 'pl-8 bg-gradient-to-r from-gray-300/20 to-transparent';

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
      {/* Node Row */}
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
        {/* Expand/Collapse Icon */}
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

        {/* Concept Title */}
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
          
          {/* Child Count Badge */}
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

          {/* Content Indicator */}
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

        {/* Level Badge */}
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

      {/* Children */}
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