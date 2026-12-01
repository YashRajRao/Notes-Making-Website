import { FiSearch, FiX } from 'react-icons/fi';
import { AnimatePresence, motion } from 'framer-motion';

const TopicSearch = ({ searchTerm, onSearchChange, resultCount, totalCount }) => {
  const handleClear = () => {
    onSearchChange('');
  };

  return (
    <div className="space-y-1.5">
      <div className="relative group">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <FiSearch className="text-slate-400 group-focus-within:text-slate-700 transition-colors" size={15} />
        </div>

        <input
          type="text"
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search topics by title or description..."
          className="w-full h-10 pl-9 pr-9 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900 transition-colors text-slate-900 placeholder-slate-400 text-xs sm:text-sm shadow-2xs"
        />

        <AnimatePresence>
          {searchTerm && (
            <motion.button
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              type="button"
              onClick={handleClear}
              className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
              title="Clear search"
            >
              <FiX size={15} />
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {searchTerm && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="flex items-center justify-between text-xs text-slate-500 px-1"
          >
            <span>
              {resultCount === 0 ? (
                <span className="text-slate-700 font-medium">No topics found</span>
              ) : (
                <>
                  Showing <span className="font-semibold text-slate-900 tabular-nums">{resultCount}</span> of{' '}
                  <span className="font-semibold text-slate-900 tabular-nums">{totalCount}</span> topics
                </>
              )}
            </span>
            <button
              type="button"
              onClick={handleClear}
              className="text-slate-600 hover:text-slate-900 font-medium underline underline-offset-2 transition-colors cursor-pointer"
            >
              Clear
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default TopicSearch;
