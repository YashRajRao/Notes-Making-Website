// import { FiHome, FiChevronRight } from 'react-icons/fi';
// import { motion } from 'framer-motion';

// const Breadcrumb = ({ path, onNavigate }) => {
//   // path example: [{ id: 'sub1', name: 'Mathematics', type: 'subject' }, { id: 'top1', name: 'Algebra', type: 'topic' }]
  
//   return (
//     <motion.nav
//       initial={{ opacity: 0, y: -10 }}
//       animate={{ opacity: 1, y: 0 }}
//       className="flex items-center gap-2 px-4 py-3 bg-white rounded-lg shadow-sm overflow-x-auto"
//     >
//       <button
//         onClick={() => onNavigate(null)}
//         className="flex items-center gap-2 px-3 py-1.5 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors whitespace-nowrap"
//       >
//         <FiHome size={16} />
//         <span className="text-sm font-medium">Home</span>
//       </button>

//       {path.map((item, index) => (
//         <div key={item.id} className="flex items-center gap-2">
//           <FiChevronRight className="text-gray-400" size={16} />
//           <button
//             onClick={() => onNavigate(item)}
//             className={`px-3 py-1.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
//               index === path.length - 1
//                 ? 'bg-blue-100 text-blue-700'
//                 : 'text-gray-600 hover:text-blue-600 hover:bg-blue-50'
//             }`}
//           >
//             {item.icon && <span className="mr-1">{item.icon}</span>}
//             {item.name}
//           </button>
//         </div>
//       ))}
//     </motion.nav>
//   );
// };

// export default Breadcrumb;
import {
  FiHome,
  FiChevronRight,
  FiBook,
  FiCode,
  FiCpu,
  FiDatabase,
  FiGlobe,
  FiLayers,
  FiMusic,
  FiPenTool,
  FiTrendingUp,
  FiZap,
  FiActivity,
  FiAperture,
  FiBox,
  FiCloud,
  FiCommand,
  FiCompass,
  FiHeart,
  FiTarget,
  FiAward,
} from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';

const iconMap = {
  FiBook,
  FiCode,
  FiCpu,
  FiDatabase,
  FiGlobe,
  FiLayers,
  FiMusic,
  FiPenTool,
  FiTrendingUp,
  FiZap,
  FiActivity,
  FiAperture,
  FiBox,
  FiCloud,
  FiCommand,
  FiCompass,
  FiHeart,
  FiTarget,
  FiAward,
};

const Breadcrumb = ({ path, onNavigate }) => {
  const renderBreadcrumbIcon = (iconValue) => {
    if (!iconValue) return null;
    const IconComponent = iconMap[iconValue];
    if (IconComponent) {
      return <IconComponent size={15} className="flex-shrink-0" />;
    }
    return <span className="text-base flex-shrink-0">{iconValue}</span>;
  };
  
  return (
    <motion.nav
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="flex items-center gap-2 px-4 py-3 bg-white rounded-xl shadow-sm border-2 border-gray-200 overflow-x-auto scrollbar-hide mb-6"
    >
      {/* Home Button */}
      <button
        onClick={() => onNavigate(null)}
        className="flex items-center gap-2 px-3 py-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-all whitespace-nowrap font-semibold text-sm active:scale-95 flex-shrink-0"
      >
        <div className="w-7 h-7 rounded-lg bg-gray-100 flex items-center justify-center">
          <FiHome size={14} />
        </div>
        <span className="hidden xs:inline">Home</span>
      </button>

      {/* Path Items */}
      <AnimatePresence>
        {path.map((item, index) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ delay: index * 0.05 }}
            className="flex items-center gap-2 flex-shrink-0"
          >
            {/* Separator */}
            <FiChevronRight className="text-gray-400 flex-shrink-0" size={16} />
            
            {/* Breadcrumb Item */}
            <button
              onClick={() => onNavigate(item)}
              className={`flex items-center gap-2 px-3 py-2 text-sm font-bold rounded-lg transition-all whitespace-nowrap active:scale-95 ${
                index === path.length - 1
                  ? 'bg-gray-900 text-white shadow-md'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
              }`}
            >
              {renderBreadcrumbIcon(item.icon)}
              <span className="truncate max-w-[120px] sm:max-w-[200px]">
                {item.name}
              </span>
            </button>
          </motion.div>
        ))}
      </AnimatePresence>

      {/* Path Length Indicator */}
      {path.length > 2 && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="ml-auto flex-shrink-0 px-2 py-1 bg-gray-100 text-gray-900 rounded-lg text-xs font-bold"
        >
          Level {path.length}
        </motion.div>
      )}
    </motion.nav>
  );
};

export default Breadcrumb;