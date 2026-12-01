import { useMemo, useState, useEffect } from 'react';
import { FiX, FiChevronLeft, FiLayers, FiSearch, FiBookOpen, FiNavigation } from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';
import ConceptTreeNode from './ConceptTreeNode';
import { useWorkspace } from '../../context/useWorkspace';
import { sortWorkspaceItems } from '../../utils/workspaceFeatures';

const ConceptTreeSidebar = ({
  concepts,
  topicTitle,
  activeConceptId,
  onConceptSelect,
  isVisible,
  onToggle,
  isMobile,
}) => {
  const { sort } = useWorkspace();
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
      let current = concepts.find((c) => c.id === conceptId);

      while (current) {
        path.unshift(current.title);
        if (current.parentType === 'topic') break;
        current = concepts.find((c) => c.id === current.parentId);
      }

      return path;
    };

    const search = treeSearch.toLowerCase();
    return concepts
      .filter((c) => c.title.toLowerCase().includes(search))
      .map((concept) => ({
        ...concept,
        path: getConceptPath(concept.id),
      }));
  }, [concepts, treeSearch]);

  const conceptTree = useMemo(() => {
    if (!concepts || concepts.length === 0) return [];

    const topicId = concepts.find((c) => c.parentType === 'topic')?.parentId;
    if (!topicId) return [];

    const buildTree = (parentId, parentType, level) => {
      const children = sortWorkspaceItems(concepts
        .filter((c) => {
          if (parentType === 'topic') {
            return c.parentType === 'topic' && c.parentId === parentId;
          }
          return c.parentType === 'concept' && c.parentId === parentId;
        })
        .sort((a, b) => (a.createdAt?.seconds || 0) - (b.createdAt?.seconds || 0)), sort);

      return children.map((concept) => {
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
  }, [concepts, activeConceptId, onConceptSelect, sort]);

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
            className="fixed inset-0 bg-slate-900/45 backdrop-blur-xs z-40 lg:hidden"
          />
        )}
      </AnimatePresence>

      <motion.aside
        initial={false}
        animate={
          isVisible
            ? isMobile
              ? { x: 0 }
              : { width: 272, opacity: 1 }
            : isMobile
            ? { x: -300 }
            : { width: 0, opacity: 0 }
        }
        transition={{ type: 'spring', damping: 28, stiffness: 240 }}
        className={`${
          isMobile
            ? 'fixed left-0 top-0 bottom-0 w-[85vw] max-w-[280px] z-50 shadow-xl'
            : 'relative flex-shrink-0'
        } bg-white border-r border-slate-200/80 flex flex-col ${!isVisible ? 'hidden' : ''}`}
      >
        <div className="flex-shrink-0 p-3 border-b border-slate-200/80 bg-white">
          <div className="flex items-start justify-between gap-2 mb-2.5">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5 mb-0.5">
                <FiBookOpen size={13} className="text-slate-400 flex-shrink-0" />
                <h3 className="text-xs sm:text-[13px] font-semibold text-slate-900 truncate leading-tight">
                  {topicTitle}
                </h3>
              </div>
              <p className="text-[11px] text-slate-500 flex items-center gap-1 tabular-nums">
                <FiLayers size={11} className="flex-shrink-0 text-slate-400" />
                <span className="truncate">
                  {visibleConcepts === totalConcepts
                    ? `${totalConcepts} concept${totalConcepts !== 1 ? 's' : ''}`
                    : `${visibleConcepts} of ${totalConcepts}`}
                </span>
              </p>
            </div>

            <button
              onClick={onToggle}
              type="button"
              className="flex-shrink-0 w-7 h-7 flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors cursor-pointer"
              title={isMobile ? 'Close outline' : 'Collapse outline'}
            >
              {isMobile ? <FiX size={15} /> : <FiChevronLeft size={15} />}
            </button>
          </div>

          <div className="relative">
            <FiSearch
              className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
              size={13}
            />
            <input
              type="text"
              value={treeSearch}
              onChange={(e) => setTreeSearch(e.target.value)}
              placeholder="Jump to concept..."
              className="w-full h-8 pl-8 pr-7 bg-slate-50 hover:bg-white focus:bg-white border border-slate-200 rounded-md text-xs focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 transition-colors outline-none placeholder-slate-400 text-slate-900"
            />
            {treeSearch && (
              <button
                onClick={() => setTreeSearch('')}
                type="button"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 w-5 h-5 flex items-center justify-center text-slate-400 hover:text-slate-900 rounded hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <FiX size={12} />
              </button>
            )}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-2 space-y-0.5 bg-white">
          {searchResults ? (
            searchResults.length > 0 ? (
              <div className="space-y-1.5">
                <div className="px-2 py-1 text-[11px] font-medium text-slate-500 flex items-center gap-1.5">
                  <FiSearch size={11} />
                  <span>Matching concepts</span>
                </div>
                <AnimatePresence mode="popLayout">
                  {searchResults.map((concept) => (
                    <motion.div
                      key={concept.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      className="bg-white border border-slate-200/90 rounded-lg p-2.5 hover:border-slate-400 cursor-pointer transition-colors"
                      onClick={() => handleSearchResultClick(concept.id)}
                    >
                      <div className="text-[10px] text-slate-400 font-medium mb-1 flex items-center gap-1 flex-wrap">
                        <FiNavigation size={10} className="text-slate-400 flex-shrink-0" />
                        {concept.path.map((segment, idx) => (
                          <span key={idx} className="flex items-center gap-1">
                            {idx > 0 && <span className="text-slate-300">/</span>}
                            <span
                              className={
                                idx === concept.path.length - 1 ? 'text-slate-700 font-semibold' : ''
                              }
                            >
                              {segment}
                            </span>
                          </span>
                        ))}
                      </div>

                      <div className="text-xs font-semibold text-slate-900 mb-0.5">
                        {concept.title}
                      </div>

                      {concept.description && (
                        <div className="text-[11px] text-slate-500 line-clamp-2">
                          {concept.description}
                        </div>
                      )}

                      <div className="flex items-center gap-1.5 mt-1.5">
                        <span className="text-[10px] px-1.5 py-0.5 bg-slate-100 text-slate-600 rounded font-medium tabular-nums">
                          L{concept.level || 1}
                        </span>
                        {concept.content && (
                          <span className="text-[10px] px-1.5 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200/70 rounded font-medium">
                            Notes
                          </span>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-10 px-4 text-center">
                <div className="w-10 h-10 mb-2.5 rounded-lg bg-slate-100 flex items-center justify-center">
                  <FiSearch className="text-slate-400" size={16} />
                </div>
                <p className="text-xs font-semibold text-slate-900 mb-0.5">No matches found</p>
                <p className="text-[11px] text-slate-500">Try another keyword</p>
              </div>
            )
          ) : conceptTree.length > 0 ? (
            <div className="space-y-0.5">
              <AnimatePresence mode="popLayout">{conceptTree}</AnimatePresence>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-10 px-4 text-center">
              <div className="w-10 h-10 mb-2.5 rounded-lg bg-slate-100 flex items-center justify-center">
                <FiLayers className="text-slate-400" size={16} />
              </div>
              <p className="text-xs font-semibold text-slate-900 mb-0.5">No concepts yet</p>
              <p className="text-[11px] text-slate-500">Add your first concept</p>
            </div>
          )}
        </div>

        <div className="flex-shrink-0 px-3 py-2 border-t border-slate-200/80 bg-slate-50/70">
          <div className="flex items-center justify-between text-[10px] text-slate-500">
            <span>Select node to jump</span>
            <span className="px-1.5 py-0.5 bg-white border border-slate-200/80 rounded text-[9px] font-semibold tracking-wide text-slate-600">
              OUTLINE
            </span>
          </div>
        </div>
      </motion.aside>

      <AnimatePresence>
        {!isVisible && !isMobile && (
          <motion.button
            initial={{ opacity: 0, x: -6 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -6 }}
            onClick={onToggle}
            type="button"
            className="absolute left-0 top-3.5 z-20 hidden lg:flex w-7 h-10 bg-white hover:bg-slate-900 text-slate-700 hover:text-white border border-l-0 border-slate-200 rounded-r-lg shadow-xs items-center justify-center transition-colors cursor-pointer"
            title="Show outline"
          >
            <FiLayers size={14} />
          </motion.button>
        )}
      </AnimatePresence>

      {!isVisible && isMobile && (
        <div className="px-3 pt-3 lg:hidden">
          <button
            onClick={onToggle}
            type="button"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 h-8 px-3 bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 rounded-lg shadow-2xs text-xs font-medium transition-colors cursor-pointer"
            title="Open concept outline"
          >
            <FiLayers size={13} className="text-slate-500" />
            <span>Outline ({totalConcepts})</span>
          </button>
        </div>
      )}
    </>
  );
};

export default ConceptTreeSidebar;
