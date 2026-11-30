
// import { useState, useEffect, useRef } from 'react';
// import { 
//   FiX, 
//   FiBook, 
//   FiCode, 
//   FiCpu, 
//   FiDatabase, 
//   FiGlobe, 
//   FiLayers, 
//   FiMusic, 
//   FiPenTool, 
//   FiTrendingUp,
//   FiZap,
//   FiActivity,
//   FiAperture,
//   FiBox,
//   FiCloud,
//   FiCommand,
//   FiCompass,
//   FiHeart,
//   FiTarget,
//   FiAward,
//   FiChevronDown,
//   FiImage,
//   FiUpload,
//   FiTrash2,
//   FiAlertCircle
// } from 'react-icons/fi';
// import { HexColorPicker } from 'react-colorful';
// import { motion, AnimatePresence } from 'framer-motion';
// import toast from 'react-hot-toast';

// // Icon mapping for rendering
// const iconMap = {
//   FiBook: FiBook,
//   FiCode: FiCode,
//   FiCpu: FiCpu,
//   FiDatabase: FiDatabase,
//   FiGlobe: FiGlobe,
//   FiLayers: FiLayers,
//   FiMusic: FiMusic,
//   FiPenTool: FiPenTool,
//   FiTrendingUp: FiTrendingUp,
//   FiZap: FiZap,
//   FiActivity: FiActivity,
//   FiAperture: FiAperture,
//   FiBox: FiBox,
//   FiCloud: FiCloud,
//   FiCommand: FiCommand,
//   FiCompass: FiCompass,
//   FiHeart: FiHeart,
//   FiTarget: FiTarget,
//   FiAward: FiAward,
// };

// // Professional icon options
// const iconOptions = [
//   { name: 'FiBook', component: FiBook, label: 'Book' },
//   { name: 'FiCode', component: FiCode, label: 'Code' },
//   { name: 'FiCpu', component: FiCpu, label: 'CPU' },
//   { name: 'FiDatabase', component: FiDatabase, label: 'Database' },
//   { name: 'FiGlobe', component: FiGlobe, label: 'Globe' },
//   { name: 'FiLayers', component: FiLayers, label: 'Layers' },
//   { name: 'FiMusic', component: FiMusic, label: 'Music' },
//   { name: 'FiPenTool', component: FiPenTool, label: 'Design' },
//   { name: 'FiTrendingUp', component: FiTrendingUp, label: 'Analytics' },
//   { name: 'FiZap', component: FiZap, label: 'Energy' },
//   { name: 'FiActivity', component: FiActivity, label: 'Activity' },
//   { name: 'FiAperture', component: FiAperture, label: 'Focus' },
//   { name: 'FiBox', component: FiBox, label: 'Package' },
//   { name: 'FiCloud', component: FiCloud, label: 'Cloud' },
//   { name: 'FiCommand', component: FiCommand, label: 'Command' },
//   { name: 'FiCompass', component: FiCompass, label: 'Navigate' },
//   { name: 'FiHeart', component: FiHeart, label: 'Favorite' },
//   { name: 'FiTarget', component: FiTarget, label: 'Target' },
//   { name: 'FiAward', component: FiAward, label: 'Achievement' },
// ];

// // Predefined professional color palette
// const colorPresets = [
//   '#1F2937', '#111827', '#374151', '#4B5563',
//   '#DC2626', '#EA580C', '#D97706', '#CA8A04',
//   '#65A30D', '#16A34A', '#059669', '#0D9488',
//   '#0891B2', '#0284C7', '#2563EB', '#4F46E5',
//   '#7C3AED', '#9333EA', '#C026D3', '#DB2777',
// ];

// const SubjectForm = ({ subject, onSubmit, onClose, isLoading = false, onUploadImage }) => {
//   const [formData, setFormData] = useState({
//     title: '',
//     description: '',
//     icon: 'FiBook',
//     color: '#1F2937',
//     thumbnailUrl: '',
//   });
  
//   const [showColorPicker, setShowColorPicker] = useState(false);
//   const [errors, setErrors] = useState({});
//   const [touched, setTouched] = useState({});
//   const [imagePreview, setImagePreview] = useState(null);
//   const [uploadingImage, setUploadingImage] = useState(false);
//   const [uploadProgress, setUploadProgress] = useState(0);
//   const [selectedFile, setSelectedFile] = useState(null);
  
//   const fileInputRef = useRef(null);
//   const uploadAbortController = useRef(null);

//   // Initialize form data
//   useEffect(() => {
//     if (subject) {
//       setFormData({
//         title: subject.title || '',
//         description: subject.description || '',
//         icon: subject.icon || 'FiBook',
//         color: subject.color || '#1F2937',
//         thumbnailUrl: subject.thumbnailUrl || '',
//       });
//       if (subject.thumbnailUrl) {
//         setImagePreview(subject.thumbnailUrl);
//       }
//     }
//   }, [subject]);

//   // Cleanup on unmount
//   useEffect(() => {
//     return () => {
//       if (uploadAbortController.current) {
//         uploadAbortController.current.abort();
//       }
//       // Revoke object URLs to prevent memory leaks
//       if (imagePreview && imagePreview.startsWith('blob:')) {
//         URL.revokeObjectURL(imagePreview);
//       }
//     };
//   }, [imagePreview]);

//   // ============================================
//   // VALIDATION
//   // ============================================
//   const validateForm = () => {
//     const newErrors = {};

//     if (!formData.title.trim()) {
//       newErrors.title = 'Title is required';
//     } else if (formData.title.trim().length < 2) {
//       newErrors.title = 'Title must be at least 2 characters';
//     } else if (formData.title.trim().length > 50) {
//       newErrors.title = 'Title must be less than 50 characters';
//     }

//     if (formData.description && formData.description.length > 200) {
//       newErrors.description = 'Description must be less than 200 characters';
//     }

//     setErrors(newErrors);
//     return Object.keys(newErrors).length === 0;
//   };

//   const handleBlur = (field) => {
//     setTouched({ ...touched, [field]: true });
//     validateForm();
//   };

//   // ============================================
//   // IMAGE UPLOAD HANDLER (PRODUCTION READY)
//   // ============================================
//   const handleImageUpload = async (file) => {
//     const operationId = `image-upload-${Date.now()}`;
    
//     try {
//       console.log('🔵 [ImageUpload] Starting upload...', { 
//         operationId,
//         fileName: file.name, 
//         fileSize: file.size,
//         fileType: file.type 
//       });

//       // Validate file exists
//       if (!file) {
//         throw new Error('No file selected');
//       }

//       // Validate file type
//       const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
//       if (!validTypes.includes(file.type.toLowerCase())) {
//         throw new Error('Invalid file type. Please use JPEG, PNG, GIF, or WebP.');
//       }

//       // Validate file size (5MB)
//       const maxSize = 5 * 1024 * 1024; // 5MB
//       if (file.size > maxSize) {
//         throw new Error('Image size must be less than 5MB');
//       }

//       setUploadingImage(true);
//       setUploadProgress(10);

//       // Create local preview immediately
//       const previewUrl = URL.createObjectURL(file);
//       setImagePreview(previewUrl);
//       setUploadProgress(20);

//       console.log('✅ [ImageUpload] Local preview created', { previewUrl });

//       // Upload to Firebase Storage (if handler provided)
//       if (onUploadImage && typeof onUploadImage === 'function') {
//         console.log('🔵 [ImageUpload] Uploading to Firebase...');
        
//         setUploadProgress(30);

//         // Create abort controller for cancellation
//         uploadAbortController.current = new AbortController();

//         try {
//           // Call the upload function
//           const downloadUrl = await onUploadImage(file);
          
//           setUploadProgress(90);

//           if (!downloadUrl) {
//             throw new Error('Upload failed: No URL returned');
//           }

//           console.log('✅ [ImageUpload] Firebase upload successful', { downloadUrl });

//           // Update form data with Firebase URL
//           setFormData(prev => ({
//             ...prev,
//             thumbnailUrl: downloadUrl
//           }));

//           // Revoke local preview and use Firebase URL
//           if (previewUrl.startsWith('blob:')) {
//             URL.revokeObjectURL(previewUrl);
//           }
//           setImagePreview(downloadUrl);
//           setUploadProgress(100);

//           toast.success('Image uploaded successfully!');

//         } catch (uploadError) {
//           console.error('❌ [ImageUpload] Firebase upload failed:', uploadError);
          
//           // Keep local preview but warn user
//           console.warn('⚠️ [ImageUpload] Using local preview as fallback');
          
//           setFormData(prev => ({
//             ...prev,
//             thumbnailUrl: previewUrl // Use local URL as fallback
//           }));

//           // Show specific error messages
//           if (uploadError.message.includes('permission')) {
//             toast.error('Permission denied. Please check storage rules.');
//           } else if (uploadError.message.includes('network')) {
//             toast.error('Network error. Image will be saved locally.');
//           } else {
//             toast.error('Upload failed. Using local preview.');
//           }
//         }

//       } else {
//         // No upload handler - use local preview only
//         console.log('⚠️ [ImageUpload] No upload handler provided, using local preview');
        
//         setFormData(prev => ({
//           ...prev,
//           thumbnailUrl: previewUrl
//         }));

//         setUploadProgress(100);
//         toast.success('Image selected (local preview)');
//       }

//       setSelectedFile(file);

//       console.log('✅ [ImageUpload] Upload process completed', { operationId });

//     } catch (error) {
//       console.error('❌ [ImageUpload] Error:', error);
      
//       // Clear preview on error
//       setImagePreview(null);
//       setSelectedFile(null);
//       setFormData(prev => ({
//         ...prev,
//         thumbnailUrl: ''
//       }));

//       // Show user-friendly error
//       toast.error(error.message || 'Failed to upload image');

//     } finally {
//       setUploadingImage(false);
//       setUploadProgress(0);
//       uploadAbortController.current = null;
//     }
//   };

//   // ============================================
//   // IMAGE SELECTION HANDLER
//   // ============================================
//   const handleImageSelect = async (e) => {
//     const file = e.target.files?.[0];
    
//     if (!file) {
//       console.log('⚠️ [ImageSelect] No file selected');
//       return;
//     }

//     console.log('🔵 [ImageSelect] File selected:', {
//       name: file.name,
//       size: `${(file.size / 1024).toFixed(2)} KB`,
//       type: file.type
//     });

//     await handleImageUpload(file);
//   };

//   // ============================================
//   // REMOVE IMAGE HANDLER
//   // ============================================
//   const handleRemoveImage = () => {
//     console.log('🗑️ [RemoveImage] Removing image...');

//     // Revoke object URL to prevent memory leak
//     if (imagePreview && imagePreview.startsWith('blob:')) {
//       URL.revokeObjectURL(imagePreview);
//     }

//     setImagePreview(null);
//     setSelectedFile(null);
//     setFormData(prev => ({
//       ...prev,
//       thumbnailUrl: ''
//     }));

//     // Clear file input
//     if (fileInputRef.current) {
//       fileInputRef.current.value = '';
//     }

//     toast.success('Image removed');
//     console.log('✅ [RemoveImage] Image removed successfully');
//   };

//   // ============================================
//   // CANCEL UPLOAD HANDLER
//   // ============================================
//   const handleCancelUpload = () => {
//     if (uploadAbortController.current) {
//       uploadAbortController.current.abort();
//       console.log('⚠️ [CancelUpload] Upload cancelled by user');
//     }
//     setUploadingImage(false);
//     setUploadProgress(0);
//     toast.info('Upload cancelled');
//   };

//   // ============================================
//   // FORM SUBMISSION
//   // ============================================
//   const handleSubmit = (e) => {
//     e.preventDefault();
    
//     console.log('🔵 [FormSubmit] Submitting form...', {
//       isEditing: !!subject,
//       formData
//     });

//     setTouched({ title: true, description: true });

//     if (validateForm()) {
//       if (formData.title.trim()) {
//         onSubmit(formData);
        
//         if (!subject) {
//           // Reset form after create
//           setFormData({ 
//             title: '', 
//             description: '', 
//             icon: 'FiBook', 
//             color: '#1F2937', 
//             thumbnailUrl: '' 
//           });
//           setTouched({});
//           setErrors({});
//           setImagePreview(null);
//           setSelectedFile(null);
          
//           if (fileInputRef.current) {
//             fileInputRef.current.value = '';
//           }
//         }

//         console.log('✅ [FormSubmit] Form submitted successfully');
//       }
//     } else {
//       console.warn('⚠️ [FormSubmit] Validation failed', errors);
//       toast.error('Please fix the errors before submitting');
//     }
//   };

//   // ============================================
//   // CLOSE HANDLER
//   // ============================================
//   const handleClose = () => {
//     if (!isLoading && !uploadingImage) {
//       // Cleanup
//       if (imagePreview && imagePreview.startsWith('blob:')) {
//         URL.revokeObjectURL(imagePreview);
//       }

//       onClose();
//       setTouched({});
//       setErrors({});
      
//       console.log('✅ [FormClose] Form closed');
//     }
//   };

//   // Get selected icon component
//   const SelectedIconComponent = iconMap[formData.icon] || FiBook;

//   // Check if form is disabled
//   const isFormDisabled = isLoading || uploadingImage;

//   return (
//     <AnimatePresence>
//       <motion.div
//         initial={{ opacity: 0 }}
//         animate={{ opacity: 1 }}
//         exit={{ opacity: 0 }}
//         className="fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm flex items-center justify-center p-4 z-50"
//         onClick={handleClose}
//       >
//         <motion.div
//           initial={{ opacity: 0, scale: 0.95, y: 20 }}
//           animate={{ opacity: 1, scale: 1, y: 0 }}
//           exit={{ opacity: 0, scale: 0.95, y: 20 }}
//           transition={{ type: 'spring', duration: 0.5 }}
//           className="bg-white rounded-2xl sm:rounded-3xl shadow-2xl max-w-[95%] sm:max-w-lg lg:max-w-2xl w-full max-h-[95vh] sm:max-h-[90vh] overflow-y-auto border border-gray-200"
//           onClick={(e) => e.stopPropagation()}
//         >
//           {/* Header */}
//           <div className="sticky top-0 z-10 flex justify-between items-center p-4 sm:p-6 lg:p-7 border-b border-gray-200 bg-gradient-to-br from-gray-900 via-gray-800 to-black rounded-t-2xl sm:rounded-t-3xl">
//             <div className="flex items-center gap-3">
//               <div className="bg-white/10 backdrop-blur-sm p-2 sm:p-2.5 rounded-xl border border-white/20">
//                 <SelectedIconComponent className="text-white text-xl sm:text-2xl" strokeWidth={2} />
//               </div>
//               <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-white">
//                 {subject ? 'Edit Subject' : 'Create Subject'}
//               </h2>
//             </div>
//             <motion.button
//               whileHover={{ scale: 1.1, rotate: 90 }}
//               whileTap={{ scale: 0.9 }}
//               onClick={handleClose}
//               disabled={isFormDisabled}
//               className="text-gray-300 hover:text-white transition-all p-2 hover:bg-white/10 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed"
//               type="button"
//             >
//               <FiX size={24} strokeWidth={2.5} />
//             </motion.button>
//           </div>

//           <form onSubmit={handleSubmit} className="p-4 sm:p-6 lg:p-8 space-y-5 sm:space-y-6">
            
//             {/* ============================================ */}
//             {/* THUMBNAIL IMAGE UPLOAD */}
//             {/* ============================================ */}
//             <div>
//               <label className="block text-xs sm:text-sm font-bold text-gray-900 mb-3 uppercase tracking-wide">
//                 Thumbnail Image (Optional)
//               </label>
              
//               <div className="space-y-3">
//                 {imagePreview ? (
//                   /* Image Preview */
//                   <div className="relative rounded-xl sm:rounded-2xl overflow-hidden border-2 border-gray-200 group">
//                     <img
//                       src={imagePreview}
//                       alt="Thumbnail preview"
//                       className="w-full h-40 sm:h-48 lg:h-56 object-cover"
//                     />
                    
//                     {/* Overlay Actions */}
//                     <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
//                       <motion.button
//                         whileHover={{ scale: 1.1 }}
//                         whileTap={{ scale: 0.9 }}
//                         type="button"
//                         onClick={() => fileInputRef.current?.click()}
//                         disabled={uploadingImage}
//                         className="p-3 bg-white rounded-xl text-gray-900 hover:bg-gray-100 transition-colors disabled:opacity-50"
//                         title="Replace image"
//                       >
//                         <FiUpload size={20} />
//                       </motion.button>
//                       <motion.button
//                         whileHover={{ scale: 1.1 }}
//                         whileTap={{ scale: 0.9 }}
//                         type="button"
//                         onClick={handleRemoveImage}
//                         disabled={uploadingImage}
//                         className="p-3 bg-red-500 rounded-xl text-white hover:bg-red-600 transition-colors disabled:opacity-50"
//                         title="Remove image"
//                       >
//                         <FiTrash2 size={20} />
//                       </motion.button>
//                     </div>

//                     {/* Upload Progress Overlay */}
//                     {uploadingImage && (
//                       <div className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center gap-3">
//                         <div className="relative w-16 h-16">
//                           <svg className="w-16 h-16 transform -rotate-90">
//                             <circle
//                               cx="32"
//                               cy="32"
//                               r="28"
//                               stroke="rgba(255,255,255,0.2)"
//                               strokeWidth="4"
//                               fill="none"
//                             />
//                             <circle
//                               cx="32"
//                               cy="32"
//                               r="28"
//                               stroke="white"
//                               strokeWidth="4"
//                               fill="none"
//                               strokeDasharray={`${2 * Math.PI * 28}`}
//                               strokeDashoffset={`${2 * Math.PI * 28 * (1 - uploadProgress / 100)}`}
//                               className="transition-all duration-300"
//                             />
//                           </svg>
//                           <div className="absolute inset-0 flex items-center justify-center">
//                             <span className="text-white text-sm font-bold">{uploadProgress}%</span>
//                           </div>
//                         </div>
//                         <span className="text-white text-sm font-medium">Uploading...</span>
//                         <button
//                           type="button"
//                           onClick={handleCancelUpload}
//                           className="px-4 py-2 bg-white/20 hover:bg-white/30 text-white rounded-lg text-xs font-medium transition-colors"
//                         >
//                           Cancel
//                         </button>
//                       </div>
//                     )}
//                   </div>
//                 ) : (
//                   /* Upload Button */
//                   <motion.button
//                     whileHover={{ scale: isFormDisabled ? 1 : 1.02 }}
//                     whileTap={{ scale: isFormDisabled ? 1 : 0.98 }}
//                     type="button"
//                     onClick={() => fileInputRef.current?.click()}
//                     disabled={isFormDisabled}
//                     className="w-full h-40 sm:h-48 lg:h-56 border-2 border-dashed border-gray-300 rounded-xl sm:rounded-2xl flex flex-col items-center justify-center gap-3 bg-gray-50 hover:bg-gray-100 hover:border-gray-400 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
//                   >
//                     <div className="p-4 bg-gray-200 rounded-full">
//                       <FiImage className="text-gray-500" size={32} />
//                     </div>
//                     <div className="text-center px-4">
//                       <p className="text-sm sm:text-base font-semibold text-gray-700">
//                         Click to upload thumbnail
//                       </p>
//                       <p className="text-xs sm:text-sm text-gray-500 mt-1">
//                         JPEG, PNG, GIF or WebP (Max 5MB)
//                       </p>
//                     </div>
//                   </motion.button>
//                 )}

//                 {/* Hidden File Input */}
//                 <input
//                   ref={fileInputRef}
//                   type="file"
//                   accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
//                   onChange={handleImageSelect}
//                   disabled={isFormDisabled}
//                   className="hidden"
//                 />

//                 {/* Upload Info */}
//                 {selectedFile && !uploadingImage && (
//                   <div className="flex items-center gap-2 text-xs text-gray-600 bg-gray-50 p-2 rounded-lg">
//                     <FiImage size={14} />
//                     <span className="font-medium">{selectedFile.name}</span>
//                     <span className="text-gray-400">•</span>
//                     <span>{(selectedFile.size / 1024).toFixed(2)} KB</span>
//                   </div>
//                 )}
//               </div>
//             </div>

//             {/* ============================================ */}
//             {/* TITLE FIELD */}
//             {/* ============================================ */}
//             <div>
//               <label className="block text-xs sm:text-sm font-bold text-gray-900 mb-2 uppercase tracking-wide">
//                 Title <span className="text-red-600">*</span>
//               </label>
//               <input
//                 type="text"
//                 value={formData.title}
//                 onChange={(e) => setFormData({ ...formData, title: e.target.value })}
//                 onBlur={() => handleBlur('title')}
//                 disabled={isFormDisabled}
//                 className={`w-full px-4 py-3 sm:py-3.5 lg:py-4 border-2 rounded-xl sm:rounded-2xl transition-all duration-300 text-sm sm:text-base font-medium ${
//                   errors.title && touched.title
//                     ? 'border-red-500 focus:ring-2 focus:ring-red-500 focus:border-red-500 bg-red-50'
//                     : 'border-gray-200 focus:ring-2 focus:ring-gray-900 focus:border-gray-900 bg-gray-50 hover:bg-white'
//                 } disabled:opacity-50 disabled:cursor-not-allowed`}
//                 placeholder="e.g., Mathematics, Physics, Web Development"
//                 required
//                 maxLength={50}
//               />
//               {errors.title && touched.title && (
//                 <motion.p
//                   initial={{ opacity: 0, y: -10 }}
//                   animate={{ opacity: 1, y: 0 }}
//                   className="text-red-600 text-xs sm:text-sm mt-2 font-medium flex items-center gap-1"
//                 >
//                   <FiAlertCircle size={14} />
//                   {errors.title}
//                 </motion.p>
//               )}
//               <p className="text-xs text-gray-500 mt-1.5">
//                 {formData.title.length}/50 characters
//               </p>
//             </div>

//             {/* ============================================ */}
//             {/* DESCRIPTION FIELD */}
//             {/* ============================================ */}
//             <div>
//               <label className="block text-xs sm:text-sm font-bold text-gray-900 mb-2 uppercase tracking-wide">
//                 Description (Optional)
//               </label>
//               <textarea
//                 value={formData.description}
//                 onChange={(e) => setFormData({ ...formData, description: e.target.value })}
//                 onBlur={() => handleBlur('description')}
//                 disabled={isFormDisabled}
//                 rows="3"
//                 className={`w-full px-4 py-3 sm:py-3.5 border-2 rounded-xl sm:rounded-2xl transition-all duration-300 text-sm sm:text-base resize-none font-medium ${
//                   errors.description && touched.description
//                     ? 'border-red-500 focus:ring-2 focus:ring-red-500 focus:border-red-500 bg-red-50'
//                     : 'border-gray-200 focus:ring-2 focus:ring-gray-900 focus:border-gray-900 bg-gray-50 hover:bg-white'
//                 } disabled:opacity-50 disabled:cursor-not-allowed`}
//                 placeholder="Brief description about this subject..."
//                 maxLength={200}
//               />
//               {errors.description && touched.description && (
//                 <motion.p
//                   initial={{ opacity: 0, y: -10 }}
//                   animate={{ opacity: 1, y: 0 }}
//                   className="text-red-600 text-xs sm:text-sm mt-2 font-medium flex items-center gap-1"
//                 >
//                   <FiAlertCircle size={14} />
//                   {errors.description}
//                 </motion.p>
//               )}
//               <p className="text-xs text-gray-500 mt-1.5">
//                 {formData.description?.length || 0}/200 characters
//               </p>
//             </div>

//             {/* ============================================ */}
//             {/* ICON SELECTION */}
//             {/* ============================================ */}
//             <div>
//               <label className="block text-xs sm:text-sm font-bold text-gray-900 mb-3 uppercase tracking-wide">
//                 Icon
//               </label>
//               <div className="grid grid-cols-5 sm:grid-cols-7 lg:grid-cols-9 gap-2 sm:gap-3">
//                 {iconOptions.map((iconOption) => {
//                   const IconComponent = iconOption.component;
//                   return (
//                     <motion.button
//                       key={iconOption.name}
//                       type="button"
//                       onClick={() => setFormData({ ...formData, icon: iconOption.name })}
//                       disabled={isFormDisabled}
//                       whileHover={{ scale: isFormDisabled ? 1 : 1.1 }}
//                       whileTap={{ scale: isFormDisabled ? 1 : 0.95 }}
//                       className={`p-3 sm:p-4 rounded-xl sm:rounded-2xl transition-all duration-300 border-2 disabled:opacity-50 disabled:cursor-not-allowed ${
//                         formData.icon === iconOption.name
//                           ? 'bg-gradient-to-br from-gray-900 to-black text-white border-gray-900 shadow-lg'
//                           : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100 hover:border-gray-300 hover:text-gray-900'
//                       }`}
//                       title={iconOption.label}
//                     >
//                       <IconComponent className="w-5 h-5 sm:w-6 sm:h-6 mx-auto" strokeWidth={2} />
//                     </motion.button>
//                   );
//                 })}
//               </div>
//             </div>

//             {/* ============================================ */}
//             {/* COLOR THEME */}
//             {/* ============================================ */}
//             <div>
//               <label className="block text-xs sm:text-sm font-bold text-gray-900 mb-3 uppercase tracking-wide">
//                 Color Theme
//               </label>
              
//               {/* Color Presets */}
//               <div className="grid grid-cols-10 gap-2 sm:gap-2.5 mb-4">
//                 {colorPresets.map((color) => (
//                   <motion.button
//                     key={color}
//                     type="button"
//                     onClick={() => setFormData({ ...formData, color })}
//                     disabled={isFormDisabled}
//                     whileHover={{ scale: isFormDisabled ? 1 : 1.15 }}
//                     whileTap={{ scale: isFormDisabled ? 1 : 0.95 }}
//                     className={`w-full aspect-square rounded-lg sm:rounded-xl border-2 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm hover:shadow-md ${
//                       formData.color === color
//                         ? 'border-gray-900 ring-2 ring-gray-900 ring-offset-2'
//                         : 'border-white hover:border-gray-300'
//                     }`}
//                     style={{ backgroundColor: color }}
//                     title={color}
//                   />
//                 ))}
//               </div>

//               {/* Custom Color Picker */}
//               <div className="space-y-3">
//                 <button
//                   type="button"
//                   onClick={() => setShowColorPicker(!showColorPicker)}
//                   disabled={isFormDisabled}
//                   className="w-full flex items-center gap-3 sm:gap-4 p-3 sm:p-4 bg-gray-50 hover:bg-gray-100 border-2 border-gray-200 hover:border-gray-300 rounded-xl sm:rounded-2xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
//                 >
//                   <div
//                     className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl border-2 border-white shadow-lg flex-shrink-0"
//                     style={{ backgroundColor: formData.color }}
//                   />
//                   <div className="flex-1 text-left">
//                     <p className="text-xs sm:text-sm text-gray-900 font-bold">
//                       {showColorPicker ? 'Hide' : 'Show'} Custom Color Picker
//                     </p>
//                     <p className="text-xs sm:text-sm text-gray-600 font-mono font-semibold mt-0.5">
//                       {formData.color}
//                     </p>
//                   </div>
//                   <motion.div
//                     animate={{ rotate: showColorPicker ? 180 : 0 }}
//                     transition={{ duration: 0.3 }}
//                   >
//                     <FiChevronDown className="text-gray-600" size={20} />
//                   </motion.div>
//                 </button>

//                 <AnimatePresence>
//                   {showColorPicker && (
//                     <motion.div
//                       initial={{ opacity: 0, height: 0 }}
//                       animate={{ opacity: 1, height: 'auto' }}
//                       exit={{ opacity: 0, height: 0 }}
//                       transition={{ duration: 0.3 }}
//                       className="overflow-hidden"
//                     >
//                       <div className="p-4 bg-gray-50 rounded-xl sm:rounded-2xl border-2 border-gray-200">
//                         <HexColorPicker
//                           color={formData.color}
//                           onChange={(color) => setFormData({ ...formData, color })}
//                           className="mx-auto w-full max-w-[280px]"
//                         />
//                       </div>
//                     </motion.div>
//                   )}
//                 </AnimatePresence>
//               </div>
//             </div>

//             {/* ============================================ */}
//             {/* ACTION BUTTONS */}
//             {/* ============================================ */}
//             <div className="flex flex-col sm:flex-row gap-3 pt-4 sm:pt-6 border-t border-gray-200">
//               <motion.button
//                 whileHover={{ scale: isFormDisabled ? 1 : 1.02 }}
//                 whileTap={{ scale: isFormDisabled ? 1 : 0.98 }}
//                 type="submit"
//                 disabled={isFormDisabled}
//                 className="flex-1 px-6 py-3 sm:py-3.5 lg:py-4 bg-gradient-to-r from-gray-900 via-gray-800 to-black text-white rounded-xl sm:rounded-2xl hover:from-black hover:via-gray-900 hover:to-gray-800 transition-all duration-300 font-bold shadow-lg hover:shadow-2xl disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base flex items-center justify-center gap-2"
//               >
//                 {isLoading ? (
//                   <>
//                     <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
//                       <circle
//                         className="opacity-25"
//                         cx="12"
//                         cy="12"
//                         r="10"
//                         stroke="currentColor"
//                         strokeWidth="4"
//                         fill="none"
//                       />
//                       <path
//                         className="opacity-75"
//                         fill="currentColor"
//                         d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
//                       />
//                     </svg>
//                     <span>{subject ? 'Updating...' : 'Creating...'}</span>
//                   </>
//                 ) : uploadingImage ? (
//                   <>
//                     <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
//                       <circle
//                         className="opacity-25"
//                         cx="12"
//                         cy="12"
//                         r="10"
//                         stroke="currentColor"
//                         strokeWidth="4"
//                         fill="none"
//                       />
//                       <path
//                         className="opacity-75"
//                         fill="currentColor"
//                         d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
//                       />
//                     </svg>
//                     <span>Uploading Image...</span>
//                   </>
//                 ) : (
//                   <span>{subject ? 'Update Subject' : 'Create Subject'}</span>
//                 )}
//               </motion.button>
              
//               <motion.button
//                 whileHover={{ scale: isFormDisabled ? 1 : 1.02 }}
//                 whileTap={{ scale: isFormDisabled ? 1 : 0.98 }}
//                 type="button"
//                 onClick={handleClose}
//                 disabled={isFormDisabled}
//                 className="px-6 py-3 sm:py-3.5 lg:py-4 bg-gray-200 text-gray-900 rounded-xl sm:rounded-2xl hover:bg-gray-300 transition-all duration-300 font-bold disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base"
//               >
//                 Cancel
//               </motion.button>
//             </div>
//           </form>
//         </motion.div>
//       </motion.div>
//     </AnimatePresence>
//   );
// };

// export default SubjectForm; 
import { useState, useEffect, useRef } from 'react';
import { 
  FiX, 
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
  FiChevronDown,
  FiImage,
  FiUpload,
  FiTrash2,
  FiAlertCircle
} from 'react-icons/fi';
import { HexColorPicker } from 'react-colorful';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';

// ============================================
// ICON MAPPING
// ============================================
const iconMap = {
  FiBook: FiBook,
  FiCode: FiCode,
  FiCpu: FiCpu,
  FiDatabase: FiDatabase,
  FiGlobe: FiGlobe,
  FiLayers: FiLayers,
  FiMusic: FiMusic,
  FiPenTool: FiPenTool,
  FiTrendingUp: FiTrendingUp,
  FiZap: FiZap,
  FiActivity: FiActivity,
  FiAperture: FiAperture,
  FiBox: FiBox,
  FiCloud: FiCloud,
  FiCommand: FiCommand,
  FiCompass: FiCompass,
  FiHeart: FiHeart,
  FiTarget: FiTarget,
  FiAward: FiAward,
};

// ============================================
// ICON OPTIONS
// ============================================
const iconOptions = [
  { name: 'FiBook', component: FiBook, label: 'Book' },
  { name: 'FiCode', component: FiCode, label: 'Code' },
  { name: 'FiCpu', component: FiCpu, label: 'CPU' },
  { name: 'FiDatabase', component: FiDatabase, label: 'Database' },
  { name: 'FiGlobe', component: FiGlobe, label: 'Globe' },
  { name: 'FiLayers', component: FiLayers, label: 'Layers' },
  { name: 'FiMusic', component: FiMusic, label: 'Music' },
  { name: 'FiPenTool', component: FiPenTool, label: 'Design' },
  { name: 'FiTrendingUp', component: FiTrendingUp, label: 'Analytics' },
  { name: 'FiZap', component: FiZap, label: 'Energy' },
  { name: 'FiActivity', component: FiActivity, label: 'Activity' },
  { name: 'FiAperture', component: FiAperture, label: 'Focus' },
  { name: 'FiBox', component: FiBox, label: 'Package' },
  { name: 'FiCloud', component: FiCloud, label: 'Cloud' },
  { name: 'FiCommand', component: FiCommand, label: 'Command' },
  { name: 'FiCompass', component: FiCompass, label: 'Navigate' },
  { name: 'FiHeart', component: FiHeart, label: 'Favorite' },
  { name: 'FiTarget', component: FiTarget, label: 'Target' },
  { name: 'FiAward', component: FiAward, label: 'Achievement' },
];

// ============================================
// COLOR PRESETS
// ============================================
const colorPresets = [
  '#1F2937', '#111827', '#374151', '#4B5563',
  '#DC2626', '#EA580C', '#D97706', '#CA8A04',
  '#65A30D', '#16A34A', '#059669', '#0D9488',
  '#0891B2', '#0284C7', '#2563EB', '#4F46E5',
  '#7C3AED', '#9333EA', '#C026D3', '#DB2777',
];

// ============================================
// IMAGE COMPRESSION HELPER (Base64 - FREE)
// ============================================
const compressImageToBase64 = (file, onProgress) => {
  return new Promise((resolve, reject) => {
    onProgress && onProgress(20);
    
    const reader = new FileReader();
    
    reader.onload = (event) => {
      onProgress && onProgress(40);
      
      const img = new Image();
      
      img.onload = () => {
        try {
          onProgress && onProgress(60);
          
          const canvas = document.createElement('canvas');
          const ctx = canvas.getContext('2d');
          
          // Max dimensions for thumbnail (600px)
          let { width, height } = img;
          const maxDimension = 600;
          
          if (width > maxDimension || height > maxDimension) {
            if (width > height) {
              height = Math.round((height / width) * maxDimension);
              width = maxDimension;
            } else {
              width = Math.round((width / height) * maxDimension);
              height = maxDimension;
            }
          }
          
          canvas.width = width;
          canvas.height = height;
          ctx.drawImage(img, 0, 0, width, height);
          
          onProgress && onProgress(80);
          
          // Compress to JPEG with quality adjustment
          let quality = 0.6;
          let compressedBase64 = canvas.toDataURL('image/jpeg', quality);
          
          // Check size and reduce quality if needed (target < 400KB)
          let sizeInKB = (compressedBase64.length * 0.75) / 1024;
          
          if (sizeInKB > 400) {
            quality = 0.4;
            compressedBase64 = canvas.toDataURL('image/jpeg', quality);
            sizeInKB = (compressedBase64.length * 0.75) / 1024;
          }
          
          if (sizeInKB > 450) {
            quality = 0.3;
            compressedBase64 = canvas.toDataURL('image/jpeg', quality);
            sizeInKB = (compressedBase64.length * 0.75) / 1024;
          }
          
          onProgress && onProgress(100);
          
          console.log('📦 Image compressed:', {
            originalSize: `${(file.size / 1024).toFixed(2)}KB`,
            compressedSize: `${sizeInKB.toFixed(2)}KB`,
            dimensions: `${width}x${height}`,
            quality: quality
          });
          
          resolve(compressedBase64);
          
        } catch (error) {
          console.error('Canvas error:', error);
          reject(new Error('Failed to compress image'));
        }
      };
      
      img.onerror = () => reject(new Error('Failed to load image'));
      img.src = event.target.result;
    };
    
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
};

// ============================================
// MAIN COMPONENT
// ============================================
const SubjectForm = ({ subject, onSubmit, onClose, isLoading = false }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    icon: 'FiBook',
    color: '#1F2937',
    thumbnailUrl: '',
  });
  
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [imagePreview, setImagePreview] = useState(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [selectedFile, setSelectedFile] = useState(null);
  
  const fileInputRef = useRef(null);

  // ============================================
  // INITIALIZE FORM DATA
  // ============================================
  useEffect(() => {
    if (subject) {
      setFormData({
        title: subject.title || '',
        description: subject.description || '',
        icon: subject.icon || 'FiBook',
        color: subject.color || '#1F2937',
        thumbnailUrl: subject.thumbnailUrl || '',
      });
      if (subject.thumbnailUrl) {
        setImagePreview(subject.thumbnailUrl);
      }
    }
  }, [subject]);

  // ============================================
  // VALIDATION
  // ============================================
  const validateForm = () => {
    const newErrors = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Title is required';
    } else if (formData.title.trim().length < 2) {
      newErrors.title = 'Title must be at least 2 characters';
    } else if (formData.title.trim().length > 50) {
      newErrors.title = 'Title must be less than 50 characters';
    }

    if (formData.description && formData.description.length > 200) {
      newErrors.description = 'Description must be less than 200 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleBlur = (field) => {
    setTouched({ ...touched, [field]: true });
    validateForm();
  };

  // ============================================
  // IMAGE UPLOAD HANDLER (Base64 - FREE, No Firebase Storage)
  // ============================================
  const handleImageUpload = async (file) => {
    const operationId = `image-upload-${Date.now()}`;
    
    try {
      console.log('🔵 [ImageUpload] Starting...', { 
        operationId,
        fileName: file.name, 
        fileSize: `${(file.size / 1024).toFixed(2)}KB`,
        fileType: file.type 
      });

      // Validate file exists
      if (!file) {
        throw new Error('No file selected');
      }

      // Validate file type
      const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
      if (!validTypes.includes(file.type.toLowerCase())) {
        throw new Error('Invalid file type. Please use JPEG, PNG, GIF, or WebP.');
      }

      // Validate file size (5MB max before compression)
      const maxSize = 5 * 1024 * 1024;
      if (file.size > maxSize) {
        throw new Error('Image size must be less than 5MB');
      }

      setUploadingImage(true);
      setUploadProgress(10);

      // Compress and convert to base64 locally (No Firebase Storage needed!)
      const compressedBase64 = await compressImageToBase64(file, (progress) => {
        setUploadProgress(progress);
      });

      console.log('✅ [ImageUpload] Compression complete', {
        originalSize: `${(file.size / 1024).toFixed(2)}KB`,
        compressedSize: `${((compressedBase64.length * 0.75) / 1024).toFixed(2)}KB`
      });

      // Set preview and form data
      setImagePreview(compressedBase64);
      setFormData(prev => ({
        ...prev,
        thumbnailUrl: compressedBase64
      }));
      setSelectedFile(file);

      setUploadProgress(100);
      toast.success('Image added successfully!');

      console.log('✅ [ImageUpload] Complete', { operationId });

    } catch (error) {
      console.error('❌ [ImageUpload] Error:', error);
      
      // Clear on error
      setImagePreview(null);
      setSelectedFile(null);
      setFormData(prev => ({
        ...prev,
        thumbnailUrl: ''
      }));

      toast.error(error.message || 'Failed to process image');

    } finally {
      setUploadingImage(false);
      setUploadProgress(0);
    }
  };

  // ============================================
  // IMAGE SELECTION HANDLER
  // ============================================
  const handleImageSelect = async (e) => {
    const file = e.target.files?.[0];
    
    if (!file) {
      console.log('⚠️ [ImageSelect] No file selected');
      return;
    }

    console.log('🔵 [ImageSelect] File selected:', {
      name: file.name,
      size: `${(file.size / 1024).toFixed(2)} KB`,
      type: file.type
    });

    await handleImageUpload(file);
  };

  // ============================================
  // REMOVE IMAGE HANDLER
  // ============================================
  const handleRemoveImage = () => {
    console.log('🗑️ [RemoveImage] Removing image...');

    setImagePreview(null);
    setSelectedFile(null);
    setFormData(prev => ({
      ...prev,
      thumbnailUrl: ''
    }));

    // Clear file input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }

    toast.success('Image removed');
    console.log('✅ [RemoveImage] Image removed successfully');
  };

  // ============================================
  // FORM SUBMISSION
  // ============================================
  const handleSubmit = (e) => {
    e.preventDefault();
    
    console.log('🔵 [FormSubmit] Submitting form...', {
      isEditing: !!subject,
      hasImage: !!formData.thumbnailUrl
    });

    setTouched({ title: true, description: true });

    if (validateForm()) {
      if (formData.title.trim()) {
        onSubmit(formData);
        
        if (!subject) {
          // Reset form after create
          setFormData({ 
            title: '', 
            description: '', 
            icon: 'FiBook', 
            color: '#1F2937', 
            thumbnailUrl: '' 
          });
          setTouched({});
          setErrors({});
          setImagePreview(null);
          setSelectedFile(null);
          
          if (fileInputRef.current) {
            fileInputRef.current.value = '';
          }
        }

        console.log('✅ [FormSubmit] Form submitted successfully');
      }
    } else {
      console.warn('⚠️ [FormSubmit] Validation failed', errors);
      toast.error('Please fix the errors before submitting');
    }
  };

  // ============================================
  // CLOSE HANDLER
  // ============================================
  const handleClose = () => {
    if (!isLoading && !uploadingImage) {
      onClose();
      setTouched({});
      setErrors({});
      console.log('✅ [FormClose] Form closed');
    }
  };

  // Get selected icon component
  const SelectedIconComponent = iconMap[formData.icon] || FiBook;

  // Check if form is disabled
  const isFormDisabled = isLoading || uploadingImage;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm flex items-center justify-center p-4 z-50"
        onClick={handleClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ type: 'spring', duration: 0.5 }}
          className="bg-white rounded-2xl sm:rounded-3xl shadow-2xl max-w-[95%] sm:max-w-lg lg:max-w-2xl w-full max-h-[95vh] sm:max-h-[90vh] overflow-y-auto border border-gray-200"
          onClick={(e) => e.stopPropagation()}
        >
          {/* ============================================ */}
          {/* HEADER */}
          {/* ============================================ */}
          <div className="sticky top-0 z-10 flex justify-between items-center p-4 sm:p-6 lg:p-7 border-b border-gray-200 bg-gradient-to-br from-gray-900 via-gray-800 to-black rounded-t-2xl sm:rounded-t-3xl">
            <div className="flex items-center gap-3">
              <div className="bg-white/10 backdrop-blur-sm p-2 sm:p-2.5 rounded-xl border border-white/20">
                <SelectedIconComponent className="text-white text-xl sm:text-2xl" strokeWidth={2} />
              </div>
              <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-white">
                {subject ? 'Edit Subject' : 'Create Subject'}
              </h2>
            </div>
            <motion.button
              whileHover={{ scale: 1.1, rotate: 90 }}
              whileTap={{ scale: 0.9 }}
              onClick={handleClose}
              disabled={isFormDisabled}
              className="text-gray-300 hover:text-white transition-all p-2 hover:bg-white/10 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed"
              type="button"
            >
              <FiX size={24} strokeWidth={2.5} />
            </motion.button>
          </div>

          {/* ============================================ */}
          {/* FORM */}
          {/* ============================================ */}
          <form onSubmit={handleSubmit} className="p-4 sm:p-6 lg:p-8 space-y-5 sm:space-y-6">
            
            {/* ============================================ */}
            {/* THUMBNAIL IMAGE UPLOAD (Base64 - FREE) */}
            {/* ============================================ */}
            <div>
              <label className="block text-xs sm:text-sm font-bold text-gray-900 mb-3 uppercase tracking-wide">
                Thumbnail Image <span className="text-gray-500 font-normal normal-case">(Optional, max 5MB)</span>
              </label>
              
              <div className="space-y-3">
                {imagePreview ? (
                  /* Image Preview */
                  <div className="relative rounded-xl sm:rounded-2xl overflow-hidden border-2 border-gray-200 group">
                    <img
                      src={imagePreview}
                      alt="Thumbnail preview"
                      className="w-full h-40 sm:h-48 lg:h-56 object-cover"
                    />
                    
                    {/* Overlay Actions */}
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={uploadingImage}
                        className="p-3 bg-white rounded-xl text-gray-900 hover:bg-gray-100 transition-colors disabled:opacity-50"
                        title="Replace image"
                      >
                        <FiUpload size={20} />
                      </motion.button>
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        type="button"
                        onClick={handleRemoveImage}
                        disabled={uploadingImage}
                        className="p-3 bg-red-500 rounded-xl text-white hover:bg-red-600 transition-colors disabled:opacity-50"
                        title="Remove image"
                      >
                        <FiTrash2 size={20} />
                      </motion.button>
                    </div>

                    {/* Upload Progress Overlay */}
                    {uploadingImage && (
                      <div className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center gap-3">
                        <div className="relative w-16 h-16">
                          <svg className="w-16 h-16 transform -rotate-90">
                            <circle
                              cx="32"
                              cy="32"
                              r="28"
                              stroke="rgba(255,255,255,0.2)"
                              strokeWidth="4"
                              fill="none"
                            />
                            <circle
                              cx="32"
                              cy="32"
                              r="28"
                              stroke="white"
                              strokeWidth="4"
                              fill="none"
                              strokeDasharray={`${2 * Math.PI * 28}`}
                              strokeDashoffset={`${2 * Math.PI * 28 * (1 - uploadProgress / 100)}`}
                              className="transition-all duration-300"
                            />
                          </svg>
                          <div className="absolute inset-0 flex items-center justify-center">
                            <span className="text-white text-sm font-bold">{uploadProgress}%</span>
                          </div>
                        </div>
                        <span className="text-white text-sm font-medium">Processing...</span>
                      </div>
                    )}
                  </div>
                ) : (
                  /* Upload Button */
                  <motion.button
                    whileHover={{ scale: isFormDisabled ? 1 : 1.02 }}
                    whileTap={{ scale: isFormDisabled ? 1 : 0.98 }}
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isFormDisabled}
                    className="w-full h-40 sm:h-48 lg:h-56 border-2 border-dashed border-gray-300 rounded-xl sm:rounded-2xl flex flex-col items-center justify-center gap-3 bg-gray-50 hover:bg-gray-100 hover:border-gray-400 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {uploadingImage ? (
                      <div className="flex flex-col items-center gap-2">
                        <div className="w-10 h-10 border-4 border-gray-400 border-t-transparent rounded-full animate-spin"></div>
                        <span className="text-gray-600 text-sm font-medium">Processing...</span>
                      </div>
                    ) : (
                      <>
                        <div className="p-4 bg-gray-200 rounded-full">
                          <FiImage className="text-gray-500" size={32} />
                        </div>
                        <div className="text-center px-4">
                          <p className="text-sm sm:text-base font-semibold text-gray-700">
                            Click to upload thumbnail
                          </p>
                          <p className="text-xs sm:text-sm text-gray-500 mt-1">
                            JPEG, PNG, GIF or WebP (Auto-compressed to ~400KB)
                          </p>
                        </div>
                      </>
                    )}
                  </motion.button>
                )}

                {/* Hidden File Input */}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
                  onChange={handleImageSelect}
                  disabled={isFormDisabled}
                  className="hidden"
                />

                {/* File Info */}
                {selectedFile && !uploadingImage && (
                  <div className="flex items-center gap-2 text-xs text-gray-600 bg-green-50 border border-green-200 p-2 rounded-lg">
                    <FiImage size={14} className="text-green-600" />
                    <span className="font-medium text-green-700">{selectedFile.name}</span>
                    <span className="text-green-500">•</span>
                    <span className="text-green-600">Compressed & Ready ✓</span>
                  </div>
                )}
              </div>
            </div>

            {/* ============================================ */}
            {/* TITLE FIELD */}
            {/* ============================================ */}
            <div>
              <label className="block text-xs sm:text-sm font-bold text-gray-900 mb-2 uppercase tracking-wide">
                Title <span className="text-red-600">*</span>
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                onBlur={() => handleBlur('title')}
                disabled={isFormDisabled}
                className={`w-full px-4 py-3 sm:py-3.5 lg:py-4 border-2 rounded-xl sm:rounded-2xl transition-all duration-300 text-sm sm:text-base font-medium ${
                  errors.title && touched.title
                    ? 'border-red-500 focus:ring-2 focus:ring-red-500 focus:border-red-500 bg-red-50'
                    : 'border-gray-200 focus:ring-2 focus:ring-gray-900 focus:border-gray-900 bg-gray-50 hover:bg-white'
                } disabled:opacity-50 disabled:cursor-not-allowed`}
                placeholder="e.g., Mathematics, Physics, Web Development"
                required
                maxLength={50}
              />
              {errors.title && touched.title && (
                <motion.p
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-red-600 text-xs sm:text-sm mt-2 font-medium flex items-center gap-1"
                >
                  <FiAlertCircle size={14} />
                  {errors.title}
                </motion.p>
              )}
              <p className="text-xs text-gray-500 mt-1.5">
                {formData.title.length}/50 characters
              </p>
            </div>

            {/* ============================================ */}
            {/* DESCRIPTION FIELD */}
            {/* ============================================ */}
            <div>
              <label className="block text-xs sm:text-sm font-bold text-gray-900 mb-2 uppercase tracking-wide">
                Description <span className="text-gray-500 font-normal normal-case">(Optional)</span>
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                onBlur={() => handleBlur('description')}
                disabled={isFormDisabled}
                rows="3"
                className={`w-full px-4 py-3 sm:py-3.5 border-2 rounded-xl sm:rounded-2xl transition-all duration-300 text-sm sm:text-base resize-none font-medium ${
                  errors.description && touched.description
                    ? 'border-red-500 focus:ring-2 focus:ring-red-500 focus:border-red-500 bg-red-50'
                    : 'border-gray-200 focus:ring-2 focus:ring-gray-900 focus:border-gray-900 bg-gray-50 hover:bg-white'
                } disabled:opacity-50 disabled:cursor-not-allowed`}
                placeholder="Brief description about this subject..."
                maxLength={200}
              />
              {errors.description && touched.description && (
                <motion.p
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-red-600 text-xs sm:text-sm mt-2 font-medium flex items-center gap-1"
                >
                  <FiAlertCircle size={14} />
                  {errors.description}
                </motion.p>
              )}
              <p className="text-xs text-gray-500 mt-1.5">
                {formData.description?.length || 0}/200 characters
              </p>
            </div>

            {/* ============================================ */}
            {/* ICON SELECTION */}
            {/* ============================================ */}
            <div>
              <label className="block text-xs sm:text-sm font-bold text-gray-900 mb-3 uppercase tracking-wide">
                Icon
              </label>
              <div className="grid grid-cols-5 sm:grid-cols-7 lg:grid-cols-9 gap-2 sm:gap-3">
                {iconOptions.map((iconOption) => {
                  const IconComponent = iconOption.component;
                  return (
                    <motion.button
                      key={iconOption.name}
                      type="button"
                      onClick={() => setFormData({ ...formData, icon: iconOption.name })}
                      disabled={isFormDisabled}
                      whileHover={{ scale: isFormDisabled ? 1 : 1.1 }}
                      whileTap={{ scale: isFormDisabled ? 1 : 0.95 }}
                      className={`p-3 sm:p-4 rounded-xl sm:rounded-2xl transition-all duration-300 border-2 disabled:opacity-50 disabled:cursor-not-allowed ${
                        formData.icon === iconOption.name
                          ? 'bg-gradient-to-br from-gray-900 to-black text-white border-gray-900 shadow-lg'
                          : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100 hover:border-gray-300 hover:text-gray-900'
                      }`}
                      title={iconOption.label}
                    >
                      <IconComponent className="w-5 h-5 sm:w-6 sm:h-6 mx-auto" strokeWidth={2} />
                    </motion.button>
                  );
                })}
              </div>
            </div>

            {/* ============================================ */}
            {/* COLOR THEME */}
            {/* ============================================ */}
            <div>
              <label className="block text-xs sm:text-sm font-bold text-gray-900 mb-3 uppercase tracking-wide">
                Color Theme
              </label>
              
              {/* Color Presets */}
              <div className="grid grid-cols-10 gap-2 sm:gap-2.5 mb-4">
                {colorPresets.map((color) => (
                  <motion.button
                    key={color}
                    type="button"
                    onClick={() => setFormData({ ...formData, color })}
                    disabled={isFormDisabled}
                    whileHover={{ scale: isFormDisabled ? 1 : 1.15 }}
                    whileTap={{ scale: isFormDisabled ? 1 : 0.95 }}
                    className={`w-full aspect-square rounded-lg sm:rounded-xl border-2 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm hover:shadow-md ${
                      formData.color === color
                        ? 'border-gray-900 ring-2 ring-gray-900 ring-offset-2'
                        : 'border-white hover:border-gray-300'
                    }`}
                    style={{ backgroundColor: color }}
                    title={color}
                  />
                ))}
              </div>

              {/* Custom Color Picker */}
              <div className="space-y-3">
                <button
                  type="button"
                  onClick={() => setShowColorPicker(!showColorPicker)}
                  disabled={isFormDisabled}
                  className="w-full flex items-center gap-3 sm:gap-4 p-3 sm:p-4 bg-gray-50 hover:bg-gray-100 border-2 border-gray-200 hover:border-gray-300 rounded-xl sm:rounded-2xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <div
                    className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl border-2 border-white shadow-lg flex-shrink-0"
                    style={{ backgroundColor: formData.color }}
                  />
                  <div className="flex-1 text-left">
                    <p className="text-xs sm:text-sm text-gray-900 font-bold">
                      {showColorPicker ? 'Hide' : 'Show'} Custom Color Picker
                    </p>
                    <p className="text-xs sm:text-sm text-gray-600 font-mono font-semibold mt-0.5">
                      {formData.color}
                    </p>
                  </div>
                  <motion.div
                    animate={{ rotate: showColorPicker ? 180 : 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <FiChevronDown className="text-gray-600" size={20} />
                  </motion.div>
                </button>

                <AnimatePresence>
                  {showColorPicker && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.3 }}
                      className="overflow-hidden"
                    >
                      <div className="p-4 bg-gray-50 rounded-xl sm:rounded-2xl border-2 border-gray-200">
                        <HexColorPicker
                          color={formData.color}
                          onChange={(color) => setFormData({ ...formData, color })}
                          className="mx-auto w-full max-w-[280px]"
                        />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* ============================================ */}
            {/* ACTION BUTTONS */}
            {/* ============================================ */}
            <div className="flex flex-col sm:flex-row gap-3 pt-4 sm:pt-6 border-t border-gray-200">
              <motion.button
                whileHover={{ scale: isFormDisabled ? 1 : 1.02 }}
                whileTap={{ scale: isFormDisabled ? 1 : 0.98 }}
                type="submit"
                disabled={isFormDisabled}
                className="flex-1 px-6 py-3 sm:py-3.5 lg:py-4 bg-gradient-to-r from-gray-900 via-gray-800 to-black text-white rounded-xl sm:rounded-2xl hover:from-black hover:via-gray-900 hover:to-gray-800 transition-all duration-300 font-bold shadow-lg hover:shadow-2xl disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <>
                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    <span>{subject ? 'Updating...' : 'Creating...'}</span>
                  </>
                ) : uploadingImage ? (
                  <>
                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    <span>Processing Image...</span>
                  </>
                ) : (
                  <span>{subject ? 'Update Subject' : 'Create Subject'}</span>
                )}
              </motion.button>
              
              <motion.button
                whileHover={{ scale: isFormDisabled ? 1 : 1.02 }}
                whileTap={{ scale: isFormDisabled ? 1 : 0.98 }}
                type="button"
                onClick={handleClose}
                disabled={isFormDisabled}
                className="px-6 py-3 sm:py-3.5 lg:py-4 bg-gray-200 text-gray-900 rounded-xl sm:rounded-2xl hover:bg-gray-300 transition-all duration-300 font-bold disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base"
              >
                Cancel
              </motion.button>
            </div>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default SubjectForm;