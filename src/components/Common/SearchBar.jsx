// import { FiSearch } from 'react-icons/fi';

// const SearchBar = ({ searchTerm, setSearchTerm, placeholder = "Search..." }) => {
//   return (
//     <div className="relative">
//       <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
//       <input
//         type="text"
//         value={searchTerm}
//         onChange={(e) => setSearchTerm(e.target.value)}
//         className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
//         placeholder={placeholder}
//       />
//     </div>
//   );
// };

// export default SearchBar; 
import { FiSearch, FiX } from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';

const SearchBar = ({ 
  searchTerm, 
  setSearchTerm, 
  placeholder = "Search notes, topics, concepts..." 
}) => {
  const handleClear = () => {
    setSearchTerm('');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="relative w-full"
    >
      {/* Search Icon */}
      <div className="absolute left-4 top-1/2 transform -translate-y-1/2 pointer-events-none">
        <FiSearch className="text-gray-400" size={20} />
      </div>

      {/* Input */}
      <input
        type="text"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        className="w-full pl-12 pr-12 py-3 sm:py-3.5 border-2 border-gray-300 rounded-xl focus:border-gray-900 focus:ring-4 focus:ring-gray-100 transition-all outline-none text-sm sm:text-base font-medium text-gray-900 placeholder-gray-400 bg-white shadow-sm"
        placeholder={placeholder}
      />

      {/* Clear Button */}
      <AnimatePresence>
        {searchTerm && (
          <motion.button
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={handleClear}
            className="absolute right-3 top-1/2 transform -translate-y-1/2 w-7 h-7 flex items-center justify-center text-gray-400 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-all active:scale-95"
            title="Clear search"
          >
            <FiX size={18} />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Search Results Count (Optional) */}
      {searchTerm && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="absolute -bottom-6 left-0 text-xs text-gray-600 font-medium"
        >
          Searching for "{searchTerm}"
        </motion.div>
      )}
    </motion.div>
  );
};

export default SearchBar;