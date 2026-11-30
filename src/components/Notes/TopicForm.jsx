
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
import { FiX, FiLoader, FiSave, FiChevronDown, FiCheck, FiClock, FiPlayCircle, FiCheckCircle } from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';

// ==================== PREMIUM STATUS DROPDOWN COMPONENT ====================
const PremiumStatusDropdown = ({ value, onChange, disabled = false }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  const statusOptions = [
    { 
      value: 'not-started', 
      label: 'Not Started', 
      icon: FiClock, 
      color: 'from-gray-500 to-gray-600',
      bgColor: 'bg-gray-100',
      textColor: 'text-gray-700',
      emoji: '⏸️'
    },
    { 
      value: 'in-progress', 
      label: 'In Progress', 
      icon: FiPlayCircle, 
      color: 'from-blue-500 to-indigo-600',
      bgColor: 'bg-blue-50',
      textColor: 'text-blue-700',
      emoji: '▶️'
    },
    { 
      value: 'completed', 
      label: 'Completed', 
      icon: FiCheckCircle, 
      color: 'from-green-500 to-emerald-600',
      bgColor: 'bg-green-50',
      textColor: 'text-green-700',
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

  return (
    <div className="relative w-full" ref={dropdownRef}>
      {/* Trigger Button */}
      <motion.button
        type="button"
        whileHover={!disabled ? { scale: 1.01 } : {}}
        whileTap={!disabled ? { scale: 0.99 } : {}}
        onClick={() => !disabled && setIsOpen(!isOpen)}
        disabled={disabled}
        className={`
          w-full flex items-center justify-between gap-3
          px-4 py-3
          border-2 border-gray-300
          rounded-xl
          transition-all duration-300
          font-semibold text-sm sm:text-base
          ${isOpen 
            ? 'border-gray-900 ring-4 ring-gray-100 bg-white shadow-lg' 
            : 'bg-white hover:border-gray-400 shadow-sm'
          }
          ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
          group
        `}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
      >
        <div className="flex items-center gap-2.5 sm:gap-3 flex-1 min-w-0">
          <div className={`
            p-1.5 sm:p-2 rounded-lg
            ${selectedOption.bgColor}
            transition-all duration-300
            ${!isOpen && 'group-hover:scale-110'}
          `}>
            <SelectedIcon 
              className={selectedOption.textColor} 
              size={18}
              strokeWidth={2.5}
            />
          </div>
          
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <span className="text-lg sm:text-xl flex-shrink-0">{selectedOption.emoji}</span>
            <span className="text-gray-900 truncate">{selectedOption.label}</span>
          </div>
        </div>

        <motion.div
          initial={false}
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.3, ease: 'easeInOut' }}
        >
          <FiChevronDown 
            className={`flex-shrink-0 transition-colors duration-300 ${
              isOpen ? 'text-gray-900' : 'text-gray-400 group-hover:text-gray-600'
            }`} 
            size={20} 
            strokeWidth={2.5}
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
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="absolute top-full left-0 right-0 mt-2 z-50"
          >
            <div className="bg-white border-2 border-gray-200 rounded-xl shadow-2xl overflow-hidden backdrop-blur-sm">
              <div className="p-1.5 sm:p-2">
                {statusOptions.map((option, index) => {
                  const isSelected = option.value === value;
                  const OptionIcon = option.icon;
                  
                  return (
                    <motion.button
                      key={option.value}
                      type="button"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      whileHover={{ scale: 1.02, x: 4 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => handleSelect(option.value)}
                      className={`
                        w-full flex items-center justify-between gap-3
                        px-3 sm:px-4 py-2.5 sm:py-3
                        rounded-lg sm:rounded-xl
                        transition-all duration-200
                        font-semibold text-sm sm:text-base
                        group/item
                        ${isSelected
                          ? 'bg-gradient-to-r ' + option.color + ' text-white shadow-md'
                          : 'text-gray-700 hover:bg-gray-50'
                        }
                      `}
                      role="option"
                      aria-selected={isSelected}
                    >
                      <div className="flex items-center gap-2.5 sm:gap-3 flex-1 min-w-0">
                        <div className={`
                          p-1.5 sm:p-2 rounded-lg
                          transition-all duration-200
                          ${isSelected 
                            ? 'bg-white/20' 
                            : option.bgColor + ' group-hover/item:scale-110'
                          }
                        `}>
                          <OptionIcon 
                            className={isSelected ? 'text-white' : option.textColor} 
                            size={18}
                            strokeWidth={2.5}
                          />
                        </div>
                        
                        <div className="flex items-center gap-2 flex-1 min-w-0">
                          <span className="text-lg sm:text-xl flex-shrink-0">
                            {option.emoji}
                          </span>
                          <span className="truncate">{option.label}</span>
                        </div>
                      </div>

                      <AnimatePresence>
                        {isSelected && (
                          <motion.div
                            initial={{ scale: 0, rotate: -180 }}
                            animate={{ scale: 1, rotate: 0 }}
                            exit={{ scale: 0, rotate: 180 }}
                            transition={{ type: 'spring', stiffness: 200, damping: 15 }}
                          >
                            <FiCheck 
                              className="flex-shrink-0" 
                              size={18} 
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

// ==================== TOPIC FORM COMPONENT ====================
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
        className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 20 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="relative bg-white rounded-2xl sm:rounded-3xl shadow-2xl max-w-lg w-full max-h-[92dvh] overflow-y-auto"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="sticky top-0 z-10 flex justify-between items-center p-4 sm:p-6 border-b-2 border-gray-100 bg-gradient-to-r from-gray-50 to-gray-100 rounded-t-2xl sm:rounded-t-3xl">
            <motion.h2 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="text-xl sm:text-2xl font-bold text-gray-900 flex items-center gap-2"
            >
              <span className="text-2xl sm:text-3xl">
                {topic ? '✏️' : '📑'}
              </span>
              <span>{topic ? 'Edit Topic' : 'Create Topic'}</span>
            </motion.h2>
            <motion.button
              whileHover={{ scale: 1.1, rotate: 90 }}
              whileTap={{ scale: 0.9 }}
              onClick={onClose}
              className="w-10 h-10 flex items-center justify-center text-gray-500 hover:text-gray-900 hover:bg-gray-200 rounded-xl transition-all disabled:opacity-50"
              disabled={isLoading}
              type="button"
            >
              <FiX size={22} strokeWidth={2.5} />
            </motion.button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-5">
            {/* Title */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <label className="block text-sm font-bold text-gray-900 mb-2">
                Topic Title <span className="text-red-600">*</span>
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={handleTitleChange}
                className={`
                  w-full px-4 py-3 
                  border-2 
                  ${errors.title ? 'border-red-500 focus:border-red-600 focus:ring-red-100' : 'border-gray-300 focus:border-gray-900 focus:ring-gray-100'}
                  rounded-xl 
                  focus:ring-4 
                  transition-all 
                  outline-none 
                  disabled:opacity-50 
                  disabled:bg-gray-50
                  font-medium
                  text-gray-900
                  placeholder-gray-400
                `}
                placeholder="e.g., Linear Equations, React Hooks, Photosynthesis"
                required
                disabled={isLoading}
                maxLength={500}
              />
              {errors.title && (
                <motion.p
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-2 text-sm text-red-600 font-semibold flex items-center gap-1"
                >
                  <span>⚠️</span>
                  {errors.title}
                </motion.p>
              )}
              <p className="mt-1.5 text-xs text-gray-500 font-medium">
                {formData.title.length}/500 characters
              </p>
            </motion.div>

            {/* Description */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
            >
              <label className="block text-sm font-bold text-gray-900 mb-2">
                Description <span className="text-gray-400 font-normal">(Optional)</span>
              </label>
              <textarea
                value={formData.description}
                onChange={handleDescriptionChange}
                rows="4"
                className={`
                  w-full px-4 py-3 
                  border-2 
                  ${errors.description ? 'border-red-500 focus:border-red-600 focus:ring-red-100' : 'border-gray-300 focus:border-gray-900 focus:ring-gray-100'}
                  rounded-xl 
                  focus:ring-4 
                  transition-all 
                  outline-none 
                  resize-none 
                  disabled:opacity-50 
                  disabled:bg-gray-50
                  font-medium
                  text-gray-900
                  placeholder-gray-400
                `}
                placeholder="Brief description about this topic... (e.g., key concepts, learning objectives)"
                disabled={isLoading}
                maxLength={5000}
              />
              {errors.description && (
                <motion.p
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-2 text-sm text-red-600 font-semibold flex items-center gap-1"
                >
                  <span>⚠️</span>
                  {errors.description}
                </motion.p>
              )}
              <p className="mt-1.5 text-xs text-gray-500 font-medium">
                {formData.description.length}/5000 characters
              </p>
            </motion.div>

            {/* Status - Premium Dropdown */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <label className="block text-sm font-bold text-gray-900 mb-2">
                Status
              </label>
              <PremiumStatusDropdown
                value={formData.status}
                onChange={handleStatusChange}
                disabled={isLoading}
              />
            </motion.div>

            {/* Actions */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 }}
              className="flex flex-col sm:flex-row gap-3 pt-4 border-t-2 border-gray-100"
            >
              <motion.button
                type="submit"
                disabled={isLoading || !formData.title.trim()}
                whileHover={!isLoading && formData.title.trim() ? { scale: 1.02 } : {}}
                whileTap={!isLoading && formData.title.trim() ? { scale: 0.98 } : {}}
                className="flex-1 flex items-center justify-center gap-2 px-6 py-3.5 bg-gradient-to-r from-gray-900 via-gray-800 to-black text-white rounded-xl hover:from-black hover:via-gray-900 hover:to-gray-800 transition-all font-bold shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <>
                    <FiLoader className="animate-spin" size={18} strokeWidth={2.5} />
                    <span>{topic ? 'Updating...' : 'Creating...'}</span>
                  </>
                ) : (
                  <>
                    <FiSave size={18} strokeWidth={2.5} />
                    <span>{topic ? 'Update Topic' : 'Create Topic'}</span>
                  </>
                )}
              </motion.button>
              <motion.button
                type="button"
                onClick={onClose}
                disabled={isLoading}
                whileHover={!isLoading ? { scale: 1.02 } : {}}
                whileTap={!isLoading ? { scale: 0.98 } : {}}
                className="px-6 py-3.5 bg-gray-200 text-gray-700 rounded-xl hover:bg-gray-300 transition-all font-bold disabled:opacity-50 shadow-sm hover:shadow-md"
              >
                Cancel
              </motion.button>
            </motion.div>
          </form>

          {/* Loading Overlay */}
          <AnimatePresence>
            {isLoading && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-white/80 backdrop-blur-sm flex items-center justify-center z-10"
              >
                <div className="text-center">
                  <div className="relative mx-auto mb-4 w-16 h-16">
                    <div className="absolute inset-0 border-4 border-gray-200 rounded-full"></div>
                    <div className="absolute inset-0 border-4 border-gray-900 rounded-full border-t-transparent animate-spin"></div>
                  </div>
                  <p className="text-gray-900 font-bold text-lg">
                    {topic ? 'Updating topic...' : 'Creating topic...'}
                  </p>
                  <p className="text-gray-600 text-sm mt-1">Please wait</p>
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