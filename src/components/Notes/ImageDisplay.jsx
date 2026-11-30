// import { useEffect, useState } from 'react';
// import { FiX, FiDownload, FiChevronLeft, FiChevronRight, FiMaximize2 } from 'react-icons/fi';
// import { motion, AnimatePresence } from 'framer-motion';

// const ImageDisplay = ({ images = [] }) => {
//   const [lightboxOpen, setLightboxOpen] = useState(false);
//   const [currentIndex, setCurrentIndex] = useState(0);

//   if (!images || images.length === 0) {
//     return (
//       <div className="text-center py-6 text-gray-500">
//         <p className="text-sm">No images available</p>
//       </div>
//     );
//   }

//   const openLightbox = (index) => {
//     setCurrentIndex(index);
//     setLightboxOpen(true);
//   };

//   const closeLightbox = () => {
//     setLightboxOpen(false);
//   };

//   const goToPrevious = () => {
//     setCurrentIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
//   };

//   const goToNext = () => {
//     setCurrentIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
//   };

//   const handleDownload = async (url, index) => {
//     try {
//       const response = await fetch(url);
//       const blob = await response.blob();
//       const downloadUrl = window.URL.createObjectURL(blob);
//       const link = document.createElement('a');
//       link.href = downloadUrl;
//       link.download = `image-${index + 1}.jpg`;
//       document.body.appendChild(link);
//       link.click();
//       document.body.removeChild(link);
//       window.URL.revokeObjectURL(downloadUrl);
//     } catch (error) {
//       console.error('Download failed:', error);
//     }
//   };

//   // Keyboard navigation
//   const handleKeyDown = (e) => {
//     if (!lightboxOpen) return;
    
//     if (e.key === 'ArrowLeft') goToPrevious();
//     if (e.key === 'ArrowRight') goToNext();
//     if (e.key === 'Escape') closeLightbox();
//   };

//   useEffect(() => {
//     if (lightboxOpen) {
//       document.addEventListener('keydown', handleKeyDown);
//       return () => document.removeEventListener('keydown', handleKeyDown);
//     }
//   }, [lightboxOpen]);

//   return (
//     <>
//       {/* Images Grid */}
//       <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
//         {images.map((image, index) => (
//           <motion.div
//             key={index}
//             initial={{ opacity: 0, scale: 0.9 }}
//             animate={{ opacity: 1, scale: 1 }}
//             transition={{ delay: index * 0.05 }}
//             className="relative group aspect-square rounded-lg overflow-hidden bg-gray-100 border border-gray-200 shadow-sm hover:shadow-md transition-all cursor-pointer"
//             onClick={() => openLightbox(index)}
//           >
//             <img
//               src={image.url}
//               alt={image.caption || `Image ${index + 1}`}
//               className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
//               loading="lazy"
//               onError={(e) => {
//                 e.target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="100" height="100"%3E%3Crect fill="%23ddd" width="100" height="100"/%3E%3Ctext fill="%23999" x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle"%3EError%3C/text%3E%3C/svg%3E';
//               }}
//             />
            
//             {/* Overlay */}
//             <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-40 transition-all flex items-center justify-center">
//               <FiMaximize2 className="text-white opacity-0 group-hover:opacity-100 transition-opacity" size={24} />
//             </div>

//             {/* Caption */}
//             {image.caption && (
//               <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black to-transparent p-2 opacity-0 group-hover:opacity-100 transition-opacity">
//                 <p className="text-white text-xs truncate">{image.caption}</p>
//               </div>
//             )}
//           </motion.div>
//         ))}
//       </div>

//       {/* Lightbox */}
//       <AnimatePresence>
//         {lightboxOpen && (
//           <motion.div
//             initial={{ opacity: 0 }}
//             animate={{ opacity: 1 }}
//             exit={{ opacity: 0 }}
//             className="fixed inset-0 bg-black bg-opacity-95 z-[100] flex items-center justify-center p-4"
//             onClick={closeLightbox}
//           >
//             {/* Close Button */}
//             <button
//               onClick={closeLightbox}
//               className="absolute top-4 right-4 p-3 bg-white bg-opacity-10 hover:bg-opacity-20 rounded-full text-white transition-all z-10"
//               title="Close (Esc)"
//             >
//               <FiX size={24} />
//             </button>

//             {/* Download Button */}
//             <button
//               onClick={(e) => {
//                 e.stopPropagation();
//                 handleDownload(images[currentIndex].url, currentIndex);
//               }}
//               className="absolute top-4 right-20 p-3 bg-white bg-opacity-10 hover:bg-opacity-20 rounded-full text-white transition-all z-10"
//               title="Download"
//             >
//               <FiDownload size={24} />
//             </button>

//             {/* Counter */}
//             <div className="absolute top-4 left-4 px-4 py-2 bg-white bg-opacity-10 rounded-full text-white text-sm font-medium">
//               {currentIndex + 1} / {images.length}
//             </div>

//             {/* Previous Button */}
//             {images.length > 1 && (
//               <button
//                 onClick={(e) => {
//                   e.stopPropagation();
//                   goToPrevious();
//                 }}
//                 className="absolute left-4 top-1/2 -translate-y-1/2 p-3 bg-white bg-opacity-10 hover:bg-opacity-20 rounded-full text-white transition-all"
//                 title="Previous (←)"
//               >
//                 <FiChevronLeft size={28} />
//               </button>
//             )}

//             {/* Next Button */}
//             {images.length > 1 && (
//               <button
//                 onClick={(e) => {
//                   e.stopPropagation();
//                   goToNext();
//                 }}
//                 className="absolute right-4 top-1/2 -translate-y-1/2 p-3 bg-white bg-opacity-10 hover:bg-opacity-20 rounded-full text-white transition-all"
//                 title="Next (→)"
//               >
//                 <FiChevronRight size={28} />
//               </button>
//             )}

//             {/* Main Image */}
//             <motion.img
//               key={currentIndex}
//               initial={{ opacity: 0, scale: 0.9 }}
//               animate={{ opacity: 1, scale: 1 }}
//               exit={{ opacity: 0, scale: 0.9 }}
//               src={images[currentIndex].url}
//               alt={images[currentIndex].caption || `Image ${currentIndex + 1}`}
//               className="max-w-full max-h-full object-contain"
//               onClick={(e) => e.stopPropagation()}
//             />

//             {/* Caption */}
//             {images[currentIndex].caption && (
//               <div className="absolute bottom-4 left-1/2 -translate-x-1/2 px-6 py-3 bg-white bg-opacity-10 backdrop-blur-sm rounded-lg max-w-2xl">
//                 <p className="text-white text-center">{images[currentIndex].caption}</p>
//               </div>
//             )}
//           </motion.div>
//         )}
//       </AnimatePresence>
//     </>
//   );
// };

// export default ImageDisplay; 
import { useEffect, useState } from 'react';
import { FiX, FiDownload, FiChevronLeft, FiChevronRight, FiMaximize2 } from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';

const ImageDisplay = ({ images = [] }) => {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);

  const imageCount = images?.length || 0;

  useEffect(() => {
    if (!lightboxOpen || imageCount === 0) return;

    const handleKeyDown = (e) => {
      if (e.key === 'ArrowLeft') {
        setCurrentIndex((prev) => (prev === 0 ? imageCount - 1 : prev - 1));
      }
      if (e.key === 'ArrowRight') {
        setCurrentIndex((prev) => (prev === imageCount - 1 ? 0 : prev + 1));
      }
      if (e.key === 'Escape') {
        setLightboxOpen(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [lightboxOpen, imageCount]);

  if (!images || images.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 px-4">
        <div className="w-16 h-16 mb-4 rounded-full bg-gray-100 flex items-center justify-center">
          <FiMaximize2 className="text-gray-400" size={28} />
        </div>
        <p className="text-sm font-medium text-gray-500">No images available</p>
        <p className="text-xs text-gray-400 mt-1">Upload images to see them here</p>
      </div>
    );
  }

  const openLightbox = (index) => {
    setCurrentIndex(index);
    setLightboxOpen(true);
  };

  const closeLightbox = () => setLightboxOpen(false);
  const goToPrevious = () => setCurrentIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  const goToNext = () => setCurrentIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));

  const handleDownload = async (url, index) => {
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = `image-${index + 1}.jpg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(downloadUrl);
    } catch (error) {
      console.error('Download failed:', error);
    }
  };

  return (
    <>
      {/* Images Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
        {images.map((image, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.03, duration: 0.3 }}
            className="group relative aspect-square rounded-xl overflow-hidden bg-gray-100 border-2 border-gray-200 hover:border-gray-300 shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer"
            onClick={() => openLightbox(index)}
          >
            <img
              src={image.url}
              alt={image.caption || `Image ${index + 1}`}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              loading="lazy"
              onError={(e) => {
                e.target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="100" height="100"%3E%3Crect fill="%23f3f4f6" width="100" height="100"/%3E%3Ctext fill="%239ca3af" x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" font-size="12"%3EError%3C/text%3E%3C/svg%3E';
              }}
            />

            {/* Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/0 to-black/0 opacity-0 group-hover:opacity-100 transition-all duration-300">
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center transform scale-0 group-hover:scale-100 transition-transform duration-300">
                  <FiMaximize2 className="text-white" size={20} />
                </div>
              </div>
            </div>

            {/* Caption */}
            {image.caption && (
              <div className="absolute bottom-0 left-0 right-0 p-2.5 sm:p-3 bg-gradient-to-t from-black/80 to-transparent opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-300">
                <p className="text-white text-xs font-medium truncate">{image.caption}</p>
              </div>
            )}
          </motion.div>
        ))}
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {lightboxOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/95 backdrop-blur-sm z-[100] flex items-center justify-center p-4"
            onClick={closeLightbox}
          >
            {/* Top Bar */}
            <div className="absolute top-0 left-0 right-0 p-4 flex items-center justify-between bg-gradient-to-b from-black/50 to-transparent">
              <div className="px-4 py-2 bg-white/10 backdrop-blur-md rounded-full text-white text-sm font-semibold">
                {currentIndex + 1} / {images.length}
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDownload(images[currentIndex].url, currentIndex);
                  }}
                  className="w-10 h-10 sm:w-11 sm:h-11 flex items-center justify-center bg-white/10 backdrop-blur-md hover:bg-white/20 rounded-full text-white transition-all active:scale-95"
                  title="Download"
                >
                  <FiDownload size={20} />
                </button>
                <button
                  onClick={closeLightbox}
                  className="w-10 h-10 sm:w-11 sm:h-11 flex items-center justify-center bg-white/10 backdrop-blur-md hover:bg-white/20 rounded-full text-white transition-all active:scale-95"
                  title="Close (Esc)"
                >
                  <FiX size={22} />
                </button>
              </div>
            </div>

            {/* Navigation Buttons */}
            {images.length > 1 && (
              <>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    goToPrevious();
                  }}
                  className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 flex items-center justify-center bg-white/10 backdrop-blur-md hover:bg-white/20 rounded-full text-white transition-all active:scale-95 z-10"
                  title="Previous (←)"
                >
                  <FiChevronLeft size={28} />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    goToNext();
                  }}
                  className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 flex items-center justify-center bg-white/10 backdrop-blur-md hover:bg-white/20 rounded-full text-white transition-all active:scale-95 z-10"
                  title="Next (→)"
                >
                  <FiChevronRight size={28} />
                </button>
              </>
            )}

            {/* Main Image */}
            <motion.img
              key={currentIndex}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.3 }}
              src={images[currentIndex].url}
              alt={images[currentIndex].caption || `Image ${currentIndex + 1}`}
              className="max-w-full max-h-[85vh] object-contain rounded-lg"
              onClick={(e) => e.stopPropagation()}
            />

            {/* Caption */}
            {images[currentIndex].caption && (
              <div className="absolute bottom-6 left-1/2 -translate-x-1/2 max-w-2xl w-full mx-4">
                <div className="px-6 py-3 bg-white/10 backdrop-blur-md rounded-xl border border-white/20">
                  <p className="text-white text-center text-sm sm:text-base font-medium">
                    {images[currentIndex].caption}
                  </p>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default ImageDisplay;