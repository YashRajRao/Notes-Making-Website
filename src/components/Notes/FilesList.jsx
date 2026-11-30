// import { FiFile, FiDownload, FiFileText, FiImage } from 'react-icons/fi';
// import { motion } from 'framer-motion';

// const FilesList = ({ files = [] }) => {
//   if (!files || files.length === 0) {
//     return (
//       <div className="text-center py-6 text-gray-500">
//         <p className="text-sm">No files attached</p>
//       </div>
//     );
//   }

//   const getFileIcon = (file) => {
//     if (!file.type) return <FiFile className="text-gray-500" size={24} />;
    
//     if (file.type.startsWith('image/')) {
//       return <FiImage className="text-blue-500" size={24} />;
//     } else if (file.type.includes('pdf')) {
//       return <span className="text-2xl">📄</span>;
//     } else if (file.type.includes('word') || file.type.includes('document')) {
//       return <span className="text-2xl">📝</span>;
//     } else if (file.type.includes('sheet') || file.type.includes('excel')) {
//       return <span className="text-2xl">📊</span>;
//     } else if (file.type.includes('presentation') || file.type.includes('powerpoint')) {
//       return <span className="text-2xl">📽️</span>;
//     } else if (file.type.includes('text')) {
//       return <FiFileText className="text-gray-500" size={24} />;
//     }
    
//     return <FiFile className="text-gray-500" size={24} />;
//   };

//   const formatFileSize = (bytes) => {
//     if (!bytes || bytes === 0) return '0 Bytes';
//     const k = 1024;
//     const sizes = ['Bytes', 'KB', 'MB', 'GB'];
//     const i = Math.floor(Math.log(bytes) / Math.log(k));
//     return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
//   };

//   const handleDownload = (file) => {
//     const link = document.createElement('a');
//     link.href = file.url;
//     link.download = file.name || 'download';
//     link.target = '_blank';
//     link.rel = 'noopener noreferrer';
//     document.body.appendChild(link);
//     link.click();
//     document.body.removeChild(link);
//   };

//   return (
//     <div className="space-y-2">
//       {files.map((file, index) => (
//         <motion.div
//           key={index}
//           initial={{ opacity: 0, x: -20 }}
//           animate={{ opacity: 1, x: 0 }}
//           transition={{ delay: index * 0.05 }}
//           className="flex items-center gap-3 p-3 bg-white border border-gray-200 rounded-lg hover:shadow-md transition-all group"
//         >
//           {/* File Icon */}
//           <div className="flex-shrink-0">
//             {getFileIcon(file)}
//           </div>

//           {/* File Info */}
//           <div className="flex-1 min-w-0">
//             <p className="font-medium text-gray-800 truncate group-hover:text-blue-600 transition-colors">
//               {file.name || 'Untitled'}
//             </p>
//             <div className="flex items-center gap-2 text-xs text-gray-500 mt-0.5">
//               <span>{formatFileSize(file.size)}</span>
//               {file.format && (
//                 <>
//                   <span>•</span>
//                   <span className="uppercase">{file.format}</span>
//                 </>
//               )}
//               {file.uploadedAt && (
//                 <>
//                   <span>•</span>
//                   <span>{new Date(file.uploadedAt).toLocaleDateString()}</span>
//                 </>
//               )}
//             </div>
//           </div>

//           {/* Download Button */}
//           <button
//             onClick={() => handleDownload(file)}
//             className="flex-shrink-0 p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
//             title="Download file"
//           >
//             <FiDownload size={18} />
//           </button>
//         </motion.div>
//       ))}
//     </div>
//   );
// };

// export default FilesList; 
import { FiFile, FiDownload, FiFileText, FiImage } from 'react-icons/fi';
import { motion } from 'framer-motion';

const FilesList = ({ files = [] }) => {
  if (!files || files.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 px-4">
        <div className="w-16 h-16 mb-4 rounded-full bg-gray-100 flex items-center justify-center">
          <FiFile className="text-gray-400" size={28} />
        </div>
        <p className="text-sm font-medium text-gray-500">No files attached</p>
        <p className="text-xs text-gray-400 mt-1">Upload files to see them here</p>
      </div>
    );
  }

  const getFileIcon = (file) => {
    if (!file.type) return <FiFile className="text-gray-400" size={22} />;
    
    if (file.type.startsWith('image/')) {
      return <FiImage className="text-gray-700" size={22} />;
    } else if (file.type.includes('pdf')) {
      return <span className="text-xl">📄</span>;
    } else if (file.type.includes('word') || file.type.includes('document')) {
      return <span className="text-xl">📝</span>;
    } else if (file.type.includes('sheet') || file.type.includes('excel')) {
      return <span className="text-xl">📊</span>;
    } else if (file.type.includes('presentation') || file.type.includes('powerpoint')) {
      return <span className="text-xl">📽️</span>;
    } else if (file.type.includes('text')) {
      return <FiFileText className="text-gray-400" size={22} />;
    }
    
    return <FiFile className="text-gray-400" size={22} />;
  };

  const formatFileSize = (bytes) => {
    if (!bytes || bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  const handleDownload = (file) => {
    const link = document.createElement('a');
    link.href = file.url;
    link.download = file.name || 'download';
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-2">
      {files.map((file, index) => (
        <motion.div
          key={index}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.03, duration: 0.3 }}
          className="group relative flex items-center gap-3 sm:gap-4 p-3 sm:p-4 bg-white border border-gray-200 rounded-xl hover:border-gray-300 hover:shadow-lg transition-all duration-300"
        >
          {/* File Icon */}
          <div className="flex-shrink-0 w-10 h-10 sm:w-12 sm:h-12 rounded-lg bg-gray-50 flex items-center justify-center group-hover:bg-gray-100 transition-colors">
            {getFileIcon(file)}
          </div>

          {/* File Info */}
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-sm sm:text-base text-gray-900 truncate group-hover:text-black transition-colors">
              {file.name || 'Untitled'}
            </p>
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 text-xs text-gray-500 mt-1">
              <span className="font-medium">{formatFileSize(file.size)}</span>
              {file.format && (
                <>
                  <span className="hidden xs:inline">•</span>
                  <span className="uppercase font-medium hidden xs:inline">{file.format}</span>
                </>
              )}
              {file.uploadedAt && (
                <>
                  <span className="hidden sm:inline">•</span>
                  <span className="hidden sm:inline text-xs">{new Date(file.uploadedAt).toLocaleDateString()}</span>
                </>
              )}
            </div>
          </div>

          {/* Download Button */}
          <button
            onClick={() => handleDownload(file)}
            className="flex-shrink-0 w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center text-gray-600 hover:text-black hover:bg-gray-100 rounded-lg transition-all duration-200 active:scale-95"
            title="Download file"
          >
            <FiDownload size={18} />
          </button>
        </motion.div>
      ))}
    </div>
  );
};

export default FilesList;