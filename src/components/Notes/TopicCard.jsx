import { deletionConfirmationWarning } from '../../utils/backendDeletion';
import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  FiEdit2,
  FiTrash2,
  FiChevronDown,
  FiLayers,
  FiCheck,
  FiClock,
  FiPlayCircle,
  FiCheckCircle,
  FiPlus,
} from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';
import { useConcepts } from '../../hooks/useConcepts';
import { useConceptNavigation } from '../../hooks/useConceptNavigation';
import ConceptCard from './ConceptCard';
import ConceptTreeSidebar from './ConceptTreeSidebar';
import TopicPlanControl from '../Study/TopicPlanControl';
import { useWorkspace } from '../../context/useWorkspace';
import { sortWorkspaceItems } from '../../utils/workspaceFeatures';

const PremiumInlineStatusDropdown = ({ value, onChange, disabled = false, onClick }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  const statusOptions = [
    {
      value: 'not-started',
      label: 'Not Started',
      shortLabel: 'Not Started',
      icon: FiClock,
      pillClass: 'bg-slate-100 text-slate-700 border-slate-200 hover:border-slate-300',
      dotClass: 'bg-slate-400',
    },
    {
      value: 'in-progress',
      label: 'In Progress',
      shortLabel: 'In Progress',
      icon: FiPlayCircle,
      pillClass: 'bg-amber-50 text-amber-800 border-amber-200/90 hover:border-amber-300',
      dotClass: 'bg-amber-500',
    },
    {
      value: 'completed',
      label: 'Completed',
      shortLabel: 'Completed',
      icon: FiCheckCircle,
      pillClass: 'bg-emerald-50 text-emerald-800 border-emerald-200/90 hover:border-emerald-300',
      dotClass: 'bg-emerald-500',
    },
  ];

  const selectedOption = statusOptions.find((opt) => opt.value === value) || statusOptions[0];
  const SelectedIcon = selectedOption.icon;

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

  const handleToggle = (e) => {
    e.stopPropagation();
    if (onClick) onClick(e);
    if (!disabled) {
      setIsOpen(!isOpen);
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={handleToggle}
        disabled={disabled}
        className={`inline-flex items-center justify-center gap-1.5 h-7 sm:h-8 px-2.5 rounded-lg text-[11px] sm:text-xs font-medium border transition-colors ${
          selectedOption.pillClass
        } ${isOpen ? 'ring-2 ring-slate-900/10' : ''} ${
          disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
        }`}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
      >
        <SelectedIcon size={12} className="flex-shrink-0" />
        <span className="truncate">{selectedOption.shortLabel}</span>
        <motion.div
          initial={false}
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.15 }}
        >
          <FiChevronDown className="flex-shrink-0 opacity-70" size={13} />
        </motion.div>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.15 }}
            className="absolute top-full right-0 mt-1.5 z-50 min-w-[156px]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-white border border-slate-200 rounded-lg shadow-lg overflow-hidden py-1">
              {statusOptions.map((option) => {
                const isSelected = option.value === value;
                const OptionIcon = option.icon;

                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => handleSelect(option.value)}
                    className={`w-full flex items-center justify-between gap-2 px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                    role="option"
                    aria-selected={isSelected}
                  >
                    <div className="flex items-center gap-2 flex-1 min-w-0">
                      <span
                        className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${
                          isSelected ? 'bg-white' : option.dotClass
                        }`}
                      />
                      <OptionIcon
                        className={isSelected ? 'text-white' : 'text-slate-400'}
                        size={13}
                      />
                      <span className="truncate">{option.label}</span>
                    </div>
                    {isSelected && <FiCheck className="flex-shrink-0" size={13} />}
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const TopicCard = ({
  subject = null,
  topic,
  navigationTarget,
  onEdit,
  onDelete,
  onUpdateStatus,
  onAddConcept,
  onAddNestedConcept,
  onDeleteConcept,
  onEditConcept,
  onViewConcept,
  disabled = false,
}) => {
  const { data: workspaceData, sort, recordRecent } = useWorkspace();
  const [isExpanded, setIsExpanded] = useState(false);
  const cardRef = useRef(null);
  const pendingConcept = useRef(null);
  const pendingScrollTimer = useRef(null);
  const [sidebarVisible, setSidebarVisible] = useState(false);
  const [activeConceptId, setActiveConceptId] = useState(null);
  const [isMobile, setIsMobile] = useState(false);

  const hasWorkspaceConcepts = Array.isArray(workspaceData?.concepts);
  const shouldSubscribeConcepts = isExpanded || Boolean(navigationTarget) || !hasWorkspaceConcepts;

  const { concepts: rawConcepts, loading: conceptsLoading } = useConcepts(
    shouldSubscribeConcepts ? topic.id : null,
    'topic',
    true
  );
  const concepts = useMemo(() => sortWorkspaceItems(rawConcepts, sort), [rawConcepts, sort]);

  const collapsedConceptCount = useMemo(() => {
    if (!hasWorkspaceConcepts) return 0;
    const allMeta = workspaceData.concepts;
    const byId = new Map(allMeta.map((item) => [item.id, item]));
    let count = 0;
    for (let i = 0; i < allMeta.length; i++) {
      const item = allMeta[i];
      if (item.topicId === topic.id || (item.parentType === 'topic' && item.parentId === topic.id)) {
        count += 1;
        continue;
      }
      if (!item.topicId && item.parentType === 'concept') {
        const visited = new Set([item.id]);
        let cursor = byId.get(item.parentId);
        while (cursor && !visited.has(cursor.id)) {
          if (cursor.topicId === topic.id || (cursor.parentType === 'topic' && cursor.parentId === topic.id)) {
            count += 1;
            break;
          }
          visited.add(cursor.id);
          cursor = cursor.parentType === 'concept' ? byId.get(cursor.parentId) : null;
        }
      }
    }
    return count;
  }, [hasWorkspaceConcepts, workspaceData?.concepts, topic.id]);

  const displayedConceptCount =
    shouldSubscribeConcepts && !conceptsLoading ? concepts.length : collapsedConceptCount;
  const { registerConcept, scrollToConcept } = useConceptNavigation(activeConceptId);

  useEffect(() => {
    const checkMobile = () => {
      const mobile = window.innerWidth < 1024;
      setIsMobile(mobile);

      if (!mobile && isExpanded && concepts.length > 0) {
        setSidebarVisible(true);
      } else if (mobile) {
        setSidebarVisible(false);
      }
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, [isExpanded, concepts.length]);

  const registerNavigableConcept = useCallback((conceptId, element) => {
    registerConcept(conceptId, element);
    if (element && pendingConcept.current === conceptId) {
      window.clearTimeout(pendingScrollTimer.current);
      pendingScrollTimer.current = window.setTimeout(() => {
        if (pendingConcept.current === conceptId && scrollToConcept(conceptId)) pendingConcept.current = null;
      }, 250);
    }
  }, [registerConcept, scrollToConcept]);

  useEffect(() => {
    if (!navigationTarget) return undefined;
    setIsExpanded(true);
    setActiveConceptId(navigationTarget.conceptId || null);
    pendingConcept.current = navigationTarget.conceptId || null;
    const timer = window.setTimeout(() => {
      if (navigationTarget.conceptId) {
        if (scrollToConcept(navigationTarget.conceptId)) pendingConcept.current = null;
      } else {
        cardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 350);
    return () => { window.clearTimeout(timer); window.clearTimeout(pendingScrollTimer.current); pendingConcept.current = null; };
  }, [navigationTarget, scrollToConcept]);

  const handleConceptSelect = (conceptId) => {
    setActiveConceptId(conceptId);
    const concept = concepts.find((item) => item.id === conceptId);
    if (concept) recordRecent(subject, topic, concept);
    scrollToConcept(conceptId);

    if (isMobile) {
      setSidebarVisible(false);
    }
  };

  const handleStatusChange = (newStatus) => {
    if (!disabled) {
      onUpdateStatus(topic.id, newStatus);
    }
  };

  return (
    <div ref={cardRef}
      className={`@container/topic group min-w-0 bg-white rounded-xl border transition-all duration-200 ${
        isExpanded
          ? 'border-slate-300 shadow-sm'
          : 'border-slate-200/90 hover:border-slate-300 shadow-2xs'
      }`}
    >
      <div className="p-3.5 sm:p-4">
        <div className="flex min-w-0 flex-col items-stretch gap-3 @xl/topic:flex-row @xl/topic:items-start @xl/topic:justify-between">
          <div
            className="flex items-start gap-2.5 flex-1 cursor-pointer min-w-0"
            onClick={() => { if (!disabled) { if (!isExpanded) recordRecent(subject, topic); setIsExpanded(!isExpanded); } }}
          >
            <button
              type="button"
              className={`flex-shrink-0 w-7 h-7 mt-0.5 flex items-center justify-center rounded-md transition-colors disabled:opacity-50 cursor-pointer ${
                isExpanded
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100 border border-slate-200/70'
              }`}
              disabled={disabled}
              title={isExpanded ? 'Collapse topic' : 'Expand topic'}
            >
              <motion.div
                initial={false}
                animate={{ rotate: isExpanded ? 0 : -90 }}
                transition={{ duration: 0.15 }}
              >
                <FiChevronDown size={15} strokeWidth={2.2} />
              </motion.div>
            </button>

            <div className="flex-1 min-w-0">
              <h4 className="text-sm sm:text-[15px] font-semibold text-slate-900 tracking-tight [overflow-wrap:anywhere] leading-snug">
                {topic.title}
              </h4>
              {topic.description && (
                <p className="text-xs sm:text-[13px] text-slate-500 mt-0.5 line-clamp-2 [overflow-wrap:anywhere] leading-relaxed">
                  {topic.description}
                </p>
              )}
            </div>
          </div>

          <div className="flex max-w-full flex-wrap items-center justify-end gap-2 border-t border-slate-100 pt-2 @xl/topic:shrink-0 @xl/topic:border-0 @xl/topic:pt-0">
            <PremiumInlineStatusDropdown
              value={topic.status}
              onChange={handleStatusChange}
              disabled={disabled}
              onClick={(e) => e.stopPropagation()}
            />

            <div className="flex items-center gap-0.5">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  !disabled && onEdit(topic);
                }}
                type="button"
                className="w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors disabled:opacity-50 cursor-pointer"
                disabled={disabled}
                title="Edit topic"
              >
                <FiEdit2 size={14} />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  if (!disabled && window.confirm(`Delete this topic and all concepts? This cannot be undone. ${deletionConfirmationWarning}`)) {
                    onDelete(topic.id);
                  }
                }}
                type="button"
                className="w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors disabled:opacity-50 cursor-pointer"
                disabled={disabled}
                title="Delete topic"
              >
                <FiTrash2 size={14} />
              </button>
            </div>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-slate-100">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-slate-50 text-slate-600 rounded-md text-xs font-medium border border-slate-200/80 tabular-nums">
              <FiLayers className="text-slate-400" size={12} />
              <span>
                {displayedConceptCount} Concept{displayedConceptCount !== 1 ? 's' : ''}
              </span>
            </span>
          </div>

          <button
            onClick={(e) => {
              e.stopPropagation();
              !disabled && onAddConcept(topic.id);
            }}
            type="button"
            className="inline-flex min-h-11 items-center justify-center gap-1.5 text-sm text-slate-700 hover:text-slate-900 font-medium px-3 rounded-lg hover:bg-slate-100 transition-colors disabled:opacity-50 cursor-pointer"
            disabled={disabled}
          >
            <FiPlus size={13} />
            <span>Add Concept</span>
          </button>
        </div>
        <TopicPlanControl topic={topic} disabled={disabled} />
      </div>

      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: 'easeInOut' }}
            className="border-t border-slate-200/80 overflow-hidden rounded-b-xl"
          >
            <div className="flex flex-col lg:flex-row relative">
              {concepts.length > 0 && (
                <ConceptTreeSidebar
                  concepts={concepts}
                  topicTitle={topic.title}
                  activeConceptId={activeConceptId}
                  onConceptSelect={handleConceptSelect}
                  isVisible={sidebarVisible}
                  onToggle={() => setSidebarVisible(!sidebarVisible)}
                  isMobile={isMobile}
                />
              )}

              <div
                className={`flex-1 min-w-0 p-3 sm:p-4 ${
                  !sidebarVisible && concepts.length > 0 ? 'lg:pl-11' : ''
                } space-y-2.5 bg-[#FAFAFA] min-h-[220px] sm:min-h-[320px]`}
              >
                {conceptsLoading ? (
                  <div className="text-center py-10">
                    <div className="animate-spin rounded-full h-6 w-6 border-2 border-slate-200 border-t-slate-900 mx-auto mb-2.5" />
                    <p className="text-xs sm:text-sm text-slate-500 font-medium">
                      Loading concepts...
                    </p>
                  </div>
                ) : concepts.length > 0 ? (
                  <AnimatePresence mode="popLayout">
                    {concepts
                      .filter((concept) => concept.parentType === 'topic')
                      .map((concept, index) => (
                        <motion.div
                          key={concept.id}
                          ref={(el) => registerNavigableConcept(concept.id, el)}
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -8 }}
                          transition={{ delay: index * 0.03 }}
                          className={`transition-all duration-300 ${
                            activeConceptId === concept.id
                              ? 'ring-2 ring-slate-900/20 rounded-xl'
                              : ''
                          }`}
                        >
                          <ConceptCard
                            subject={subject}
                            topic={topic}
                            concept={concept}
                            level={concept.level || 2}
                            onEdit={onEditConcept}
                            onDelete={onDeleteConcept}
                            onAddConcept={onAddNestedConcept}
                            onView={onViewConcept}
                            registerConcept={registerNavigableConcept}
                            activeConceptId={activeConceptId}
                            allConcepts={concepts}
                            disabled={disabled}
                          />
                        </motion.div>
                      ))}
                  </AnimatePresence>
                ) : (
                  <div className="text-center py-10">
                    <div className="w-11 h-11 mx-auto mb-3 rounded-xl bg-white border border-slate-200/80 flex items-center justify-center shadow-2xs">
                      <FiLayers className="text-slate-400" size={18} />
                    </div>
                    <p className="text-sm font-semibold text-slate-900 mb-1">
                      No concepts yet
                    </p>
                    <p className="text-xs text-slate-500 mb-4">
                      Add your first main concept inside this topic
                    </p>
                    <button
                      onClick={() => onAddConcept(topic.id)}
                      type="button"
                      className="h-8 px-3.5 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors text-xs font-medium shadow-2xs disabled:opacity-50 cursor-pointer"
                      disabled={disabled}
                    >
                      Create First Concept
                    </button>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default TopicCard;
