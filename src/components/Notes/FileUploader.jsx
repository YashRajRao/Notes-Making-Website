// import { useState } from 'react';
// import { useDropzone } from 'react-dropzone';
// import { FiUpload, FiFile, FiX, FiDownload, FiTrash2 } from 'react-icons/fi';
// import { useUpload } from '../../hooks/useUpload';
// import toast from 'react-hot-toast';
// import { motion, AnimatePresence } from 'framer-motion';

// const FileUploader = ({ files = [], onFilesChange }) => {
//   const { uploadToCloudinary, uploading, progress } = useUpload();
//   const [localFiles, setLocalFiles] = useState(files);

//   const onDrop = async (acceptedFiles) => {
//     if (acceptedFiles.length === 0) return;

//     const uploadPromises = acceptedFiles.map(async (file) => {
//       const result = await uploadToCloudinary(file, 'raw');
//       if (result) {
//         return {
//           name: file.name,
//           url: result.url,
//           publicId: result.publicId,
//           size: result.bytes,
//           type: file.type,
//           format: result.format,
//           uploadedAt: new Date().toISOString(),
//         };
//       }
//       return null;
//     });

//     const uploadedFiles = await Promise.all(uploadPromises);
//     const validFiles = uploadedFiles.filter((f) => f !== null);

//     const updatedFiles = [...localFiles, ...validFiles];
//     setLocalFiles(updatedFiles);
//     onFilesChange(updatedFiles);
//   };

//   const { getRootProps, getInputProps, isDragActive } = useDropzone({
//     onDrop,
//     accept: {
//       'application/pdf': ['.pdf'],
//       'application/msword': ['.doc'],
//       'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
//       'application/vnd.ms-excel': ['.xls'],
//       'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
//       'application/vnd.ms-powerpoint': ['.ppt'],
//       'application/vnd.openxmlformats-officedocument.presentationml.presentation': ['.pptx'],
//       'text/plain': ['.txt'],
//       'text/csv': ['.csv'],
//     },
//     maxSize: 10 * 1024 * 1024, // 10MB
//   });

//   const removeFile = (index) => {
//     const updatedFiles = localFiles.filter((_, i) => i !== index);
//     setLocalFiles(updatedFiles);
//     onFilesChange(updatedFiles);
//     toast.success('File removed');
//   };

//   const formatFileSize = (bytes) => {
//     if (bytes === 0) return '0 Bytes';
//     const k = 1024;
//     const sizes = ['Bytes', 'KB', 'MB', 'GB'];
//     const i = Math.floor(Math.log(bytes) / Math.log(k));
//     return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
//   };

//   const getFileIcon = (type) => {
//     if (type.includes('pdf')) return '📄';
//     if (type.includes('word')) return '📝';
//     if (type.includes('sheet') || type.includes('excel')) return '📊';
//     if (type.includes('presentation') || type.includes('powerpoint')) return '📽️';
//     if (type.includes('text')) return '📃';
//     return '📁';
//   };

//   return (
//     <div className="space-y-4">
//       <div
//         {...getRootProps()}
//         className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all ${
//           isDragActive
//             ? 'border-blue-500 bg-blue-50'
//             : 'border-gray-300 hover:border-blue-400 hover:bg-gray-50'
//         }`}
//       >
//         <input {...getInputProps()} />
//         <FiUpload className="mx-auto text-4xl text-gray-400 mb-3" />
//         {uploading ? (
//           <div className="space-y-2">
//             <p className="text-gray-600 font-medium">Uploading... {progress}%</p>
//             <div className="w-full bg-gray-200 rounded-full h-2">
//               <div
//                 className="bg-blue-600 h-2 rounded-full transition-all duration-300"
//                 style={{ width: `${progress}%` }}
//               />
//             </div>
//           </div>
//         ) : (
//           <>
//             <p className="text-gray-700 font-medium mb-1">
//               {isDragActive ? 'Drop files here...' : 'Drag & drop files here'}
//             </p>
//             <p className="text-gray-500 text-sm">
//               or click to browse • PDF, Word, Excel, PowerPoint, Text
//             </p>
//             <p className="text-gray-400 text-xs mt-2">Max file size: 10MB</p>
//           </>
//         )}
//       </div>

//       <AnimatePresence>
//         {localFiles.length > 0 && (
//           <motion.div
//             initial={{ opacity: 0, y: -10 }}
//             animate={{ opacity: 1, y: 0 }}
//             exit={{ opacity: 0, y: -10 }}
//             className="space-y-2"
//           >
//             <h4 className="font-semibold text-gray-700 flex items-center gap-2">
//               <FiFile /> Uploaded Files ({localFiles.length})
//             </h4>
//             {localFiles.map((file, index) => (
//               <motion.div
//                 key={index}
//                 initial={{ opacity: 0, x: -20 }}
//                 animate={{ opacity: 1, x: 0 }}
//                 exit={{ opacity: 0, x: 20 }}
//                 className="flex items-center justify-between p-3 bg-white border border-gray-200 rounded-lg hover:shadow-md transition-shadow"
//               >
//                 <div className="flex items-center gap-3 flex-1 min-w-0">
//                   <span className="text-2xl">{getFileIcon(file.type)}</span>
//                   <div className="flex-1 min-w-0">
//                     <p className="font-medium text-gray-800 truncate">{file.name}</p>
//                     <p className="text-xs text-gray-500">
//                       {formatFileSize(file.size)} • {file.format?.toUpperCase()}
//                     </p>
//                   </div>
//                 </div>
//                 <div className="flex items-center gap-2">
//                   <a
//                   onClick={(e) => e.stopPropagation()} 
//                     href={file.url}
//                     target="_blank"
//                     rel="noopener noreferrer"
//                     className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
//                     title="Download"
//                   >
//                     <FiDownload size={18} />
//                   </a>
//                   <button
//                     type="button"
//                     onClick={() => removeFile(index)}
//                     className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
//                     title="Remove"
//                   >
//                     <FiTrash2 size={18} />
//                   </button>
//                 </div>
//               </motion.div>
//             ))}
//           </motion.div>
//         )}
//       </AnimatePresence>
//     </div>
//   );
// };

// export default FileUploader; 
import { useState, useEffect, useRef } from 'react';
import { useDropzone } from 'react-dropzone';
import { FiUpload, FiFile, FiX, FiDownload, FiTrash2 } from 'react-icons/fi';
import { useUpload } from '../../hooks/useUpload';
import { hasUnmanagedAttachment } from '../../utils/deletionSafety';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';

const FileUploader = ({ files = [], onFilesChange, onUploadChange }) => {
  const { uploadToCloudinary, uploading, progress } = useUpload();
  const [localFiles, setLocalFiles] = useState(files);
  const filesRef = useRef(files);
  const uploadingRef = useRef(false);
  const [batchUploading, setBatchUploading] = useState(false);

  useEffect(() => {
    setLocalFiles(files);
    filesRef.current = files;
  }, [files]);

  const onDrop = async (acceptedFiles) => {
    if (acceptedFiles.length === 0 || uploadingRef.current) return;
    uploadingRef.current = true;
    setBatchUploading(true);
    onUploadChange?.(1);
    try {
      const uploadPromises = acceptedFiles.map(async (file) => {
        const result = await uploadToCloudinary(file, 'raw');
        if (result) {
          return {
            name: file.name,
            url: result.url,
            publicId: result.publicId,
            ...(result.managedAssetId ? { managedAssetId: result.managedAssetId } : {}),
            size: result.bytes,
            type: file.type,
            format: result.format,
            uploadedAt: new Date().toISOString(),
          };
        }
        return null;
      });

      const uploadedFiles = await Promise.all(uploadPromises);
      const validFiles = uploadedFiles.filter((f) => f !== null);

      if (validFiles.length === 0) return;

      const updatedFiles = [...filesRef.current, ...validFiles];
      setLocalFiles(updatedFiles);
      filesRef.current = updatedFiles;
      onFilesChange(updatedFiles);
    } finally {
      uploadingRef.current = false;
      setBatchUploading(false);
      onUploadChange?.(-1);
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    disabled: batchUploading,
    accept: {
      'application/pdf': ['.pdf'],
      'application/msword': ['.doc'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'application/vnd.ms-excel': ['.xls'],
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
      'application/vnd.ms-powerpoint': ['.ppt'],
      'application/vnd.openxmlformats-officedocument.presentationml.presentation': ['.pptx'],
      'text/plain': ['.txt'],
      'text/csv': ['.csv'],
    },
    maxSize: 10 * 1024 * 1024,
  });

  const removeFile = (index) => {
    const updatedFiles = localFiles.filter((_, i) => i !== index);
    filesRef.current = updatedFiles;
    setLocalFiles(updatedFiles);
    onFilesChange(updatedFiles);
    if (hasUnmanagedAttachment(localFiles[index])) toast.error('File removed from the draft only; the cloud file is not deleted.');
    else toast.success('File removed');
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  const getFileIcon = (type = '') => {
    if (!type) return '📁';
    if (type.includes('pdf')) return '📄';
    if (type.includes('word')) return '📝';
    if (type.includes('sheet') || type.includes('excel')) return '📊';
    if (type.includes('presentation') || type.includes('powerpoint')) return '📽️';
    if (type.includes('text')) return '📃';
    return '📁';
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Upload Zone */}
      <div
        {...getRootProps()}
        className={`relative border-2 border-dashed rounded-2xl p-6 sm:p-10 text-center cursor-pointer transition-all duration-300 ${
          isDragActive
            ? 'border-gray-900 bg-gray-50 scale-[1.02]'
            : 'border-gray-300 hover:border-gray-400 hover:bg-gray-50'
        }`}
      >
        <input {...getInputProps()} />
        
        <div className="flex flex-col items-center">
          <div className={`w-14 h-14 sm:w-16 sm:h-16 rounded-full flex items-center justify-center mb-4 transition-all duration-300 ${
            isDragActive ? 'bg-gray-900 scale-110' : 'bg-gray-100'
          }`}>
            <FiUpload className={`text-2xl sm:text-3xl transition-colors ${
              isDragActive ? 'text-white' : 'text-gray-600'
            }`} />
          </div>

          {uploading || batchUploading ? (
            <div className="w-full max-w-xs space-y-3">
              <p className="text-gray-900 font-semibold text-sm sm:text-base">Uploading files...</p>
              <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  className="bg-gradient-to-r from-gray-700 to-black h-2 rounded-full"
                  transition={{ duration: 0.3 }}
                />
              </div>
              <p className="text-xs font-medium text-gray-600">{progress}%</p>
            </div>
          ) : (
            <>
              <p className="text-gray-900 font-semibold text-sm sm:text-base mb-2">
                {isDragActive ? 'Drop files here' : 'Upload Documents'}
              </p>
              <p className="text-gray-500 text-xs sm:text-sm mb-1">
                Drag & drop or click to browse
              </p>
              <p className="text-gray-400 text-xs mt-2">
                PDF, Word, Excel, PowerPoint, Text • Max 10MB
              </p>
            </>
          )}
        </div>
      </div>

      {/* Files List */}
      <AnimatePresence>
        {localFiles.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="space-y-3"
          >
            <div className="flex items-center justify-between px-1">
              <h4 className="font-semibold text-gray-900 text-sm sm:text-base flex items-center gap-2">
                <FiFile size={18} /> 
                <span>Uploaded Files</span>
                <span className="text-xs font-medium text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">
                  {localFiles.length}
                </span>
              </h4>
            </div>

            {localFiles.map((file, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ delay: index * 0.05 }}
                className="group flex items-center gap-3 p-3 sm:p-4 bg-white border border-gray-200 rounded-xl hover:border-gray-300 hover:shadow-lg transition-all duration-300"
              >
                <div className="flex-shrink-0 w-10 h-10 sm:w-12 sm:h-12 rounded-lg bg-gray-50 flex items-center justify-center group-hover:bg-gray-100 transition-colors">
                  <span className="text-xl sm:text-2xl">{getFileIcon(file.type)}</span>
                </div>

                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm sm:text-base text-gray-900 truncate">
                    {file.name}
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {formatFileSize(file.size)} • {file.format?.toUpperCase()}
                  </p>
                </div>

                <div className="flex items-center gap-1 sm:gap-2">
                  <a
                    onClick={(e) => e.stopPropagation()}
                    href={file.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-9 h-9 flex items-center justify-center text-gray-600 hover:text-black hover:bg-gray-100 rounded-lg transition-all duration-200 active:scale-95"
                    title="Download"
                  >
                    <FiDownload size={16} />
                  </a>
                  <button
                    type="button"
                    onClick={() => removeFile(index)}
                    className="w-9 h-9 flex items-center justify-center text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all duration-200 active:scale-95"
                    title="Remove"
                  >
                    <FiTrash2 size={16} />
                  </button>
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default FileUploader;