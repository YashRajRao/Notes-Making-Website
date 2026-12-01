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
    <nav
      aria-label="Breadcrumb"
      className="flex items-center gap-1.5 px-3 py-1.5 bg-white rounded-lg border border-slate-200/80 overflow-x-auto scrollbar-hide mb-5 shadow-2xs"
    >
      <button
        onClick={() => onNavigate(null)}
        className="flex items-center gap-1.5 px-2 py-1 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors whitespace-nowrap font-medium text-xs flex-shrink-0 cursor-pointer"
      >
        <FiHome size={13} className="text-slate-500" />
        <span>Subjects</span>
      </button>

      <AnimatePresence>
        {path.map((item, index) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, x: -6 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -6 }}
            transition={{ duration: 0.15 }}
            className="flex items-center gap-1.5 flex-shrink-0"
          >
            <FiChevronRight className="text-slate-300 flex-shrink-0" size={14} />

            <button
              onClick={() => onNavigate(item)}
              className={`flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                index === path.length - 1
                  ? 'bg-slate-900 text-white font-medium'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 font-medium'
              }`}
            >
              {renderBreadcrumbIcon(item.icon)}
              <span className="truncate max-w-[140px] sm:max-w-[220px]">
                {item.name}
              </span>
            </button>
          </motion.div>
        ))}
      </AnimatePresence>

      {path.length > 2 && (
        <div className="ml-auto flex-shrink-0 px-2 py-0.5 bg-slate-100 text-slate-600 rounded text-[11px] font-medium">
          Level {path.length}
        </div>
      )}
    </nav>
  );
};

export default Breadcrumb;