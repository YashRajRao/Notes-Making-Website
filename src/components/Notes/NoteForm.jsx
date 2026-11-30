
import { useState, useEffect } from 'react';
import { FiX, FiSave } from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';

const NoteForm = ({ onSubmit, onClose, initialData }) => {
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    category: 'Personal',
    color: '#f9fafb',
  });

  const categories = ['Personal', 'Work', 'Ideas', 'Todo'];
  const colors = [
    { name: 'Light', value: '#f9fafb' },
    { name: 'Lighter', value: '#f3f4f6' },
    { name: 'Medium', value: '#e5e7eb' },
    { name: 'Dark', value: '#d1d5db' },
    { name: 'Darker', value: '#9ca3af' },
    { name: 'Darkest', value: '#6b7280' },
  ];

  useEffect(() => {
    if (initialData) {
      setFormData(initialData);
    }
  }, [initialData]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (formData.title.trim() && formData.content.trim()) {
      onSubmit(formData);
      setFormData({ title: '', content: '', category: 'Personal', color: '#f9fafb' });
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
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
          transition={{ type: 'spring', damping: 25 }}
          className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex justify-between items-center p-5 sm:p-6 border-b-2 border-gray-100 bg-gradient-to-r from-gray-50 to-gray-100">
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900 flex items-center gap-2">
              {initialData ? '✏️ Edit Note' : '📝 Create Note'}
            </h2>
            <button
              onClick={onClose}
              className="w-10 h-10 flex items-center justify-center text-gray-500 hover:text-gray-900 hover:bg-gray-200 rounded-xl transition-all active:scale-95"
            >
              <FiX size={22} />
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-5 overflow-y-auto max-h-[calc(90vh-140px)]">
            {/* Title */}
            <div>
              <label className="block text-sm font-bold text-gray-900 mb-2">
                Title <span className="text-red-600">*</span>
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-gray-900 focus:ring-4 focus:ring-gray-100 transition-all outline-none"
                placeholder="Enter note title..."
                required
              />
            </div>

            {/* Content */}
            <div>
              <label className="block text-sm font-bold text-gray-900 mb-2">
                Content <span className="text-red-600">*</span>
              </label>
              <textarea
                name="content"
                value={formData.content}
                onChange={handleChange}
                rows="6"
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-gray-900 focus:ring-4 focus:ring-gray-100 transition-all outline-none resize-none"
                placeholder="Write your note here..."
                required
              />
            </div>

            {/* Category */}
            <div>
              <label className="block text-sm font-bold text-gray-900 mb-2">
                Category
              </label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-gray-900 focus:ring-4 focus:ring-gray-100 transition-all outline-none bg-white"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {/* Color Theme */}
            <div>
              <label className="block text-sm font-bold text-gray-900 mb-3">
                Color Theme
              </label>
              <div className="flex gap-2 sm:gap-3 flex-wrap">
                {colors.map((color) => (
                  <button
                    key={color.value}
                    type="button"
                    onClick={() => setFormData({ ...formData, color: color.value })}
                    className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl border-4 transition-all hover:scale-110 ${
                      formData.color === color.value
                        ? 'border-black scale-110 shadow-lg'
                        : 'border-gray-300 hover:border-gray-400'
                    }`}
                    style={{ backgroundColor: color.value }}
                    title={color.name}
                  />
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-3 pt-4">
              <button
                type="submit"
                className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-gray-900 text-white rounded-xl hover:bg-black transition-all font-semibold shadow-lg hover:shadow-xl active:scale-95"
              >
                <FiSave size={18} />
                {initialData ? 'Update Note' : 'Create Note'}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-3 bg-gray-200 text-gray-700 rounded-xl hover:bg-gray-300 transition-all font-semibold active:scale-95"
              >
                Cancel
              </button>
            </div>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default NoteForm;