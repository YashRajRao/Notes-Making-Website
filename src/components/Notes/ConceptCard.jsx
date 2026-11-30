
import { useState, useEffect } from 'react';
import { FiEdit2, FiTrash2, FiChevronDown, FiEye, FiPlus, FiDownload, FiLoader } from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { useConcepts } from '../../hooks/useConcepts';
import { downloadConceptRoadmapPdf } from '../../utils/fileUtils';
import ContentPreview from './ContentPreview';

const ConceptCard = ({ 
  subject = null,
  topic = null,
  concept, 
  level = 2, 
  onEdit, 
  onDelete, 
  onAddConcept,
  onView,
  registerConcept,
  activeConceptId,
  allConcepts = [],
  disabled = false 
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);
  const { concepts: childConcepts, loading: childLoading } = useConcepts(concept.id, 'concept');

  const isMainConcept = level === 2 && concept.parentType !== 'concept';

  const handleDownloadPdf = async (e) => {
    e.stopPropagation();
    if (disabled || isDownloadingPdf) return;

    setIsDownloadingPdf(true);
    const toastId = toast.loading('Generating Concept Roadmap PDF...');
    try {
      const mergedPool = [...allConcepts, ...childConcepts];
      const result = await downloadConceptRoadmapPdf({
        subject,
        topic,
        rootConcept: concept,
        allConcepts: mergedPool,
        userId: concept.userId || null,
      });
      toast.success(
        `PDF downloaded (${result.totalConcepts} concept${result.totalConcepts === 1 ? '' : 's'}, ${result.totalPages} page${result.totalPages === 1 ? '' : 's'})!`,
        { id: toastId }
      );
    } catch (err) {
      console.error('Failed to generate Concept Roadmap PDF:', err);
      toast.error(err?.message || 'Failed to generate PDF', { id: toastId });
    } finally {
      setIsDownloadingPdf(false);
    }
  };

  useEffect(() => {
    if (!activeConceptId || activeConceptId === concept.id || allConcepts.length === 0) {
      return;
    }

    let current = allConcepts.find((item) => item.id === activeConceptId);
    while (current && current.parentType === 'concept') {
      if (current.parentId === concept.id) {
        setIsExpanded(true);
        break;
      }
      current = allConcepts.find((item) => item.id === current.parentId);
    }
  }, [activeConceptId, concept.id, allConcepts]);

  const indentClasses = {
    2: 'ml-0 sm:ml-1',
    3: 'ml-0.5 sm:ml-2',
    4: 'ml-1 sm:ml-3',
    5: 'ml-1 sm:ml-4',
  };
  const indentClass = indentClasses[Math.min(level, 5)] || 'ml-1 sm:ml-4';
  
  const borderColors = [
    'border-l-gray-700', 
    'border-l-gray-600', 
    'border-l-gray-500', 
    'border-l-gray-400'
  ];
  const bgColors = [
    'bg-gradient-to-r from-gray-50 to-white', 
    'bg-gradient-to-r from-gray-50 to-slate-50',
    'bg-gradient-to-r from-slate-50 to-white',
    'bg-gradient-to-r from-gray-50 to-zinc-50'
  ];
  const colorIndex = (level - 2) % borderColors.length;

  const hasContent = concept.content && (
    concept.content.content ||
    (concept.content.images && concept.content.images.length > 0) ||
    (concept.content.files && concept.content.files.length > 0) ||
    (concept.content.links && concept.content.links.length > 0) ||
    (concept.content.codeSnippets && concept.content.codeSnippets.length > 0)
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.2 }}
      className={`group rounded-xl shadow-sm hover:shadow-lg transition-all duration-300 border-l-4 ${borderColors[colorIndex]} ${indentClass} mb-3 bg-white overflow-hidden`}
    >
      <div className={`p-3 sm:p-5 ${bgColors[colorIndex]}`}>
        <div className="flex items-start justify-between gap-2 sm:gap-3">
          <div
            className="flex items-start gap-2 sm:gap-3 flex-1 cursor-pointer min-w-0"
            onClick={() => !disabled && childConcepts.length > 0 && setIsExpanded(!isExpanded)}
          >
            {childConcepts.length > 0 && (
              <button 
                className="flex-shrink-0 mt-1 text-gray-500 hover:text-gray-800 hover:bg-gray-100 rounded-lg p-1.5 transition-all duration-200 disabled:opacity-50"
                disabled={disabled}
              >
                <motion.div
                  initial={false}
                  animate={{ rotate: isExpanded ? 0 : -90 }}
                  transition={{ duration: 0.2 }}
                >
                  <FiChevronDown size={18} className="hidden sm:block" />
                  <FiChevronDown size={16} className="sm:hidden" />
                </motion.div>
              </button>
            )}

            <div className="flex-1 min-w-0">
              <h5 className="font-semibold text-gray-900 text-sm sm:text-base mb-1 break-words">
                {concept.title}
              </h5>
              {concept.description && (
                <p className="text-xs sm:text-sm text-gray-600 mt-1 line-clamp-2">
                  {concept.description}
                </p>
              )}
              
              {hasContent && (
                <div className="mt-2 sm:mt-3">
                  <ContentPreview content={concept.content} />
                </div>
              )}

              {childConcepts.length > 0 && (
                <div className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 bg-gray-100 rounded-full">
                  <span className="text-xs font-medium text-gray-700">
                    {childConcepts.length} nested concept{childConcepts.length !== 1 ? 's' : ''}
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="flex sm:flex-row flex-col items-center gap-1 sm:gap-1.5 flex-shrink-0">
            {hasContent && onView && (
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={(e) => {
                  e.stopPropagation();
                  !disabled && onView(concept);
                }}
                className="p-2 sm:p-2.5 text-gray-700 hover:text-black hover:bg-gray-100 rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                title="View content"
                disabled={disabled}
              >
                <FiEye size={16} className="sm:w-[18px] sm:h-[18px]" />
              </motion.button>
            )}

            {isMainConcept && (
              <motion.button
                whileHover={!disabled && !isDownloadingPdf ? { scale: 1.05 } : {}}
                whileTap={!disabled && !isDownloadingPdf ? { scale: 0.95 } : {}}
                onClick={handleDownloadPdf}
                type="button"
                className="p-2 sm:p-2.5 text-indigo-700 hover:text-white hover:bg-indigo-600 bg-indigo-50 border border-indigo-200 hover:border-indigo-600 rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                title="Download Concept Roadmap PDF (includes all nested concepts)"
                aria-label="Download Concept Roadmap PDF"
                disabled={disabled || isDownloadingPdf}
              >
                {isDownloadingPdf ? (
                  <FiLoader size={16} className="sm:w-[18px] sm:h-[18px] animate-spin" />
                ) : (
                  <FiDownload size={16} className="sm:w-[18px] sm:h-[18px]" />
                )}
              </motion.button>
            )}
            
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={(e) => {
                e.stopPropagation();
                !disabled && onAddConcept(concept.id, level + 1);
              }}
              className="p-2 sm:p-2.5 text-gray-700 hover:text-black hover:bg-gray-100 rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              title="Add nested concept"
              disabled={disabled}
            >
              <FiPlus size={16} className="sm:w-[18px] sm:h-[18px]" />
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={(e) => {
                e.stopPropagation();
                !disabled && onEdit(concept);
              }}
              className="p-2 sm:p-2.5 text-gray-700 hover:text-black hover:bg-gray-100 rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={disabled}
              title="Edit concept"
            >
              <FiEdit2 size={14} className="sm:w-4 sm:h-4" />
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={(e) => {
                e.stopPropagation();
                if (!disabled && window.confirm('Delete this concept and all nested concepts?')) {
                  onDelete(concept.id);
                }
              }}
              className="p-2 sm:p-2.5 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={disabled}
              title="Delete concept"
            >
              <FiTrash2 size={14} className="sm:w-4 sm:h-4" />
            </motion.button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {isExpanded && childConcepts.length > 0 && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="overflow-hidden border-t border-gray-100"
          >
            <div className="p-2 sm:p-4 space-y-2 sm:space-y-3 bg-gradient-to-b from-gray-50 to-white">
              {childLoading ? (
                <div className="flex justify-center items-center py-8">
                  <div className="relative">
                    <div className="animate-spin rounded-full h-8 w-8 border-2 border-gray-300 border-t-gray-700"></div>
                    <div className="absolute inset-0 rounded-full border-2 border-transparent"></div>
                  </div>
                </div>
              ) : (
                childConcepts.map((childConcept) => (
                  <div
                    key={childConcept.id}
                    ref={(el) => registerConcept && registerConcept(childConcept.id, el)}
                    className={`transition-all duration-500 ${
                      activeConceptId === childConcept.id
                        ? 'ring-4 ring-gray-900/20 rounded-xl'
                        : ''
                    }`}
                  >
                    <ConceptCard
                      concept={childConcept}
                      level={level + 1}
                      onEdit={onEdit}
                      onDelete={onDelete}
                      onAddConcept={onAddConcept}
                      onView={onView}
                      registerConcept={registerConcept}
                      activeConceptId={activeConceptId}
                      allConcepts={allConcepts}
                      disabled={disabled}
                    />
                  </div>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default ConceptCard;