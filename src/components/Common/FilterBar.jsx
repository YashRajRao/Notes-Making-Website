// import { FiFilter } from 'react-icons/fi';

// const FilterBar = ({ category, setCategory, sortBy, setSortBy }) => {
//   const categories = ['All', 'Personal', 'Work', 'Ideas', 'Todo'];
//   const sortOptions = [
//     { value: 'newest', label: 'Newest First' },
//     { value: 'oldest', label: 'Oldest First' },
//     { value: 'title', label: 'Alphabetical' },
//   ];

//   return (
//     <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
//       <div className="flex items-center gap-2">
//         <FiFilter className="text-gray-600" />
//         <span className="text-sm font-medium text-gray-700">Filters:</span>
//       </div>
      
//       <div className="flex flex-wrap gap-3">
//         <select
//           value={category}
//           onChange={(e) => setCategory(e.target.value)}
//           className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
//         >
//           {categories.map((cat) => (
//             <option key={cat} value={cat}>
//               {cat}
//             </option>
//           ))}
//         </select>

//         <select
//           value={sortBy}
//           onChange={(e) => setSortBy(e.target.value)}
//           className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
//         >
//           {sortOptions.map((option) => (
//             <option key={option.value} value={option.value}>
//               {option.label}
//             </option>
//           ))}
//         </select>
//       </div>
//     </div>
//   );
// };

// export default FilterBar; 
import { FiFilter, FiGrid } from 'react-icons/fi';
import { motion } from 'framer-motion';

const FilterBar = ({ category, setCategory, sortBy, setSortBy }) => {
  const categories = ['All', 'Personal', 'Work', 'Ideas', 'Todo'];
  const sortOptions = [
    { value: 'newest', label: 'Newest First' },
    { value: 'oldest', label: 'Oldest First' },
    { value: 'title', label: 'Alphabetical' },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="bg-white rounded-xl shadow-sm border-2 border-gray-200 p-4 mb-6"
    >
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
        {/* Label */}
        <div className="flex items-center gap-2 flex-shrink-0">
          <div className="w-9 h-9 rounded-lg bg-gray-100 flex items-center justify-center">
            <FiFilter className="text-gray-700" size={18} />
          </div>
          <span className="text-sm font-bold text-gray-900">Filters</span>
        </div>
        
        {/* Filters */}
        <div className="flex flex-col xs:flex-row gap-3 w-full sm:w-auto">
          {/* Category Filter */}
          <div className="relative flex-1 sm:flex-none">
            <label className="block text-xs font-semibold text-gray-600 mb-1.5 px-1">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full sm:w-auto px-4 py-2.5 border-2 border-gray-300 rounded-lg focus:border-gray-900 focus:ring-4 focus:ring-gray-100 transition-all outline-none bg-white text-sm font-semibold text-gray-900 appearance-none cursor-pointer hover:border-gray-400"
              style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3E%3Cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3E%3C/svg%3E")`,
                backgroundPosition: 'right 0.5rem center',
                backgroundRepeat: 'no-repeat',
                backgroundSize: '1.5em 1.5em',
                paddingRight: '2.5rem',
              }}
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Sort Filter */}
          <div className="relative flex-1 sm:flex-none">
            <label className="block text-xs font-semibold text-gray-600 mb-1.5 px-1">
              Sort By
            </label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full sm:w-auto px-4 py-2.5 border-2 border-gray-300 rounded-lg focus:border-gray-900 focus:ring-4 focus:ring-gray-100 transition-all outline-none bg-white text-sm font-semibold text-gray-900 appearance-none cursor-pointer hover:border-gray-400"
              style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3E%3Cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3E%3C/svg%3E")`,
                backgroundPosition: 'right 0.5rem center',
                backgroundRepeat: 'no-repeat',
                backgroundSize: '1.5em 1.5em',
                paddingRight: '2.5rem',
              }}
            >
              {sortOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Active Filters Badge */}
        {(category !== 'All' || sortBy !== 'newest') && (
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="flex items-center gap-2 ml-auto"
          >
            <span className="px-3 py-1 bg-gray-900 text-white rounded-full text-xs font-bold">
              {category !== 'All' && sortBy !== 'newest' ? '2 active' : '1 active'}
            </span>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
};

export default FilterBar;