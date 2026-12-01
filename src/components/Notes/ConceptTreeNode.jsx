import { useState } from 'react';
import { FiChevronRight, FiCircle } from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';

const ConceptTreeNode = ({ concept, level, isActive, onSelect, children }) => {
  const [isExpanded, setIsExpanded] = useState(level === 1);

  const hasChildren = children && children.length > 0;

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
      <div
        className={`flex items-center gap-1.5 py-1.5 px-2 rounded-md cursor-pointer group transition-colors ${
          isActive
            ? 'bg-slate-900 text-white font-medium'
            : 'hover:bg-slate-100 text-slate-700 hover:text-slate-900'
        }`}
        onClick={handleClick}
      >
        {hasChildren ? (
          <button
            type="button"
            onClick={handleToggle}
            className={`flex-shrink-0 w-4 h-4 flex items-center justify-center rounded transition-colors cursor-pointer ${
              isActive
                ? 'text-slate-200 hover:text-white'
                : 'text-slate-400 hover:text-slate-700'
            }`}
            aria-label={isExpanded ? 'Collapse' : 'Expand'}
          >
            <motion.div
              initial={false}
              animate={{ rotate: isExpanded ? 90 : 0 }}
              transition={{ duration: 0.15 }}
            >
              <FiChevronRight size={13} />
            </motion.div>
          </button>
        ) : (
          <div className="w-4 h-4 flex items-center justify-center flex-shrink-0">
            <FiCircle
              size={5}
              className={isActive ? 'text-white fill-white' : 'text-slate-300 fill-slate-300'}
            />
          </div>
        )}

        <div className="flex-1 min-w-0 flex items-center gap-1.5">
          <span className="text-xs truncate" title={concept.title}>
            {concept.title}
          </span>

          {concept.content && (
            <span
              className={`flex-shrink-0 w-1.5 h-1.5 rounded-full ${
                isActive ? 'bg-emerald-300' : 'bg-emerald-500'
              }`}
              title="Contains notes or media"
            />
          )}
        </div>

        {hasChildren && (
          <span
            className={`flex-shrink-0 text-[10px] px-1.5 py-0.5 rounded font-medium tabular-nums ${
              isActive
                ? 'bg-slate-800 text-slate-200'
                : 'bg-slate-100 text-slate-500 group-hover:bg-slate-200/70'
            }`}
          >
            {children.length}
          </span>
        )}
      </div>

      <AnimatePresence>
        {isExpanded && hasChildren && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="overflow-hidden ml-3.5 pl-2 border-l border-slate-200/80 space-y-0.5 mt-0.5"
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ConceptTreeNode;
