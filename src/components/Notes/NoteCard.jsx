
import { FiEdit2, FiTrash2, FiClock, FiTag } from 'react-icons/fi';
import { format } from 'date-fns';
import { motion } from 'framer-motion';

const NoteCard = ({ note, onEdit, onDelete }) => {
  const formatDate = (timestamp) => {
    if (!timestamp) return '';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return format(date, 'MMM dd, yyyy • HH:mm');
  };

  // Convert color to grayscale
  const getGrayscaleShade = (color) => {
    const colorMap = {
      '#fef3c7': '#f9fafb', // yellow -> lightest gray
      '#d1fae5': '#f3f4f6', // green -> very light gray
      '#dbeafe': '#e5e7eb', // blue -> light gray
      '#e9d5ff': '#d1d5db', // purple -> medium-light gray
      '#fce7f3': '#f3f4f6', // pink -> very light gray
      '#fed7aa': '#f9fafb', // orange -> lightest gray
    };
    return colorMap[color] || '#f9fafb';
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="group relative rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden border-2 border-gray-200 hover:border-gray-300"
      style={{ backgroundColor: getGrayscaleShade(note.color) }}
    >
      {/* Top accent bar */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-gray-400 via-gray-600 to-gray-400" />

      <div className="p-5 sm:p-6">
        {/* Header */}
        <div className="flex justify-between items-start gap-3 mb-4">
          <h3 className="text-lg sm:text-xl font-bold text-gray-900 flex-1 break-words leading-tight group-hover:text-black transition-colors">
            {note.title}
          </h3>
          <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
            <button
              onClick={() => onEdit(note)}
              className="w-9 h-9 flex items-center justify-center text-gray-600 hover:text-black hover:bg-gray-200 rounded-lg transition-all active:scale-95"
              title="Edit note"
            >
              <FiEdit2 size={16} />
            </button>
            <button
              onClick={() => onDelete(note.id)}
              className="w-9 h-9 flex items-center justify-center text-gray-600 hover:text-black hover:bg-red-50 rounded-lg transition-all active:scale-95"
              title="Delete note"
            >
              <FiTrash2 size={16} />
            </button>
          </div>
        </div>

        {/* Content */}
        <p className="text-gray-700 text-sm sm:text-base mb-4 whitespace-pre-wrap break-words leading-relaxed line-clamp-4">
          {note.content.length > 200 
            ? note.content.substring(0, 200) + '...' 
            : note.content}
        </p>

        {/* Footer */}
        <div className="flex flex-col xs:flex-row xs:justify-between xs:items-center gap-2 pt-4 border-t-2 border-gray-200">
          <div className="flex items-center gap-2">
            <FiTag size={14} className="text-gray-500" />
            <span className="px-3 py-1 bg-white bg-opacity-80 rounded-full text-gray-900 text-xs sm:text-sm font-semibold shadow-sm border border-gray-200">
              {note.category}
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-gray-500 text-xs">
            <FiClock size={12} />
            <span>{formatDate(note.createdAt)}</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default NoteCard;