import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  FiArrowUp,
  FiCalendar,
  FiCheck,
  FiChevronDown,
  FiClock,
  FiLayers,
  FiSliders,
} from 'react-icons/fi';
import { useWorkspace } from '../../context/useWorkspace';

const SORT_ITEMS = [
  { value: 'default', label: 'Default order', Icon: FiLayers },
  { value: 'name', label: 'Name A–Z', Icon: FiArrowUp },
  { value: 'updated', label: 'Recently updated', Icon: FiClock },
  { value: 'created', label: 'Recently created', Icon: FiCalendar },
];

export default function SortSelect({ align = 'left', fullWidth = false, disabled = false }) {
  const { sort, setSort } = useWorkspace();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  const selectedOption = SORT_ITEMS.find((opt) => opt.value === sort) || SORT_ITEMS[0];
  const SelectedIcon = selectedOption.Icon;

  useEffect(() => {
    if (!isOpen) return undefined;

    const handlePointerDownOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDownOutside);
    document.addEventListener('touchstart', handlePointerDownOutside, { passive: true });
    document.addEventListener('keydown', handleEscape, true);

    return () => {
      document.removeEventListener('mousedown', handlePointerDownOutside);
      document.removeEventListener('touchstart', handlePointerDownOutside);
      document.removeEventListener('keydown', handleEscape, true);
    };
  }, [isOpen]);

  const handleSelect = (nextSort) => {
    setSort(nextSort);
    setIsOpen(false);
  };

  const menuPositionClasses = fullWidth
    ? 'left-0 right-0 w-full'
    : align === 'right'
    ? 'right-0 w-full min-w-[184px] max-w-[calc(100vw-2rem)]'
    : 'left-0 w-full min-w-[184px] max-w-[calc(100vw-2rem)]';

  return (
    <div
      ref={dropdownRef}
      className={`relative min-w-0 ${fullWidth ? 'w-full' : 'flex-1 sm:flex-initial'}`}
    >
      <button
        type="button"
        onClick={() => !disabled && setIsOpen((prev) => !prev)}
        disabled={disabled}
        aria-label="Sort workspace"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        className={`h-10 min-w-0 flex items-center justify-between gap-2.5 px-3 border rounded-lg transition-colors font-medium text-xs sm:text-sm ${
          fullWidth ? 'w-full' : 'w-full sm:w-auto sm:min-w-[184px]'
        } ${
          isOpen
            ? 'bg-white border-slate-900 ring-2 ring-slate-900/10 text-slate-900'
            : 'bg-white border-slate-200 hover:border-slate-300 text-slate-700 shadow-2xs'
        } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
      >
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <FiSliders className="flex-shrink-0 text-slate-400" size={14} />
          <SelectedIcon className="flex-shrink-0 text-slate-600" size={14} />
          <span className="truncate">{selectedOption.label}</span>
        </div>

        <motion.div
          initial={false}
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.15 }}
        >
          <FiChevronDown className="flex-shrink-0 text-slate-400" size={15} />
        </motion.div>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.15 }}
            className={`absolute top-full z-50 mt-1.5 ${menuPositionClasses}`}
          >
            <div
              role="listbox"
              aria-label="Sort options"
              className="bg-white border border-slate-200 rounded-lg shadow-lg overflow-hidden py-1"
            >
              {SORT_ITEMS.map((option) => {
                const isSelected = option.value === sort;
                const OptionIcon = option.Icon;

                return (
                  <button
                    type="button"
                    key={option.value}
                    onClick={() => handleSelect(option.value)}
                    role="option"
                    aria-selected={isSelected}
                    className={`w-full flex items-center justify-between gap-2.5 px-3 py-2 text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    <div className="flex items-center gap-2 flex-1 min-w-0">
                      <OptionIcon
                        size={14}
                        className={isSelected ? 'text-white' : 'text-slate-400'}
                      />
                      <span className="truncate">{option.label}</span>
                    </div>
                    {isSelected && <FiCheck className="flex-shrink-0" size={14} />}
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
