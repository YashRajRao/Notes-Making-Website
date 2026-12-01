
// import { useState, useEffect } from 'react';
// import { FiX, FiLoader, FiSave } from 'react-icons/fi';
// import { motion, AnimatePresence } from 'framer-motion';

// const TopicForm = ({ topic, onSubmit, onClose, isLoading = false }) => {
//   const [formData, setFormData] = useState({
//     title: '',
//     description: '',
//     status: 'not-started',
//   });

//   useEffect(() => {
//     if (topic) {
//       setFormData({
//         title: topic.title || '',
//         description: topic.description || '',
//         status: topic.status || 'not-started',
//       });
//     }
//   }, [topic]);

//   const handleSubmit = (e) => {
//     e.preventDefault();
//     if (formData.title.trim()) {
//       onSubmit(formData);
//     }
//   };

//   return (
//     <AnimatePresence>
//       <motion.div
//         initial={{ opacity: 0 }}
//         animate={{ opacity: 1 }}
//         exit={{ opacity: 0 }}
//         className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50"
//         onClick={onClose}
//       >
//         <motion.div
//           initial={{ scale: 0.95, opacity: 0, y: 20 }}
//           animate={{ scale: 1, opacity: 1, y: 0 }}
//           exit={{ scale: 0.95, opacity: 0, y: 20 }}
//           transition={{ type: 'spring', damping: 25 }}
//           className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden"
//           onClick={(e) => e.stopPropagation()}
//         >
//           {/* Header */}
//           <div className="flex justify-between items-center p-5 sm:p-6 border-b-2 border-gray-100 bg-gradient-to-r from-gray-50 to-gray-100">
//             <h2 className="text-xl sm:text-2xl font-bold text-gray-900 flex items-center gap-2">
//               {topic ? '✏️ Edit Topic' : '📑 Create Topic'}
//             </h2>
//             <button
//               onClick={onClose}
//               className="w-10 h-10 flex items-center justify-center text-gray-500 hover:text-gray-900 hover:bg-gray-200 rounded-xl transition-all disabled:opacity-50 active:scale-95"
//               disabled={isLoading}
//             >
//               <FiX size={22} />
//             </button>
//           </div>

//           {/* Form */}
//           <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-5">
//             {/* Title */}
//             <div>
//               <label className="block text-sm font-bold text-gray-900 mb-2">
//                 Topic Title <span className="text-red-600">*</span>
//               </label>
//               <input
//                 type="text"
//                 value={formData.title}
//                 onChange={(e) => setFormData({ ...formData, title: e.target.value })}
//                 className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-gray-900 focus:ring-4 focus:ring-gray-100 transition-all outline-none disabled:opacity-50"
//                 placeholder="e.g., Linear Equations, React Hooks"
//                 required
//                 disabled={isLoading}
//               />
//             </div>

//             {/* Description */}
//             <div>
//               <label className="block text-sm font-bold text-gray-900 mb-2">
//                 Description <span className="text-gray-400 font-normal">(Optional)</span>
//               </label>
//               <textarea
//                 value={formData.description}
//                 onChange={(e) => setFormData({ ...formData, description: e.target.value })}
//                 rows="3"
//                 className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-gray-900 focus:ring-4 focus:ring-gray-100 transition-all outline-none resize-none disabled:opacity-50"
//                 placeholder="Brief description about this topic..."
//                 disabled={isLoading}
//               />
//             </div>

//             {/* Status */}
//             <div>
//               <label className="block text-sm font-bold text-gray-900 mb-2">
//                 Status
//               </label>
//               <select
//                 value={formData.status}
//                 onChange={(e) => setFormData({ ...formData, status: e.target.value })}
//                 className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-gray-900 focus:ring-4 focus:ring-gray-100 transition-all outline-none bg-white disabled:opacity-50"
//                 disabled={isLoading}
//               >
//                 <option value="not-started">Not Started</option>
//                 <option value="in-progress">In Progress</option>
//                 <option value="completed">Completed</option>
//               </select>
//             </div>

//             {/* Actions */}
//             <div className="flex flex-col sm:flex-row gap-3 pt-4">
//               <button
//                 type="submit"
//                 disabled={isLoading || !formData.title.trim()}
//                 className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-gray-900 text-white rounded-xl hover:bg-black transition-all font-bold shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed active:scale-95"
//               >
//                 {isLoading ? (
//                   <>
//                     <FiLoader className="animate-spin" size={18} />
//                     {topic ? 'Updating...' : 'Creating...'}
//                   </>
//                 ) : (
//                   <>
//                     <FiSave size={18} />
//                     {topic ? 'Update Topic' : 'Create Topic'}
//                   </>
//                 )}
//               </button>
//               <button
//                 type="button"
//                 onClick={onClose}
//                 disabled={isLoading}
//                 className="px-6 py-3 bg-gray-200 text-gray-700 rounded-xl hover:bg-gray-300 transition-all font-bold disabled:opacity-50 active:scale-95"
//               >
//                 Cancel
//               </button>
//             </div>
//           </form>
//         </motion.div>
//       </motion.div>
//     </AnimatePresence>
//   );
// };

// export default TopicForm; 
import { useState, useEffect, useRef } from 'react';
import { FiX, FiLoader, FiSave, FiChevronDown, FiCheck, FiClock, FiPlayCircle, FiCheckCircle, FiEdit2, FiBook, FiAlertCircle } from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';

const PremiumStatusDropdown = ({ value, onChange, disabled = false }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  const statusOptions = [
    {
      value: 'not-started',
      label: 'Not Started',
      icon: FiClock,
      badgeBg: 'bg-slate-100',
      textColor: 'text-slate-600',
    },
    {
      value: 'in-progress',
      label: 'In Progress',
      icon: FiPlayCircle,
      badgeBg: 'bg-amber-50',
      textColor: 'text-amber-700',
    },
    {
      value: 'completed',
      label: 'Completed',
      icon: FiCheckCircle,
      badgeBg: 'bg-emerald-50',
      textColor: 'text-emerald-700',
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

  return (
    <div className="relative w-full" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => !disabled && setIsOpen(!isOpen)}
        disabled={disabled}
        className={`w-full h-10 flex items-center justify-between gap-2.5 px-3 border rounded-lg transition-colors font-medium text-xs sm:text-sm ${
          isOpen
            ? 'border-slate-900 ring-2 ring-slate-900/10 bg-white'
            : 'bg-white border-slate-200 hover:border-slate-300 shadow-2xs'
        } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
      >
        <div className="flex items-center gap-2.5 flex-1 min-w-0">
          <div className={`w-6 h-6 rounded-md flex items-center justify-center ${selectedOption.badgeBg}`}>
            <SelectedIcon className={selectedOption.textColor} size={14} />
          </div>
          <span className="text-slate-900 truncate">{selectedOption.label}</span>
        </div>

        <motion.div
          initial={false}
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.15 }}
        >
          <FiChevronDown className="flex-shrink-0 text-slate-400" size={16} />
        </motion.div>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.15 }}
            className="absolute top-full left-0 right-0 mt-1.5 z-50"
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
                    className={`w-full flex items-center justify-between gap-2.5 px-3 py-2 text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                    role="option"
                    aria-selected={isSelected}
                  >
                    <div className="flex items-center gap-2.5 flex-1 min-w-0">
                      <OptionIcon
                        className={isSelected ? 'text-white' : option.textColor}
                        size={14}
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
};

const TopicForm = ({ topic, onSubmit, onClose, isLoading = false }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    status: 'not-started',
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (topic) {
      setFormData({
        title: topic.title || '',
        description: topic.description || '',
        status: topic.status || 'not-started',
      });
    }
  }, [topic]);

  const validateForm = () => {
    const newErrors = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Topic title is required';
    } else if (formData.title.trim().length < 2) {
      newErrors.title = 'Title must be at least 2 characters';
    } else if (formData.title.trim().length > 500) {
      newErrors.title = 'Title must be less than 500 characters';
    }

    if (formData.description && formData.description.length > 5000) {
      newErrors.description = 'Description must be less than 5000 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (validateForm()) {
      onSubmit({
        ...formData,
        title: formData.title.trim(),
        description: formData.description?.trim() || '',
      });
    }
  };

  const handleTitleChange = (e) => {
    setFormData({ ...formData, title: e.target.value });
    if (errors.title) {
      setErrors({ ...errors, title: '' });
    }
  };

  const handleDescriptionChange = (e) => {
    setFormData({ ...formData, description: e.target.value });
    if (errors.description) {
      setErrors({ ...errors, description: '' });
    }
  };

  const handleStatusChange = (newStatus) => {
    setFormData({ ...formData, status: newStatus });
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-slate-900/45 backdrop-blur-xs flex items-center justify-center p-4 z-50"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.97, opacity: 0, y: 12 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.97, opacity: 0, y: 12 }}
          transition={{ duration: 0.18 }}
          className="relative bg-white rounded-2xl border border-slate-200 shadow-xl max-w-lg w-full max-h-[92dvh] overflow-y-auto"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="sticky top-0 z-10 flex justify-between items-center px-5 py-4 border-b border-slate-200/80 bg-white rounded-t-2xl">
            <h2 className="text-base sm:text-lg font-semibold text-slate-900 tracking-tight flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-lg bg-slate-100 border border-slate-200/80 flex items-center justify-center text-slate-700">
                {topic ? <FiEdit2 size={15} /> : <FiBook size={15} />}
              </span>
              <span>{topic ? 'Edit Topic' : 'Create Topic'}</span>
            </h2>
            <button
              onClick={onClose}
              className="w-8 h-8 flex items-center justify-center text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors disabled:opacity-50 cursor-pointer"
              disabled={isLoading}
              type="button"
            >
              <FiX size={18} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-5 space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Topic title <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={handleTitleChange}
                className={`w-full h-10 px-3 border ${
                  errors.title
                    ? 'border-red-400 focus:border-red-500 focus:ring-red-500/15 bg-red-50/40'
                    : 'border-slate-200 focus:border-slate-900 focus:ring-slate-900/10 bg-white'
                } rounded-lg focus:ring-2 transition-colors outline-none disabled:opacity-50 text-sm text-slate-900 placeholder-slate-400 shadow-2xs`}
                placeholder="e.g., Linear Equations, React Hooks, Photosynthesis"
                required
                disabled={isLoading}
                maxLength={500}
              />
              {errors.title && (
                <p className="mt-1.5 text-xs text-red-600 font-medium flex items-center gap-1">
                  <FiAlertCircle size={13} />
                  <span>{errors.title}</span>
                </p>
              )}
              <p className="mt-1 text-[11px] text-slate-400 tabular-nums">
                {formData.title.length}/500 characters
              </p>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Description <span className="text-slate-400 font-normal">(Optional)</span>
              </label>
              <textarea
                value={formData.description}
                onChange={handleDescriptionChange}
                rows="3"
                className={`w-full px-3 py-2.5 border ${
                  errors.description
                    ? 'border-red-400 focus:border-red-500 focus:ring-red-500/15 bg-red-50/40'
                    : 'border-slate-200 focus:border-slate-900 focus:ring-slate-900/10 bg-white'
                } rounded-lg focus:ring-2 transition-colors outline-none resize-none disabled:opacity-50 text-sm text-slate-900 placeholder-slate-400 shadow-2xs`}
                placeholder="Brief summary of key concepts or learning objectives..."
                disabled={isLoading}
                maxLength={5000}
              />
              {errors.description && (
                <p className="mt-1.5 text-xs text-red-600 font-medium flex items-center gap-1">
                  <FiAlertCircle size={13} />
                  <span>{errors.description}</span>
                </p>
              )}
              <p className="mt-1 text-[11px] text-slate-400 tabular-nums">
                {formData.description.length}/5000 characters
              </p>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Status
              </label>
              <PremiumStatusDropdown
                value={formData.status}
                onChange={handleStatusChange}
                disabled={isLoading}
              />
            </div>

            <div className="flex flex-col-reverse sm:flex-row justify-end gap-2.5 pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={onClose}
                disabled={isLoading}
                className="h-9 sm:h-10 px-4 bg-white border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors text-xs sm:text-sm font-medium disabled:opacity-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isLoading || !formData.title.trim()}
                className="flex-1 sm:flex-initial h-9 sm:h-10 px-5 flex items-center justify-center gap-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors text-xs sm:text-sm font-medium shadow-2xs disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                {isLoading ? (
                  <>
                    <FiLoader className="animate-spin" size={15} />
                    <span>{topic ? 'Updating...' : 'Creating...'}</span>
                  </>
                ) : (
                  <>
                    <FiSave size={15} />
                    <span>{topic ? 'Update Topic' : 'Create Topic'}</span>
                  </>
                )}
              </button>
            </div>
          </form>

          <AnimatePresence>
            {isLoading && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-white/85 backdrop-blur-xs flex items-center justify-center z-10"
              >
                <div className="text-center">
                  <div className="animate-spin rounded-full h-7 w-7 border-2 border-slate-200 border-t-slate-900 mx-auto mb-2.5" />
                  <p className="text-slate-900 font-semibold text-sm">
                    {topic ? 'Updating topic...' : 'Creating topic...'}
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default TopicForm;