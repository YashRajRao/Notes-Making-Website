

import { useState, useEffect, useRef } from 'react';
import { FiEdit2, FiTrash2, FiChevronDown, FiChevronRight, FiLayers, FiCheck, FiClock, FiPlayCircle, FiCheckCircle } from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';
import { useConcepts } from '../../hooks/useConcepts';
import { useConceptNavigation } from '../../hooks/useConceptNavigation';
import ConceptCard from './ConceptCard';
import ConceptTreeSidebar from './ConceptTreeSidebar';

// ==================== PREMIUM INLINE STATUS DROPDOWN COMPONENT ====================
const PremiumInlineStatusDropdown = ({ value, onChange, disabled = false, onClick }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  const statusOptions = [
    { 
      value: 'not-started', 
      label: 'Not Started', 
      shortLabel: 'Not Started',
      icon: FiClock,
      color: 'from-gray-500 to-gray-600',
      bgColor: 'bg-gray-200',
      textColor: 'text-gray-700',
      borderColor: 'border-gray-300',
      emoji: '⏸️'
    },
    { 
      value: 'in-progress', 
      label: 'In Progress', 
      shortLabel: 'In Progress',
      icon: FiPlayCircle,
      color: 'from-gray-700 to-gray-900',
      bgColor: 'bg-gray-800',
      textColor: 'text-white',
      borderColor: 'border-gray-900',
      emoji: '▶️'
    },
    { 
      value: 'completed', 
      label: 'Completed', 
      shortLabel: 'Completed',
      icon: FiCheckCircle,
      color: 'from-black to-gray-900',
      bgColor: 'bg-black',
      textColor: 'text-white',
      borderColor: 'border-black',
      emoji: '✅'
    },
  ];

  const selectedOption = statusOptions.find(opt => opt.value === value) || statusOptions[0];
  const SelectedIcon = selectedOption.icon;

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

  const handleToggle = (e) => {
    e.stopPropagation();
    if (onClick) onClick(e);
    if (!disabled) {
      setIsOpen(!isOpen);
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Trigger Button */}
      <motion.button
        type="button"
        whileHover={!disabled ? { scale: 1.05 } : {}}
        whileTap={!disabled ? { scale: 0.95 } : {}}
        onClick={handleToggle}
        disabled={disabled}
        className={`
          flex items-center justify-center gap-1.5
          px-2 sm:px-3 py-1.5 sm:py-2
          rounded-lg sm:rounded-xl
          text-[10px] sm:text-xs font-bold
          border-2 transition-all duration-300
          ${selectedOption.bgColor} ${selectedOption.textColor} ${selectedOption.borderColor}
          ${isOpen ? 'ring-2 ring-offset-1 ring-gray-400' : ''}
          ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:shadow-md'}
          min-w-[90px] sm:min-w-[110px]
        `}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
      >
        <span className="hidden xs:inline text-xs sm:text-sm">{selectedOption.emoji}</span>
        <span className="truncate">{selectedOption.shortLabel}</span>
        <motion.div
          initial={false}
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.2 }}
        >
          <FiChevronDown 
            className="flex-shrink-0" 
            size={14}
            strokeWidth={3}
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
            transition={{ duration: 0.15, ease: 'easeOut' }}
            className="absolute top-full right-0 mt-1.5 sm:mt-2 z-50 min-w-[140px] sm:min-w-[160px]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-white  border-2 border-gray-200 rounded-lg sm:rounded-xl shadow-2xl overflow-hidden backdrop-blur-sm">
              <div className="p-1">
                {statusOptions.map((option, index) => {
                  const isSelected = option.value === value;
                  const OptionIcon = option.icon;
                  
                  return (
                    <motion.button
                      key={option.value}
                      type="button"
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.03 }}
                      whileHover={{ scale: 1.02, x: 2 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => handleSelect(option.value)}
                      className={`
                        w-full flex items-center justify-between gap-2
                        px-2.5 sm:px-3 py-2 sm:py-2.4
                        rounded-md sm:rounded-lg
                        transition-all duration-150
                        font-bold text-xs sm:text-sm
                        ${isSelected
                          ? 'bg-gradient-to-r ' + option.color + ' text-white shadow-md'
                          : 'text-gray-700 hover:bg-gray-50'
                        }
                      `}
                      role="option"
                      aria-selected={isSelected}
                    >
                      <div className="flex items-center gap-1.5 sm:gap-2 flex-1 min-w-0">
                        <OptionIcon 
                          className={isSelected ? 'text-white' : 'text-gray-500'} 
                          size={14}
                          strokeWidth={2.5}
                        />
                        <span className="text-xs sm:text-sm">{option.emoji}</span>
                        <span className="truncate text-xs sm:text-sm">{option.label}</span>
                      </div>

                      <AnimatePresence>
                        {isSelected && (
                          <motion.div
                            initial={{ scale: 0, rotate: -90 }}
                            animate={{ scale: 1, rotate: 0 }}
                            exit={{ scale: 0, rotate: 90 }}
                            transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                          >
                            <FiCheck 
                              className="flex-shrink-0" 
                              size={14} 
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

// ==================== TOPIC CARD COMPONENT ====================
const TopicCard = ({ 
  subject = null,
  topic, 
  onEdit, 
  onDelete, 
  onUpdateStatus, 
  onAddConcept,
  onAddNestedConcept,
  onDeleteConcept,
  onEditConcept,
  onViewConcept, 
  disabled = false 
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [sidebarVisible, setSidebarVisible] = useState(false);
  const [activeConceptId, setActiveConceptId] = useState(null);
  const [isMobile, setIsMobile] = useState(false);
  
  const { concepts, loading: conceptsLoading } = useConcepts(topic.id, 'topic', true);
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

  const handleConceptSelect = (conceptId) => {
    setActiveConceptId(conceptId);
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
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="group bg-white rounded-xl sm:rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 border-2 border-gray-200 hover:border-gray-300"
    >
      {/* Top Gradient Bar */}
      <div className="h-1 sm:h-1.5 rounded-t-[10px] sm:rounded-t-[14px] bg-gradient-to-r from-gray-400 via-gray-700 to-gray-400" />

      {/* Card Content */}
      <div className="p-3 sm:p-4 lg:p-5">
        <div className="flex items-start justify-between gap-2 sm:gap-3">
          {/* Left: Expand Button + Title */}
          <div
            className="flex items-start gap-2 sm:gap-3 flex-1 cursor-pointer min-w-0"
            onClick={() => !disabled && setIsExpanded(!isExpanded)}
          >
            <motion.button 
              type="button"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              className="flex-shrink-0 w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-all disabled:opacity-50"
              disabled={disabled}
              title={isExpanded ? 'Collapse' : 'Expand'}
            >
              <motion.div
                initial={false}
                animate={{ rotate: isExpanded ? 0 : -90 }}
                transition={{ duration: 0.2 }}
              >
                <FiChevronDown size={20} strokeWidth={2.5} />
              </motion.div>
            </motion.button>
            
            <div className="flex-1 min-w-0">
              <h4 className="text-sm sm:text-base lg:text-lg font-bold text-gray-900 group-hover:text-black transition-colors break-words">
                {topic.title}
              </h4>
              {topic.description && (
                <p className="text-xs sm:text-sm text-gray-600 mt-1 line-clamp-2 break-words">
                  {topic.description}
                </p>
              )}
            </div>
          </div>

          {/* Right: Status + Actions */}
          <div className="flex flex-col sm:flex-row items-end sm:items-start gap-1.5 sm:gap-2 flex-shrink-0">
            {/* Premium Status Dropdown */}
            <PremiumInlineStatusDropdown
              value={topic.status}
              onChange={handleStatusChange}
              disabled={disabled}
              onClick={(e) => e.stopPropagation()}
            />

            {/* Action Buttons */}
            <div className="flex items-center gap-1 sm:gap-1.5">
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={(e) => {
                  e.stopPropagation();
                  !disabled && onEdit(topic);
                }}
                type="button"
                className="w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center text-gray-600 hover:text-black hover:bg-gray-100 rounded-lg transition-all disabled:opacity-50"
                disabled={disabled}
                title="Edit topic"
              >
                <FiEdit2 size={16} strokeWidth={2.5} />
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={(e) => {
                  e.stopPropagation();
                  if (!disabled && window.confirm('Delete this topic and all concepts?')) {
                    onDelete(topic.id);
                  }
                }}
                type="button"
                className="w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all disabled:opacity-50"
                disabled={disabled}
                title="Delete topic"
              >
                <FiTrash2 size={16} strokeWidth={2.5} />
              </motion.button>
            </div>
          </div>
        </div>

        {/* Footer: Concept Count + Add Button */}
        <div className="mt-3 sm:mt-4 flex flex-col xs:flex-row xs:items-center gap-2 sm:gap-3 pt-3 sm:pt-4 border-t-2 border-gray-100">
          <div className="flex items-center gap-2">
            <FiLayers className="text-gray-500" size={16} strokeWidth={2.5} />
            <span className="px-2.5 sm:px-3 py-1 bg-gray-100 text-gray-900 rounded-lg text-xs sm:text-sm font-bold border border-gray-200">
              {concepts.length} Concept{concepts.length !== 1 ? 's' : ''}
            </span>
          </div>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={(e) => {
              e.stopPropagation();
              !disabled && onAddConcept(topic.id);
            }}
            type="button"
            className="text-xs sm:text-sm text-gray-700 hover:text-black font-bold hover:underline disabled:opacity-50 transition-colors underline-offset-2"
            disabled={disabled}
          >
            + Add Concept
          </motion.button>
        </div>
      </div>

      {/* Expanded Concepts Section */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
            className="border-t-2 border-gray-200 overflow-hidden rounded-b-xl sm:rounded-b-2xl"
          >
            <div className="flex flex-col lg:flex-row relative">
              {/* Concept Tree Sidebar */}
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

              {/* Concepts List */}
              <div className={`flex-1 min-w-0 p-3 sm:p-4 lg:p-5 ${!sidebarVisible && concepts.length > 0 ? 'lg:pl-12' : ''} space-y-2 sm:space-y-3 
                bg-gradient-to-br from-gray-50 to-white min-h-[260px] sm:min-h-[400px]`}>
                {conceptsLoading ? (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-center py-12"
                  >
                    <div className="relative mx-auto mb-4 w-12 h-12 sm:w-16 sm:h-16">
                      <div className="absolute inset-0 border-4 border-gray-200 rounded-full"></div>
                      <div className="absolute inset-0 border-4 border-gray-900 rounded-full border-t-transparent animate-spin"></div>
                    </div>
                    <p className="text-sm sm:text-base text-gray-600 font-semibold">Loading concepts...</p>
                  </motion.div>
                ) : concepts.length > 0 ? (
                  <AnimatePresence mode="popLayout">
                    {concepts
                      .filter(concept => concept.parentType === 'topic')
                      .map((concept, index) => (
                        <motion.div
                          key={concept.id}
                          ref={(el) => registerConcept(concept.id, el)}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -20 }}
                          transition={{ delay: index * 0.05 }}
                          className={`transition-all duration-500 ${
                            activeConceptId === concept.id 
                              ? 'ring-4 ring-gray-900/20 rounded-xl' 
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
                            registerConcept={registerConcept}
                            activeConceptId={activeConceptId}
                            allConcepts={concepts}
                            disabled={disabled}
                          />
                        </motion.div>
                      ))}
                  </AnimatePresence>
                ) : (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-center py-12"
                  >
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: 'spring', stiffness: 200, delay: 0.1 }}
                      className="w-20 h-20 mx-auto mb-4 rounded-full bg-gray-100 flex items-center justify-center"
                    >
                      <FiLayers className="text-gray-400" size={32} strokeWidth={2} />
                    </motion.div>
                    <p className="text-base sm:text-lg font-bold text-gray-900 mb-2">
                      No concepts yet
                    </p>
                    <p className="text-xs sm:text-sm text-gray-500 mb-6">
                      Click "+ Add Concept" to create your first one
                    </p>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => onAddConcept(topic.id)}
                      type="button"
                      className="px-6 py-3 bg-gradient-to-r from-gray-900 to-black text-white rounded-xl hover:from-black hover:to-gray-900 
                        transition-all font-bold shadow-lg hover:shadow-xl disabled:opacity-50"
                      disabled={disabled}
                    >
                      Create First Concept
                    </motion.button>
                  </motion.div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default TopicCard;