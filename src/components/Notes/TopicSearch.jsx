 
import { useState } from 'react';
import { FiSearch, FiX } from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';

const TopicSearch = ({ searchTerm, onSearchChange, resultCount, totalCount }) => {
  const [isFocused, setIsFocused] = useState(false);

  const handleClear = () => {
    onSearchChange('');
  };

  return (
    <div className="w-full mb-4 sm:mb-6">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative"
      >
        {/* Search Icon */}
        <div className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 pointer-events-none z-10">
          <FiSearch 
            className={`transition-all duration-300 ${
              isFocused ? 'text-gray-900' : 'text-gray-400'
            }`}
            size={16}
          />
        </div>

        {/* Search Input */}
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          placeholder="Search topics..."
          className={`w-full pl-10 sm:pl-12 pr-10 sm:pr-12 py-3 sm:py-4 
            bg-white border-2 rounded-xl sm:rounded-2xl 
            text-sm sm:text-base text-gray-900 placeholder-gray-400
            font-medium
            transition-all duration-300 outline-none
            ${isFocused 
              ? 'border-gray-900 shadow-lg ring-2 sm:ring-4 ring-gray-100' 
              : 'border-gray-200 hover:border-gray-300 shadow-sm'
            }`}
        />

        {/* Clear Button */}
        <AnimatePresence>
          {searchTerm && (
            <motion.button
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={handleClear}
              type="button"
              className="absolute right-3 sm:right-4 top-1/2 -translate-y-1/2 
                w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center
                bg-gray-900 hover:bg-black text-white rounded-full
                transition-all duration-200 shadow-md hover:shadow-lg z-10"
              title="Clear search"
            >
              <FiX size={16} />
            </motion.button>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Results Info */}
      <AnimatePresence>
        {searchTerm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="mt-2 sm:mt-3 px-3 sm:px-4 py-2 sm:py-2.5 
              bg-gradient-to-r from-gray-50 to-gray-100 
              rounded-lg sm:rounded-xl border border-gray-200">
              <p className="text-xs sm:text-sm text-gray-700 font-medium">
                {resultCount === 0 ? (
                  <span className="flex items-center gap-1.5 sm:gap-2">
                    <span className="w-2 h-2 bg-red-500 rounded-full flex-shrink-0"></span>
                    <span className="truncate">No topics found for "<span className="font-bold text-gray-900">{searchTerm}</span>"</span>
                  </span>
                ) : (
                  <span className="flex items-center gap-1.5 sm:gap-2">
                    <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse flex-shrink-0"></span>
                    <span>Found <span className="font-bold text-gray-900">{resultCount}</span> of {totalCount} topics</span>
                  </span>
                )}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default TopicSearch;