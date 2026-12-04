import { deletionConfirmationWarning } from '../../utils/backendDeletion';
import { useState, useEffect, useMemo } from 'react';
import {
  FiEdit2,
  FiTrash2,
  FiChevronDown,
  FiEye,
  FiPlus,
  FiDownload,
  FiLoader,
  FiGitBranch,
  FiBookmark,
} from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { useConcepts } from '../../hooks/useConcepts';
import { downloadConceptRoadmapPdf } from '../../utils/fileUtils';
import ContentPreview from './ContentPreview';
import ConceptStudyTools from '../Study/ConceptStudyTools';
import { useWorkspace } from '../../context/useWorkspace';
import { sortWorkspaceItems } from '../../utils/workspaceFeatures';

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
  allConcepts = null,
  disabled = false,
}) => {
  const { data, sort, recordRecent, toggleBookmark, pendingBookmarks } = useWorkspace();
  const [isExpanded, setIsExpanded] = useState(false);
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);

  const hasSharedPool = Array.isArray(allConcepts);
  const needsFallbackListener = useMemo(() => {
    if (!hasSharedPool) return true;
    if (!Array.isArray(data?.concepts)) return false;
    const pooledIds = new Set(allConcepts.map((item) => item.id));
    return data.concepts.some(
      (item) => item.parentType === 'concept' && item.parentId === concept.id && !pooledIds.has(item.id)
    );
  }, [hasSharedPool, allConcepts, data?.concepts, concept.id]);

  const { concepts: fetchedChildren, loading: fetchedChildLoading } = useConcepts(
    needsFallbackListener ? concept.id : null,
    'concept'
  );

  const rawChildren = useMemo(() => {
    if (!hasSharedPool) return fetchedChildren;
    const pooledChildren = allConcepts.filter(
      (item) => item.parentType === 'concept' && item.parentId === concept.id
    );
    if (!needsFallbackListener || fetchedChildren.length === 0) return pooledChildren;
    const merged = new Map(pooledChildren.map((item) => [item.id, item]));
    fetchedChildren.forEach((item) => merged.set(item.id, item));
    return Array.from(merged.values());
  }, [hasSharedPool, allConcepts, concept.id, needsFallbackListener, fetchedChildren]);

  const childLoading = needsFallbackListener ? fetchedChildLoading : false;
  const childConcepts = useMemo(() => sortWorkspaceItems(rawChildren, sort), [rawChildren, sort]);
  const bookmark = data.concepts?.find((item) => item.id === concept.id)?.isBookmarked ?? concept.isBookmarked ?? false;

  const isMainConcept = level === 2 && concept.parentType !== 'concept';

  const handleDownloadPdf = async (e) => {
    e.stopPropagation();
    if (disabled || isDownloadingPdf) return;

    setIsDownloadingPdf(true);
    const toastId = toast.loading('Generating Concept Roadmap PDF...');
    try {
      const mergedPool = [...(allConcepts || []), ...childConcepts];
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
    if (!activeConceptId || activeConceptId === concept.id || !allConcepts || allConcepts.length === 0) {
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

  const leftBarColors = [
    'bg-slate-900',
    'bg-slate-600',
    'bg-slate-400',
    'bg-slate-300',
  ];
  const barColor = leftBarColors[(level - 2) % leftBarColors.length];

  const hasContent =
    concept.content &&
    (concept.content.content ||
      (concept.content.images && concept.content.images.length > 0) ||
      (concept.content.files && concept.content.files.length > 0) ||
      (concept.content.links && concept.content.links.length > 0) ||
      (concept.content.codeSnippets && concept.content.codeSnippets.length > 0));

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.18 }}
      className={`@container/concept group relative min-w-0 rounded-xl border border-slate-200/90 hover:border-slate-300 shadow-2xs hover:shadow-xs transition-all duration-200 overflow-hidden ${
        isMainConcept ? 'bg-white' : 'bg-white/95'
      }`}
    >
      <div className={`absolute left-0 top-0 bottom-0 w-1 ${barColor}`} />

      <div className="p-3 sm:p-4 pl-4 sm:pl-5">
        <div className="flex min-w-0 flex-col items-stretch gap-3 @xl/concept:flex-row @xl/concept:items-start @xl/concept:justify-between">
          <div
            className={`flex items-start gap-2.5 flex-1 min-w-0 ${
              childConcepts.length > 0 ? 'cursor-pointer' : ''
            }`}
            onClick={() => { if (!disabled) { recordRecent(subject, topic, concept); if (childConcepts.length > 0) setIsExpanded(!isExpanded); } }}
          >
            {childConcepts.length > 0 && (
              <button
                type="button"
                className={`flex-shrink-0 mt-0.5 w-6 h-6 flex items-center justify-center rounded-md transition-colors disabled:opacity-50 cursor-pointer ${
                  isExpanded
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100 border border-slate-200/70'
                }`}
                disabled={disabled}
                title={isExpanded ? 'Collapse nested concepts' : 'Expand nested concepts'}
              >
                <motion.div
                  initial={false}
                  animate={{ rotate: isExpanded ? 0 : -90 }}
                  transition={{ duration: 0.15 }}
                >
                  <FiChevronDown size={14} strokeWidth={2.2} />
                </motion.div>
              </button>
            )}

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h5 className="min-w-0 max-w-full font-semibold text-slate-900 text-sm sm:text-[15px] tracking-tight [overflow-wrap:anywhere] leading-snug">
                  {concept.title}
                </h5>
                <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-slate-100 text-slate-600 border border-slate-200/70 tabular-nums">
                  {isMainConcept ? 'Main' : `L${level - 1}`}
                </span>
              </div>

              {concept.description && (
                <p className="text-xs sm:text-[13px] text-slate-500 mt-1 line-clamp-2 [overflow-wrap:anywhere] leading-relaxed">
                  {concept.description}
                </p>
              )}

              {(hasContent || childConcepts.length > 0) && (
                <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                  {hasContent && <ContentPreview content={concept.content} />}

                  {childConcepts.length > 0 && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-slate-100 text-slate-600 border border-slate-200/80 rounded-md text-[11px] font-medium tabular-nums">
                      <FiGitBranch size={11} className="text-slate-400" />
                      <span>
                        {childConcepts.length} nested
                      </span>
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="flex max-w-full flex-wrap items-center justify-end gap-1 border-t border-slate-100 pt-2 @xl/concept:shrink-0 @xl/concept:border-0 @xl/concept:pt-0">
            <button type="button" onClick={(event) => { event.stopPropagation(); toggleBookmark(concept); }} disabled={disabled || !!pendingBookmarks[concept.id]} aria-pressed={bookmark} aria-label={`${bookmark ? 'Remove bookmark from' : 'Bookmark'} ${concept.title}`} title={bookmark ? 'Remove bookmark' : 'Bookmark concept'} className="w-8 h-8 flex items-center justify-center rounded-md text-slate-600 hover:bg-slate-100 disabled:opacity-50"><FiBookmark size={15} fill={bookmark ? 'currentColor' : 'none'} /></button>
            {hasContent && onView && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  !disabled && onView(concept);
                }}
                className="w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-transparent hover:border-slate-200/80 rounded-md transition-colors disabled:opacity-50 cursor-pointer"
                title="Read concept notes"
                disabled={disabled}
              >
                <FiEye size={15} />
              </button>
            )}

            {isMainConcept && (
              <button
                onClick={handleDownloadPdf}
                type="button"
                className="h-7 sm:h-8 px-2 sm:px-2.5 inline-flex items-center gap-1 text-[11px] font-medium text-slate-700 hover:text-white hover:bg-slate-900 bg-slate-50 border border-slate-200/90 hover:border-slate-900 rounded-md transition-colors disabled:opacity-50 cursor-pointer"
                title="Download Concept Roadmap PDF (includes all nested concepts)"
                aria-label="Download Concept Roadmap PDF"
                disabled={disabled || isDownloadingPdf}
              >
                {isDownloadingPdf ? (
                  <FiLoader size={13} className="animate-spin" />
                ) : (
                  <FiDownload size={13} />
                )}
                <span className="hidden sm:inline">PDF</span>
              </button>
            )}

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                !disabled && onAddConcept(concept.id, level + 1);
              }}
              className="w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors disabled:opacity-50 cursor-pointer"
              title="Add nested concept"
              disabled={disabled}
            >
              <FiPlus size={15} />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                !disabled && onEdit(concept);
              }}
              className="w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors disabled:opacity-50 cursor-pointer"
              disabled={disabled}
              title="Edit concept"
            >
              <FiEdit2 size={14} />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                if (!disabled && window.confirm(`Delete this concept and all nested concepts? This cannot be undone. ${deletionConfirmationWarning}`)) {
                  onDelete(concept.id);
                }
              }}
              className="w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors disabled:opacity-50 cursor-pointer"
              disabled={disabled}
              title="Delete concept"
            >
              <FiTrash2 size={14} />
            </button>
          </div>
        </div>
        <ConceptStudyTools concept={concept} subject={subject} topic={topic} disabled={disabled} />
      </div>

      <AnimatePresence>
        {isExpanded && childConcepts.length > 0 && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: 'easeInOut' }}
            className="overflow-hidden border-t border-slate-100 bg-slate-50/60"
          >
            <div className="p-2 sm:p-3.5 sm:pl-6">
              <div className="border-l border-slate-200 pl-1.5 sm:pl-4 space-y-2.5">
                {childLoading ? (
                  <div className="flex justify-center items-center py-6">
                    <div className="animate-spin rounded-full h-5 w-5 border-2 border-slate-200 border-t-slate-900" />
                  </div>
                ) : (
                  childConcepts.map((childConcept) => (
                    <div
                      key={childConcept.id}
                      ref={(el) => registerConcept && registerConcept(childConcept.id, el)}
                      className={`relative transition-all duration-300 ${
                        activeConceptId === childConcept.id
                          ? 'ring-2 ring-slate-900/20 rounded-xl'
                          : ''
                      }`}
                    >
                      <span className="hidden sm:block absolute -left-4 top-5 w-4 border-t border-slate-200 pointer-events-none" />
                      <ConceptCard
                        subject={subject}
                        topic={topic}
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
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default ConceptCard;
