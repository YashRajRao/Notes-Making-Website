// import { useState } from 'react';
// import { useDropzone } from 'react-dropzone';
// import { FiImage, FiX, FiZoomIn, FiTrash2, FiLink } from 'react-icons/fi';
// import { useUpload } from '../../hooks/useUpload';
// import toast from 'react-hot-toast';
// import { motion, AnimatePresence } from 'framer-motion';

// const ImageGallery = ({ images = [], onImagesChange }) => {
//   const { uploadToCloudinary, uploading, progress } = useUpload();
//   const [localImages, setLocalImages] = useState(images);
//   const [selectedImage, setSelectedImage] = useState(null);
//   const [showUrlInput, setShowUrlInput] = useState(false);
//   const [imageUrl, setImageUrl] = useState('');

//   const onDrop = async (acceptedFiles) => {
//     if (acceptedFiles.length === 0) return;

//     const uploadPromises = acceptedFiles.map(async (file) => {
//       const result = await uploadToCloudinary(file, 'image');
//       if (result) {
//         return {
//           url: result.url,
//           publicId: result.publicId,
//           caption: '',
//           uploadedAt: new Date().toISOString(),
//           width: 0,
//           height: 0,
//         };
//       }
//       return null;
//     });

//     const uploadedImages = await Promise.all(uploadPromises);
//     const validImages = uploadedImages.filter((img) => img !== null);

//     const updatedImages = [...localImages, ...validImages];
//     setLocalImages(updatedImages);
//     onImagesChange(updatedImages);
//   };

//   const { getRootProps, getInputProps, isDragActive } = useDropzone({
//     onDrop,
//     accept: {
//       'image/*': ['.png', '.jpg', '.jpeg', '.gif', '.webp', '.svg'],
//     },
//     maxSize: 5 * 1024 * 1024, // 5MB
//     multiple: true,
//   });

//   const addImageByUrl = () => {
//     if (!imageUrl.trim()) {
//       toast.error('Please enter a valid URL');
//       return;
//     }

//     const newImage = {
//       url: imageUrl,
//       publicId: null,
//       caption: '',
//       uploadedAt: new Date().toISOString(),
//       width: 0,
//       height: 0,
//     };

//     const updatedImages = [...localImages, newImage];
//     setLocalImages(updatedImages);
//     onImagesChange(updatedImages);
//     setImageUrl('');
//     setShowUrlInput(false);
//     toast.success('Image added!');
//   };

//   const removeImage = (index) => {
//     const updatedImages = localImages.filter((_, i) => i !== index);
//     setLocalImages(updatedImages);
//     onImagesChange(updatedImages);
//     toast.success('Image removed');
//   };

//   const updateCaption = (index, caption) => {
//     const updatedImages = [...localImages];
//     updatedImages[index].caption = caption;
//     setLocalImages(updatedImages);
//     onImagesChange(updatedImages);
//   };

//   const handlePaste = async (e) => {
//     const items = e.clipboardData?.items;
//     if (!items) return;

//     for (let i = 0; i < items.length; i++) {
//       if (items[i].type.indexOf('image') !== -1) {
//         const blob = items[i].getAsFile();
//         if (blob) {
//           const result = await uploadToCloudinary(blob, 'image');
//           if (result) {
//             const newImage = {
//               url: result.url,
//               publicId: result.publicId,
//               caption: '',
//               uploadedAt: new Date().toISOString(),
//               width: 0,
//               height: 0,
//             };
//             const updatedImages = [...localImages, newImage];
//             setLocalImages(updatedImages);
//             onImagesChange(updatedImages);
//             toast.success('Image pasted!');
//           }
//         }
//       }
//     }
//   };

//   return (
//     <div className="space-y-4" onPaste={handlePaste}>
//       <div className="flex gap-2">
//         <div {...getRootProps()} className="flex-1">
//           <input {...getInputProps()} />
//           <div
//             className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all ${
//               isDragActive
//                 ? 'border-purple-500 bg-purple-50'
//                 : 'border-gray-300 hover:border-purple-400 hover:bg-gray-50'
//             }`}
//           >
//             <FiImage className="mx-auto text-3xl text-gray-400 mb-2" />
//             {uploading ? (
//               <div className="space-y-2">
//                 <p className="text-gray-600 font-medium">Uploading... {progress}%</p>
//                 <div className="w-full bg-gray-200 rounded-full h-2">
//                   <div
//                     className="bg-purple-600 h-2 rounded-full transition-all duration-300"
//                     style={{ width: `${progress}%` }}
//                   />
//                 </div>
//               </div>
//             ) : (
//               <>
//                 <p className="text-gray-700 font-medium text-sm mb-1">
//                   {isDragActive ? 'Drop images here...' : 'Upload Images'}
//                 </p>
//                 <p className="text-gray-500 text-xs">
//                   Drag & drop, click, or paste (Ctrl+V)
//                 </p>
//               </>
//             )}
//           </div>
//         </div>

//         <button
//           type="button" 
      
//           onClick={(e) => {
//             e.stopPropagation();  // ✅ PREVENT BUBBLING
//             setShowUrlInput(!showUrlInput);
//           }}
//           className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
//           title="Add by URL"
//         >
//           <FiLink />
//           <span className="hidden sm:inline">URL</span>
//         </button>
//       </div>

//       {showUrlInput && (
//         <motion.div
//           initial={{ opacity: 0, height: 0 }}
//           animate={{ opacity: 1, height: 'auto' }}
//           exit={{ opacity: 0, height: 0 }}
//           className="flex gap-2"
//         >
//           <input
//             type="url"
//             value={imageUrl}
//              onClick={(e) => e.stopPropagation()} 
//             onChange={(e) => setImageUrl(e.target.value)}
//             placeholder="Enter image URL..."
//             className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
//            onKeyPress={(e) => {
//               if (e.key === 'Enter') {
//                 e.preventDefault();  // ✅ PREVENT FORM SUBMIT
//                 addImageByUrl();
//               }
//             }}
//           />
//           <button
//             type="button"
//         onClick={(e) => {
//               e.stopPropagation();  // ✅ PREVENT BUBBLING
//               addImageByUrl();
//             }}
//             className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
//           >
//             Add
//           </button>
//         </motion.div>
//       )}

//       <AnimatePresence>
//         {localImages.length > 0 && (
//           <motion.div
//             initial={{ opacity: 0 }}
//             animate={{ opacity: 1 }}
//             exit={{ opacity: 0 }}
//             className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4"
//           >
//             {localImages.map((image, index) => (
//               <motion.div
//                 key={index}
//                 initial={{ opacity: 0, scale: 0.8 }}
//                 animate={{ opacity: 1, scale: 1 }}
//                 exit={{ opacity: 0, scale: 0.8 }}
//                 className="relative group"
//               >
//                 <div className="aspect-square rounded-lg overflow-hidden bg-gray-100 border-2 border-gray-200">
//                   <img
//                     src={image.url}
//                     alt={image.caption || `Image ${index + 1}`}
//                     className="w-full h-full object-cover cursor-pointer hover:scale-110 transition-transform duration-300"
//                     onClick={() => setSelectedImage(image)}
//                   />
//                 </div>

//                 <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
//                   <button 
//                     type="button"
//                     onClick={() => setSelectedImage(image)}
//                     className="p-1.5 bg-white rounded-lg shadow-lg hover:bg-gray-100 transition-colors"
//                     title="View full size"
//                   >
//                     <FiZoomIn size={16} />
//                   </button>
//                   <button
//                     type="button"
//                     onClick={() => removeImage(index)}
//                     className="p-1.5 bg-white text-red-600 rounded-lg shadow-lg hover:bg-red-50 transition-colors"
//                     title="Remove"
//                   >
//                     <FiTrash2 size={16} />
//                   </button>
//                 </div>

//                 <input
//                   type="text"
//                   value={image.caption}
//                   onChange={(e) => updateCaption(index, e.target.value)}
//                   placeholder="Add caption..."
//                   className="mt-2 w-full px-2 py-1 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-purple-500 focus:border-transparent"
//                 />
//               </motion.div>
//             ))}
//           </motion.div>
//         )}
//       </AnimatePresence>

//       {/* Lightbox */}
//       <AnimatePresence>
//         {selectedImage && (
//           <motion.div
//             initial={{ opacity: 0 }}
//             animate={{ opacity: 1 }}
//             exit={{ opacity: 0 }}
//             className="fixed inset-0 bg-black bg-opacity-90 z-50 flex items-center justify-center p-4"
//             onClick={() => setSelectedImage(null)}
//           >
//             <button
//               type="button"
//               onClick={() => setSelectedImage(null)}
//               className="absolute top-4 right-4 p-2 bg-white rounded-full hover:bg-gray-100 transition-colors"
//             >
//               <FiX size={24} />
//             </button>
//             <motion.img

//               initial={{ scale: 0.8 }}
//               animate={{ scale: 1 }}
//               exit={{ scale: 0.8 }}
//               src={selectedImage.url}
//               alt={selectedImage.caption}
//               className="max-w-full max-h-full object-contain"
//               onClick={(e) => e.stopPropagation()}
//             />
//             {selectedImage.caption && (
//               <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-white bg-opacity-90 px-4 py-2 rounded-lg">
//                 <p className="text-gray-800 font-medium">{selectedImage.caption}</p>
//               </div>
//             )}
//           </motion.div>
//         )}
//       </AnimatePresence>
//     </div>
//   );
// };

// export default ImageGallery; 
import { useState, useEffect, useRef, useId } from 'react';
import { useDropzone } from 'react-dropzone';
import { FiImage, FiX, FiZoomIn, FiTrash2, FiLink } from 'react-icons/fi';
import { useUpload } from '../../hooks/useUpload';
import { hasUnmanagedAttachment } from '../../utils/deletionSafety';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';

const ImageGallery = ({ images = [], onImagesChange, onUploadChange, onDraftChange }) => {
  const { uploadToCloudinary, uploading, progress } = useUpload();
  const [localImages, setLocalImages] = useState(images);
  const imagesRef = useRef(images);
  const uploadingRef = useRef(false);
  const [batchUploading, setBatchUploading] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [imageUrl, setImageUrl] = useState('');
  const urlInputId = useId();

  useEffect(() => {
    setLocalImages(images);
    imagesRef.current = images;
  }, [images]);

  useEffect(() => { onDraftChange?.(!!imageUrl.trim()); }, [imageUrl, onDraftChange]);

  const onDrop = async (acceptedFiles) => {
    if (acceptedFiles.length === 0 || uploadingRef.current) return;
    uploadingRef.current = true;
    setBatchUploading(true);
    onUploadChange?.(1);
    try {
      const uploadPromises = acceptedFiles.map(async (file) => {
        const result = await uploadToCloudinary(file, 'image');
        if (result) {
          return {
            url: result.url,
            publicId: result.publicId,
            ...(result.managedAssetId ? { managedAssetId: result.managedAssetId } : {}),
            caption: '',
            uploadedAt: new Date().toISOString(),
            width: 0,
            height: 0,
          };
        }
        return null;
      });

      const uploadedImages = await Promise.all(uploadPromises);
      const validImages = uploadedImages.filter((img) => img !== null);

      if (validImages.length === 0) return;

      const updatedImages = [...imagesRef.current, ...validImages];
      setLocalImages(updatedImages);
      imagesRef.current = updatedImages;
      onImagesChange(updatedImages);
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
      'image/*': ['.png', '.jpg', '.jpeg', '.gif', '.webp', '.svg'],
    },
    maxSize: 5 * 1024 * 1024,
    multiple: true,
  });

  const addImageByUrl = () => {
    const trimmedUrl = imageUrl.trim();
    if (!trimmedUrl) {
      toast.error('Please enter a valid URL');
      return;
    }

    const normalizedUrl = /^(?:https?:\/\/|data:image\/)/i.test(trimmedUrl)
      ? trimmedUrl
      : `https://${trimmedUrl}`;

    try {
      new URL(normalizedUrl);
    } catch {
      toast.error('Please enter a valid URL');
      return;
    }

    const newImage = {
      url: normalizedUrl,
      publicId: null,
      caption: '',
      uploadedAt: new Date().toISOString(),
      width: 0,
      height: 0,
    };

    const updatedImages = [...localImages, newImage];
    imagesRef.current = updatedImages;
    setLocalImages(updatedImages);
    onImagesChange(updatedImages);
    setImageUrl('');
    setShowUrlInput(false);
    toast.success('Image added!');
  };

  const removeImage = (index) => {
    const updatedImages = localImages.filter((_, i) => i !== index);
    imagesRef.current = updatedImages;
    setLocalImages(updatedImages);
    onImagesChange(updatedImages);
    if (hasUnmanagedAttachment(localImages[index])) toast.error('Image removed from the draft only; the cloud file is not deleted.');
    else toast.success('Image removed');
  };

  const updateCaption = (index, caption) => {
    const updatedImages = localImages.map((item, i) =>
      i === index ? { ...item, caption } : item
    );
    imagesRef.current = updatedImages;
    setLocalImages(updatedImages);
    onImagesChange(updatedImages);
  };

  const handlePaste = async (e) => {
    const items = e.clipboardData?.items;
    if (!items || uploadingRef.current || !Array.from(items).some((item) => item.type.startsWith('image/'))) return;
    uploadingRef.current = true;
    setBatchUploading(true);
    onUploadChange?.(1);
    try {
      const pastedImages = [];
      for (let i = 0; i < items.length; i++) {
        if (items[i].type.indexOf('image') !== -1) {
          const blob = items[i].getAsFile();
          if (blob) {
            const result = await uploadToCloudinary(blob, 'image');
            if (result) {
              pastedImages.push({
                url: result.url,
                publicId: result.publicId,
                ...(result.managedAssetId ? { managedAssetId: result.managedAssetId } : {}),
                caption: '',
                uploadedAt: new Date().toISOString(),
                width: 0,
                height: 0,
              });
            }
          }
        }
      }

      if (pastedImages.length > 0) {
        const updatedImages = [...imagesRef.current, ...pastedImages];
        setLocalImages(updatedImages);
        imagesRef.current = updatedImages;
        onImagesChange(updatedImages);
      }
    } finally {
      uploadingRef.current = false;
      setBatchUploading(false);
      onUploadChange?.(-1);
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6" onPaste={handlePaste}>
      {/* Upload Controls */}
      <div className="flex flex-col sm:flex-row sm:items-start gap-3">
        <div {...getRootProps()} className="flex-1">
          <input {...getInputProps()} />
          <div
            className={`relative border-2 border-dashed rounded-2xl p-6 sm:p-8 text-center cursor-pointer transition-all duration-300 ${
              isDragActive
                ? 'border-gray-900 bg-gray-50 scale-[1.02]'
                : 'border-gray-300 hover:border-gray-400 hover:bg-gray-50'
            }`}
          >
            <div className={`w-12 h-12 sm:w-14 sm:h-14 mx-auto rounded-full flex items-center justify-center mb-3 transition-all duration-300 ${
              isDragActive ? 'bg-gray-900 scale-110' : 'bg-gray-100'
            }`}>
              <FiImage className={`text-xl sm:text-2xl transition-colors ${
                isDragActive ? 'text-white' : 'text-gray-600'
              }`} />
            </div>

            {uploading || batchUploading ? (
              <div className="space-y-3">
                <p className="text-gray-900 font-semibold text-sm">Uploading...</p>
                <div className="w-full max-w-xs mx-auto bg-gray-200 rounded-full h-2 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    className="bg-gradient-to-r from-gray-700 to-black h-2"
                    transition={{ duration: 0.3 }}
                  />
                </div>
                <p className="text-xs font-medium text-gray-600">{progress}%</p>
              </div>
            ) : (
              <>
                <p className="text-gray-900 font-semibold text-sm mb-1">
                  {isDragActive ? 'Drop here' : 'Upload Images'}
                </p>
                <p className="text-gray-500 text-xs">
                  Drag & drop, click, or paste
                </p>
              </>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setShowUrlInput(!showUrlInput);
          }}
          className={`inline-flex shrink-0 self-start items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-500 focus-visible:ring-offset-2 ${
            showUrlInput
              ? 'border-gray-900 bg-gray-900 text-white hover:bg-black'
              : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300 hover:bg-gray-50'
          }`}
          aria-expanded={showUrlInput}
          aria-controls={urlInputId}
          title="Add by URL"
        >
          <FiLink size={16} aria-hidden="true" />
          <span>Add URL</span>
        </button>
      </div>

      {/* URL Input */}
      <AnimatePresence>
        {showUrlInput && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            id={urlInputId}
            className="flex flex-col sm:flex-row gap-2 rounded-xl border border-gray-200 bg-gray-50 p-3"
          >
            <input
              type="url"
              aria-label="Image URL"
              value={imageUrl}
              onClick={(e) => e.stopPropagation()}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="Enter image URL..."
              className="min-w-0 flex-1 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none transition-colors focus:border-gray-900 focus:ring-2 focus:ring-gray-200"
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addImageByUrl();
                }
              }}
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  addImageByUrl();
                }}
                className="flex-1 sm:flex-none rounded-lg bg-gray-900 px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-500 focus-visible:ring-offset-2"
              >
                Add
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowUrlInput(false);
                  setImageUrl('');
                }}
                className="flex-1 sm:flex-none rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-500 focus-visible:ring-offset-2"
              >
                Cancel
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Images Grid */}
      <AnimatePresence>
        {localImages.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4"
          >
            {localImages.map((image, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ delay: index * 0.03 }}
                className="group relative"
              >
                {/* Image Container */}
                <div className="aspect-square rounded-xl overflow-hidden bg-gray-100 border-2 border-gray-200 group-hover:border-gray-300 shadow-sm group-hover:shadow-lg transition-all duration-300">
                  <img
                    src={image.url}
                    alt={image.caption || `Image ${index + 1}`}
                    className="w-full h-full object-cover cursor-pointer transition-transform duration-500 group-hover:scale-110"
                    onClick={() => setSelectedImage(image)}
                  />
                </div>

                {/* Action Buttons */}
                <div className="absolute top-2 right-2 flex gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-200">
                  <button
                    type="button"
                    onClick={() => setSelectedImage(image)}
                    className="w-8 h-8 flex items-center justify-center bg-white/90 backdrop-blur-sm rounded-lg shadow-lg hover:bg-white transition-all active:scale-95"
                    title="View"
                  >
                    <FiZoomIn size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeImage(index)}
                    className="w-8 h-8 flex items-center justify-center bg-white/90 backdrop-blur-sm text-red-600 rounded-lg shadow-lg hover:bg-red-50 transition-all active:scale-95"
                    title="Remove"
                  >
                    <FiTrash2 size={14} />
                  </button>
                </div>

                {/* Caption Input */}
                <input
                  type="text"
                  value={image.caption}
                  onChange={(e) => updateCaption(index, e.target.value)}
                  placeholder="Add caption..."
                  className="mt-2 w-full px-3 py-2 text-xs sm:text-sm border-2 border-gray-200 rounded-lg focus:border-gray-900 focus:ring-4 focus:ring-gray-100 transition-all outline-none"
                />
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Lightbox */}
      <AnimatePresence>
        {selectedImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/95 backdrop-blur-sm z-[100] flex items-center justify-center p-4"
            onClick={() => setSelectedImage(null)}
          >
            <button
              type="button"
              onClick={() => setSelectedImage(null)}
              className="absolute top-4 right-4 w-11 h-11 flex items-center justify-center bg-white/10 backdrop-blur-md hover:bg-white/20 rounded-full text-white transition-all active:scale-95"
            >
              <FiX size={24} />
            </button>
            <motion.img
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              transition={{ duration: 0.3 }}
              src={selectedImage.url}
              alt={selectedImage.caption}
              className="max-w-full max-h-[85vh] object-contain rounded-lg"
              onClick={(e) => e.stopPropagation()}
            />
            {selectedImage.caption && (
              <div className="absolute bottom-6 left-1/2 -translate-x-1/2 max-w-2xl w-full mx-4">
                <div className="px-6 py-3 bg-white/10 backdrop-blur-md rounded-xl border border-white/20">
                  <p className="text-white text-center font-medium">{selectedImage.caption}</p>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ImageGallery;