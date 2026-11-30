// import { FiExternalLink, FiLink, FiYoutube, FiFileText } from 'react-icons/fi';
// import { motion } from 'framer-motion';

// const LinksDisplay = ({ links = [] }) => {
//   if (!links || links.length === 0) {
//     return (
//       <div className="text-center py-6 text-gray-500">
//         <p className="text-sm">No links saved</p>
//       </div>
//     );
//   }

//   const getCategoryIcon = (category) => {
//     switch (category) {
//       case 'video':
//         return <FiYoutube className="text-red-600" size={20} />;
//       case 'article':
//         return <FiFileText className="text-blue-600" size={20} />;
//       case 'internal':
//         return <FiLink className="text-green-600" size={20} />;
//       default:
//         return <FiLink className="text-gray-600" size={20} />;
//     }
//   };

//   const getCategoryColor = (category) => {
//     switch (category) {
//       case 'video':
//         return 'bg-red-50 border-red-200 hover:bg-red-100';
//       case 'article':
//         return 'bg-blue-50 border-blue-200 hover:bg-blue-100';
//       case 'internal':
//         return 'bg-green-50 border-green-200 hover:bg-green-100';
//       default:
//         return 'bg-gray-50 border-gray-200 hover:bg-gray-100';
//     }
//   };

//   const handleLinkClick = (url) => {
//     window.open(url, '_blank', 'noopener,noreferrer');
//   };

//   return (
//     <div className="space-y-3">
//       {links.map((link, index) => (
//         <motion.div
//           key={index}
//           initial={{ opacity: 0, x: -20 }}
//           animate={{ opacity: 1, x: 0 }}
//           transition={{ delay: index * 0.05 }}
//           className={`p-4 rounded-lg border-2 transition-all cursor-pointer ${getCategoryColor(
//             link.category
//           )}`}
//           onClick={() => handleLinkClick(link.url)}
//         >
//           <div className="flex items-start gap-3">
//             {/* Link Icon/Favicon */}
//             <div className="flex-shrink-0 mt-0.5">
//               {link.favicon ? (
//                 <span className="text-2xl">{link.favicon}</span>
//               ) : (
//                 getCategoryIcon(link.category)
//               )}
//             </div>

//             {/* Link Content */}
//             <div className="flex-1 min-w-0">
//               <div className="flex items-start justify-between gap-2">
//                 <h5 className="font-semibold text-gray-800 group-hover:text-blue-600 transition-colors">
//                   {link.title || 'Untitled Link'}
//                 </h5>
//                 <FiExternalLink className="flex-shrink-0 text-gray-400" size={16} />
//               </div>

//               {link.description && (
//                 <p className="text-sm text-gray-600 mt-1 line-clamp-2">
//                   {link.description}
//                 </p>
//               )}

//               <div className="mt-2 flex items-center gap-3 text-xs text-gray-500">
//                 <span className="truncate max-w-xs">{link.url}</span>
//                 {link.visitCount > 0 && (
//                   <>
//                     <span>•</span>
//                     <span>{link.visitCount} visits</span>
//                   </>
//                 )}
//                 {link.addedAt && (
//                   <>
//                     <span>•</span>
//                     <span>{new Date(link.addedAt).toLocaleDateString()}</span>
//                   </>
//                 )}
//               </div>
//             </div>
//           </div>
//         </motion.div>
//       ))}
//     </div>
//   );
// };

// export default LinksDisplay; 
import { FiExternalLink, FiLink, FiYoutube, FiFileText } from 'react-icons/fi';
import { motion } from 'framer-motion';

const LinksDisplay = ({ links = [] }) => {
  if (!links || links.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 px-4">
        <div className="w-16 h-16 mb-4 rounded-full bg-gray-100 flex items-center justify-center">
          <FiLink className="text-gray-400" size={28} />
        </div>
        <p className="text-sm font-medium text-gray-500">No links saved</p>
        <p className="text-xs text-gray-400 mt-1">Add links to see them here</p>
      </div>
    );
  }

  const getCategoryIcon = (category) => {
    switch (category) {
      case 'video': return <FiYoutube size={18} />;
      case 'article': return <FiFileText size={18} />;
      case 'internal': return <FiLink size={18} />;
      default: return <FiLink size={18} />;
    }
  };

  const handleLinkClick = (url) => {
    if (!url) return;
    const trimmed = url.trim();
    const safeUrl = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    window.open(safeUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="space-y-3">
      {links.map((link, index) => (
        <motion.div
          key={index}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.03, duration: 0.3 }}
          className="group p-4 sm:p-5 rounded-2xl border-2 border-gray-200 hover:border-gray-300 bg-white hover:shadow-lg transition-all duration-300 cursor-pointer"
          onClick={() => handleLinkClick(link.url)}
        >
          <div className="flex items-start gap-3 sm:gap-4">
            {/* Icon */}
            <div className="flex-shrink-0 w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-gray-100 flex items-center justify-center group-hover:bg-gray-200 transition-colors">
              {link.favicon ? (
                <span className="text-xl sm:text-2xl">{link.favicon}</span>
              ) : (
                <div className="text-gray-600">{getCategoryIcon(link.category)}</div>
              )}
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2 mb-1">
                <h5 className="font-bold text-gray-900 group-hover:text-black transition-colors">
                  {link.title || 'Untitled Link'}
                </h5>
                <FiExternalLink className="flex-shrink-0 text-gray-400 group-hover:text-gray-600 transition-colors" size={16} />
              </div>

              {link.description && (
                <p className="text-sm text-gray-600 mb-2 line-clamp-2">
                  {link.description}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-2 text-xs text-gray-500">
                <span className="truncate max-w-[200px] sm:max-w-xs">{link.url}</span>
                {link.visitCount > 0 && (
                  <>
                    <span className="hidden xs:inline">•</span>
                    <span className="font-medium hidden xs:inline">{link.visitCount} visits</span>
                  </>
                )}
                {link.addedAt && (
                  <>
                    <span className="hidden sm:inline">•</span>
                    <span className="hidden sm:inline">{new Date(link.addedAt).toLocaleDateString()}</span>
                  </>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
};

export default LinksDisplay;