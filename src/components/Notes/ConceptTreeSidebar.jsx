
import { useMemo, useState, useEffect } from 'react';
import { FiX, FiChevronLeft, FiLayers, FiSearch } from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';
import ConceptTreeNode from './ConceptTreeNode';

const ConceptTreeSidebar = ({ 
  concepts, 
  topicTitle, 
  activeConceptId, 
  onConceptSelect, 
  isVisible, 
  onToggle,
  isMobile 
}) => {
  const [treeSearch, setTreeSearch] = useState('');

  useEffect(() => {
    if (isMobile && isVisible) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isMobile, isVisible]);

  const searchResults = useMemo(() => {
    if (!treeSearch.trim()) return null;

    const getConceptPath = (conceptId) => {
      const path = [];
      let current = concepts.find(c => c.id === conceptId);
      
      while (current) {
        path.unshift(current.title);
        if (current.parentType === 'topic') break;
        current = concepts.find(c => c.id === current.parentId);
      }
      
      return path;
    };

    const search = treeSearch.toLowerCase();
    const matches = concepts.filter(c => 
      c.title.toLowerCase().includes(search)
    ).map(concept => ({
      ...concept,
      path: getConceptPath(concept.id)
    }));

    return matches;
  }, [concepts, treeSearch]);

  const conceptTree = useMemo(() => {
    if (!concepts || concepts.length === 0) return [];

    const topicId = concepts.find(c => c.parentType === 'topic')?.parentId;
    if (!topicId) return [];

    const buildTree = (parentId, parentType, level) => {
      const children = concepts
        .filter(c => {
          if (parentType === 'topic') {
            return c.parentType === 'topic' && c.parentId === parentId;
          }
          return c.parentType === 'concept' && c.parentId === parentId;
        })
        .sort((a, b) => (a.createdAt?.seconds || 0) - (b.createdAt?.seconds || 0));

      return children.map(concept => {
        const nestedChildren = buildTree(concept.id, 'concept', level + 1);
        
        return (
          <ConceptTreeNode
            key={concept.id}
            concept={concept}
            level={level}
            isActive={activeConceptId === concept.id}
            onSelect={onConceptSelect}
          >
            {nestedChildren}
          </ConceptTreeNode>
        );
      });
    };

    return buildTree(topicId, 'topic', 1);
  }, [concepts, activeConceptId, onConceptSelect]);

  const totalConcepts = concepts.length;
  const visibleConcepts = searchResults ? searchResults.length : totalConcepts;

  const handleSearchResultClick = (conceptId) => {
    setTreeSearch('');
    onConceptSelect(conceptId);
    if (isMobile) {
      onToggle();
    }
  };

  return (
    <>
      <AnimatePresence>
        {isMobile && isVisible && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onToggle}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
          />
        )}
      </AnimatePresence>

      <motion.aside
        initial={false}
        animate={
          isVisible 
            ? isMobile 
              ? { x: 0 } 
              : { width: 300, opacity: 1 }
            : isMobile 
              ? { x: -320 } 
              : { width: 0, opacity: 0 }
        }
        transition={{ type: "spring", damping: 25, stiffness: 200 }}
        className={`
          ${isMobile 
            ? 'fixed left-0 top-0 bottom-0 w-[300px] z-50' 
            : 'relative flex-shrink-0'
          }
          bg-white border-r-2 border-gray-200 flex flex-col shadow-2xl
          ${!isVisible && !isMobile ? 'hidden' : ''}
        `}
      >
        <div className="flex-shrink-0 p-3 sm:p-4 border-b-2 border-gray-200 bg-gradient-to-r from-gray-50 to-white">
          <div className="flex items-start justify-between gap-2 mb-3">
            <div className="flex-1 min-w-0">
              <h3 className="text-sm sm:text-base font-bold text-gray-900 mb-1 truncate leading-tight">
                📚 {topicTitle}
              </h3>
              <p className="text-[10px] sm:text-xs text-gray-600 font-medium flex items-center gap-1.5">
                <FiLayers size={12} className="flex-shrink-0" />
                <span className="truncate">
                  {visibleConcepts === totalConcepts 
                    ? `${totalConcepts} Concept${totalConcepts !== 1 ? 's' : ''}`
                    : `${visibleConcepts} of ${totalConcepts}`
                  }
                </span>
              </p>
            </div>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={onToggle}
              type="button"
              className="flex-shrink-0 w-8 h-8 flex items-center justify-center 
                text-gray-600 hover:text-gray-900 hover:bg-gray-100 
                rounded-lg transition-all"
              title={isMobile ? "Close sidebar" : "Toggle sidebar"}
            >
              {isMobile ? <FiX size={18} /> : <FiChevronLeft size={16} />}
            </motion.button>
          </div>

          <div className="relative">
            <FiSearch 
              className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" 
              size={14} 
            />
            <input
              type="text"
              value={treeSearch}
              onChange={(e) => setTreeSearch(e.target.value)}
              placeholder="Search in tree..."
              className="w-full pl-8 pr-8 py-2 
                bg-white border-2 border-gray-200 
                rounded-lg text-xs
                focus:border-gray-900 focus:ring-2 focus:ring-gray-100
                transition-all outline-none placeholder-gray-400 font-medium"
            />
            {treeSearch && (
              <button
                onClick={() => setTreeSearch('')}
                type="button"
                className="absolute right-2 top-1/2 -translate-y-1/2 
                  w-5 h-5 flex items-center justify-center
                  text-gray-400 hover:text-gray-900 rounded-full hover:bg-gray-100
                  transition-all"
              >
                <FiX size={12} />
              </button>
            )}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-2 space-y-0.5
          bg-gradient-to-b from-gray-50/50 to-white
          scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
          {searchResults ? (
            searchResults.length > 0 ? (
              <div className="space-y-2">
                <div className="px-2 py-1 text-xs font-bold text-gray-700 bg-gray-100 rounded">
                  🔍 Search Results
                </div>
                <AnimatePresence mode="popLayout">
                  {searchResults.map(concept => (
                    <motion.div
                      key={concept.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="bg-white border-2 border-gray-200 rounded-lg p-2.5 
                        hover:border-gray-900 hover:shadow-md cursor-pointer
                        transition-all duration-200"
                      onClick={() => handleSearchResultClick(concept.id)}
                    >
                      <div className="text-[10px] text-gray-500 font-medium mb-1.5 flex items-center gap-1 flex-wrap">
                        <span>📍</span>
                        {concept.path.map((segment, idx) => (
                          <span key={idx} className="flex items-center gap-1">
                            {idx > 0 && <span className="text-gray-300">›</span>}
                            <span className={idx === concept.path.length - 1 ? 'text-gray-900 font-bold' : ''}>
                              {segment}
                            </span>
                          </span>
                        ))}
                      </div>
                      
                      <div className="text-sm font-bold text-gray-900 mb-1">
                        {concept.title}
                      </div>
                      
                      {concept.description && (
                        <div className="text-xs text-gray-600 line-clamp-2">
                          {concept.description}
                        </div>
                      )}
                      
                      <div className="flex items-center gap-2 mt-2">
                        <span className="text-[9px] px-1.5 py-0.5 bg-gray-100 text-gray-700 rounded font-bold">
                          Level {concept.level || 1}
                        </span>
                        {concept.content && (
                          <span className="text-[9px] px-1.5 py-0.5 bg-green-100 text-green-700 rounded font-bold">
                            Has content
                          </span>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            ) : (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col items-center justify-center py-12 px-4 text-center"
              >
                <div className="w-16 h-16 mb-4 rounded-full bg-gray-100 flex items-center justify-center">
                  <FiSearch className="text-gray-400" size={28} />
                </div>
                <p className="text-sm font-bold text-gray-900 mb-1">
                  No matches found
                </p>
                <p className="text-xs text-gray-600">
                  Try a different search
                </p>
              </motion.div>
            )
          ) : (
            conceptTree.length > 0 ? (
              <div className="space-y-0.5">
                <AnimatePresence mode="popLayout">
                  {conceptTree}
                </AnimatePresence>
              </div>
            ) : (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col items-center justify-center py-12 px-4 text-center"
              >
                <div className="w-16 h-16 mb-4 rounded-full bg-gray-100 flex items-center justify-center">
                  <FiLayers className="text-gray-400" size={28} />
                </div>
                <p className="text-sm font-bold text-gray-900 mb-1">
                  No concepts yet
                </p>
                <p className="text-xs text-gray-600">
                  Add your first concept
                </p>
              </motion.div>
            )
          )}
        </div>

        <div className="flex-shrink-0 p-2.5 border-t-2 border-gray-200 bg-gray-50">
          <div className="flex items-center justify-between text-[10px] text-gray-600">
            <span className="font-medium">Click to navigate</span>
            <span className="px-1.5 py-0.5 bg-gray-200 rounded text-[9px] font-bold">
              TREE VIEW
            </span>
          </div>
        </div>
      </motion.aside>

      <AnimatePresence>
        {!isVisible && !isMobile && (
          <motion.button
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onToggle}
            type="button"
            className="fixed left-4 top-1/2 -translate-y-1/2 z-30 hidden lg:flex
              w-10 h-20 bg-gray-900 hover:bg-black text-white
              rounded-r-xl shadow-2xl
              items-center justify-center
              transition-all duration-200"
            title="Open sidebar"
          >
            <FiLayers size={20} />
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {!isVisible && isMobile && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            whileTap={{ scale: 0.9 }}
            onClick={onToggle}
            type="button"
            className="fixed left-4 bottom-20 z-30 lg:hidden
              w-14 h-14 bg-gray-900 hover:bg-black text-white
              rounded-full shadow-2xl
              flex items-center justify-center
              transition-all duration-200"
            title="Open concept tree"
          >
            <FiLayers size={22} />
          </motion.button>
        )}
      </AnimatePresence>
    </>
  );
};

export default ConceptTreeSidebar;