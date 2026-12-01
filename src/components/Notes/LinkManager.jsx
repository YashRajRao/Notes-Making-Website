// import { useState } from 'react';
// import { FiLink, FiTrash2, FiExternalLink, FiYoutube, FiFileText } from 'react-icons/fi';
// import toast from 'react-hot-toast';
// import { motion, AnimatePresence } from 'framer-motion';

// const LinkManager = ({ links = [], onLinksChange }) => {
//   const [localLinks, setLocalLinks] = useState(links);
//   const [showAddForm, setShowAddForm] = useState(false);
//   const [newLink, setNewLink] = useState({
//     url: '',
//     title: '',
//     description: '',
//     category: 'reference', // reference, video, article, internal
//   });

//   const fetchLinkMetadata = async (url) => {
//     try {
//       // In production, use a backend service or API like LinkPreview, OpenGraph
//       // For now, we'll extract basic info from URL
//       const urlObj = new URL(url);
//       const hostname = urlObj.hostname.replace('www.', '');
      
//       // Detect YouTube
//       if (hostname.includes('youtube.com') || hostname.includes('youtu.be')) {
//         return {
//           title: 'YouTube Video',
//           favicon: '🎥',
//           category: 'video',
//         };
//       }
      
//       // Detect Google Drive
//       if (hostname.includes('drive.google.com')) {
//         return {
//           title: 'Google Drive Document',
//           favicon: '📁',
//           category: 'reference',
//         };
//       }

//       return {
//         title: hostname,
//         favicon: '🔗',
//         category: 'reference',
//       };
//     } catch (error) {
//       return {
//         title: 'Link',
//         favicon: '🔗',
//         category: 'reference',
//       };
//     }
//   };

//   const addLink = async () => {
//     if (!newLink.url.trim()) {
//       toast.error('Please enter a valid URL');
//       return;
//     }

//     try {
//       const metadata = await fetchLinkMetadata(newLink.url);
      
//       const linkData = {
//         url: newLink.url,
//         title: newLink.title || metadata.title,
//         description: newLink.description,
//         category: newLink.category,
//         favicon: metadata.favicon,
//         addedAt: new Date().toISOString(),
//         visitCount: 0,
//       };

//       const updatedLinks = [...localLinks, linkData];
//       setLocalLinks(updatedLinks);
//       onLinksChange(updatedLinks);
      
//       setNewLink({ url: '', title: '', description: '', category: 'reference' });
//       setShowAddForm(false);
//       toast.success('Link added successfully!');
//     } catch (error) {
//       toast.error('Failed to add link');
//     }
//   };

//   const removeLink = (index) => {
//     const updatedLinks = localLinks.filter((_, i) => i !== index);
//     setLocalLinks(updatedLinks);
//     onLinksChange(updatedLinks);
//     toast.success('Link removed');
//   };

//   const incrementVisitCount = (index) => {
//     const updatedLinks = [...localLinks];
//     updatedLinks[index].visitCount += 1;
//     setLocalLinks(updatedLinks);
//     onLinksChange(updatedLinks);
//   };

//   const getCategoryIcon = (category) => {
//     switch (category) {
//       case 'video':
//         return <FiYoutube className="text-red-600" />;
//       case 'article':
//         return <FiFileText className="text-blue-600" />;
//       case 'internal':
//         return <FiLink className="text-green-600" />;
//       default:
//         return <FiLink className="text-gray-600" />;
//     }
//   };

//   const getCategoryColor = (category) => {
//     switch (category) {
//       case 'video':
//         return 'bg-red-50 border-red-200';
//       case 'article':
//         return 'bg-blue-50 border-blue-200';
//       case 'internal':
//         return 'bg-green-50 border-green-200';
//       default:
//         return 'bg-gray-50 border-gray-200';
//     }
//   };

//   return (
//     <div className="space-y-4">
//       <div className="flex justify-between items-center">
//         <h4 className="font-semibold text-gray-700 flex items-center gap-2">
//           <FiLink /> Links & References ({localLinks.length})
//         </h4>
//         <button
//          type="button" 
//           onClick={() => setShowAddForm(!showAddForm)}
//           className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
//         >
//           + Add Link
//         </button>
//       </div>

//       <AnimatePresence>
//         {showAddForm && (
//           <motion.div
//             initial={{ opacity: 0, height: 0 }}
//             animate={{ opacity: 1, height: 'auto' }}
//             exit={{ opacity: 0, height: 0 }}
//             className="bg-gray-50 rounded-lg p-4 space-y-3 border border-gray-200"
//           >
//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-1">
//                 URL *
//               </label>
//               <input
//                 type="url"
//                 value={newLink.url}
//                 onChange={(e) => setNewLink({ ...newLink, url: e.target.value })}
//                 placeholder="https://example.com"
//                 className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
//               />
//             </div>

//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-1">
//                 Title (Optional)
//               </label>
//               <input
//                 type="text"
//                 value={newLink.title}
//                 onChange={(e) => setNewLink({ ...newLink, title: e.target.value })}
//                 placeholder="Link title"
//                 className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
//               />
//             </div>

//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-1">
//                 Description (Optional)
//               </label>
//               <textarea
//                 value={newLink.description}
//                 onChange={(e) => setNewLink({ ...newLink, description: e.target.value })}
//                 placeholder="Brief description"
//                 rows="2"
//                 className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
//               />
//             </div>

//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-1">
//                 Category
//               </label>
//               <select
//                 value={newLink.category}
//                 onChange={(e) => setNewLink({ ...newLink, category: e.target.value })}
//                 className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
//               >
//                 <option value="reference">Reference</option>
//                 <option value="video">Video</option>
//                 <option value="article">Article</option>
//                 <option value="internal">Internal Note</option>
//               </select>
//             </div>

//             <div className="flex gap-2">
//               <button
//                type="button" 
//                 onClick={addLink}
//                 className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium"
//               >
//                 Add Link
//               </button>
//               <button
//                type="button" 
//                 onClick={() => {
//                   setShowAddForm(false);
//                   setNewLink({ url: '', title: '', description: '', category: 'reference' });
//                 }}
//                 className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition-colors font-medium"
//               >
//                 Cancel
//               </button>
//             </div>
//           </motion.div>
//         )}
//       </AnimatePresence>

//       <div className="space-y-2">
//         <AnimatePresence>
//           {localLinks.map((link, index) => (
//             <motion.div
//               key={index}
//               initial={{ opacity: 0, x: -20 }}
//               animate={{ opacity: 1, x: 0 }}
//               exit={{ opacity: 0, x: 20 }}
//               className={`p-4 rounded-lg border-2 hover:shadow-md transition-all ${getCategoryColor(
//                 link.category
//               )}`}
//             >
//               <div className="flex items-start justify-between gap-3">
//                 <div className="flex items-start gap-3 flex-1 min-w-0">
//                   <span className="text-2xl mt-1">{link.favicon}</span>
//                   <div className="flex-1 min-w-0">
//                     <div className="flex items-center gap-2 mb-1">
//                       {getCategoryIcon(link.category)}
//                       <h5 className="font-semibold text-gray-800 truncate">
//                         {link.title}
//                       </h5>
//                     </div>
//                     {link.description && (
//                       <p className="text-sm text-gray-600 mb-2">{link.description}</p>
//                     )}
//                     <a
//                       href={link.url}
//                       target="_blank"
//                       rel="noopener noreferrer"
//                       onClick={() => incrementVisitCount(index)}
//                       className="text-xs text-blue-600 hover:underline break-all"
//                     >
//                       {link.url}
//                     </a>
//                     <div className="flex items-center gap-3 mt-2 text-xs text-gray-500">
//                       <span>Visits: {link.visitCount}</span>
//                       <span>•</span>
//                       <span>
//                         Added: {new Date(link.addedAt).toLocaleDateString()}
//                       </span>
//                     </div>
//                   </div>
//                 </div>
//                 <div className="flex gap-1">
//                   <a
//                     href={link.url}
//                     target="_blank"
//                     rel="noopener noreferrer"
//                     onClick={() => incrementVisitCount(index)}
//                     className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors"
//                     title="Open link"
//                   >
//                     <FiExternalLink size={18} />
//                   </a>
//                   <button
//                    type="button" 
//                     onClick={() => removeLink(index)}
//                     className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
//                     title="Remove link"
//                   >
//                     <FiTrash2 size={18} />
//                   </button>
//                 </div>
//               </div>
//             </motion.div>
//           ))}
//         </AnimatePresence>

//         {localLinks.length === 0 && !showAddForm && (
//           <div className="text-center py-8 text-gray-500">
//             <FiLink className="mx-auto text-4xl mb-2 opacity-50" />
//             <p>No links added yet</p>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// };

// export default LinkManager; 
import { useState, useEffect } from 'react';
import { FiLink, FiTrash2, FiExternalLink, FiYoutube, FiFileText } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';

const LinkManager = ({ links = [], onLinksChange, onDraftChange }) => {
  const [localLinks, setLocalLinks] = useState(links);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newLink, setNewLink] = useState({
    url: '',
    title: '',
    description: '',
    category: 'reference',
  });

  useEffect(() => { onDraftChange?.(!!(newLink.url.trim() || newLink.title.trim() || newLink.description.trim())); }, [newLink, onDraftChange]);

  useEffect(() => {
    setLocalLinks(links);
  }, [links]);

  const fetchLinkMetadata = async (url) => {
    try {
      const urlObj = new URL(url);
      const hostname = urlObj.hostname.replace('www.', '');

      if (hostname.includes('youtube.com') || hostname.includes('youtu.be')) {
        return { title: 'YouTube Video', favicon: '🎥', category: 'video' };
      }

      if (hostname.includes('drive.google.com')) {
        return { title: 'Google Drive Document', favicon: '📁', category: 'reference' };
      }

      return { title: hostname, favicon: '🔗', category: 'reference' };
    } catch {
      return { title: 'Link', favicon: '🔗', category: 'reference' };
    }
  };

  const addLink = async () => {
    const trimmedUrl = newLink.url.trim();
    if (!trimmedUrl) {
      toast.error('Please enter a valid URL');
      return;
    }

    const normalizedUrl = /^https?:\/\//i.test(trimmedUrl)
      ? trimmedUrl
      : `https://${trimmedUrl}`;

    try {
      new URL(normalizedUrl);
    } catch {
      toast.error('Please enter a valid URL');
      return;
    }

    try {
      const metadata = await fetchLinkMetadata(normalizedUrl);

      const linkData = {
        url: normalizedUrl,
        title: newLink.title.trim() || metadata.title,
        description: newLink.description.trim(),
        category: newLink.category,
        favicon: metadata.favicon,
        addedAt: new Date().toISOString(),
        visitCount: 0,
      };

      const updatedLinks = [...localLinks, linkData];
      setLocalLinks(updatedLinks);
      onLinksChange(updatedLinks);

      setNewLink({ url: '', title: '', description: '', category: 'reference' });
      setShowAddForm(false);
      toast.success('Link added successfully!');
    } catch {
      toast.error('Failed to add link');
    }
  };

  const removeLink = (index) => {
    const updatedLinks = localLinks.filter((_, i) => i !== index);
    setLocalLinks(updatedLinks);
    onLinksChange(updatedLinks);
    toast.success('Link removed');
  };

  const incrementVisitCount = (index) => {
    const updatedLinks = localLinks.map((item, i) =>
      i === index ? { ...item, visitCount: (item.visitCount || 0) + 1 } : item
    );
    setLocalLinks(updatedLinks);
    onLinksChange(updatedLinks);
  };

  const getCategoryIcon = (category) => {
    switch (category) {
      case 'video': return <FiYoutube size={18} />;
      case 'article': return <FiFileText size={18} />;
      case 'internal': return <FiLink size={18} />;
      default: return <FiLink size={18} />;
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h4 className="font-bold text-gray-900 text-lg flex items-center gap-2">
          <FiLink size={22} />
          <span>Links & References</span>
          <span className="text-sm font-medium text-gray-500 bg-gray-100 px-2.5 py-0.5 rounded-full">
            {localLinks.length}
          </span>
        </h4>
        <button
          type="button"
          onClick={() => setShowAddForm(!showAddForm)}
          className="w-full sm:w-auto px-5 py-2.5 bg-gray-900 text-white rounded-xl hover:bg-black transition-all duration-200 text-sm font-semibold active:scale-95"
        >
          + Add Link
        </button>
      </div>

      {/* Add Form */}
      <AnimatePresence>
        {showAddForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-gray-50 rounded-2xl p-4 sm:p-6 space-y-4 border-2 border-gray-200"
          >
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">
                URL <span className="text-red-500">*</span>
              </label>
              <input
                type="url"
                value={newLink.url}
                onChange={(e) => setNewLink({ ...newLink, url: e.target.value })}
                placeholder="https://example.com"
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-gray-900 focus:ring-4 focus:ring-gray-100 transition-all outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">
                Title <span className="text-gray-400 font-normal">(Optional)</span>
              </label>
              <input
                type="text"
                value={newLink.title}
                onChange={(e) => setNewLink({ ...newLink, title: e.target.value })}
                placeholder="Link title"
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-gray-900 focus:ring-4 focus:ring-gray-100 transition-all outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">
                Description <span className="text-gray-400 font-normal">(Optional)</span>
              </label>
              <textarea
                value={newLink.description}
                onChange={(e) => setNewLink({ ...newLink, description: e.target.value })}
                placeholder="Brief description"
                rows="3"
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-gray-900 focus:ring-4 focus:ring-gray-100 transition-all outline-none resize-none"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">
                Category
              </label>
              <select
                value={newLink.category}
                onChange={(e) => setNewLink({ ...newLink, category: e.target.value })}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-gray-900 focus:ring-4 focus:ring-gray-100 transition-all outline-none bg-white"
              >
                <option value="reference">Reference</option>
                <option value="video">Video</option>
                <option value="article">Article</option>
                <option value="internal">Internal Note</option>
              </select>
            </div>

            <div className="flex flex-col sm:flex-row gap-2 pt-2">
              <button
                type="button"
                onClick={addLink}
                className="flex-1 px-5 py-3 bg-gray-900 text-white rounded-xl hover:bg-black transition-all duration-200 font-semibold active:scale-95"
              >
                Add Link
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowAddForm(false);
                  setNewLink({ url: '', title: '', description: '', category: 'reference' });
                }}
                className="flex-1 px-5 py-3 bg-gray-200 text-gray-700 rounded-xl hover:bg-gray-300 transition-all duration-200 font-semibold active:scale-95"
              >
                Cancel
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Links List */}
      <div className="space-y-3">
        <AnimatePresence>
          {localLinks.map((link, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ delay: index * 0.03 }}
              className="group p-4 sm:p-5 rounded-2xl border-2 border-gray-200 hover:border-gray-300 bg-white hover:shadow-lg transition-all duration-300"
            >
              <div className="flex items-start gap-3 sm:gap-4">
                <div className="flex-shrink-0 w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-gray-100 flex items-center justify-center group-hover:bg-gray-200 transition-colors">
                  <span className="text-xl sm:text-2xl">{link.favicon}</span>
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start gap-2 mb-1">
                    <div className="text-gray-600">{getCategoryIcon(link.category)}</div>
                    <h5 className="font-bold text-gray-900 group-hover:text-black transition-colors flex-1">
                      {link.title}
                    </h5>
                  </div>

                  {link.description && (
                    <p className="text-sm text-gray-600 mb-2 line-clamp-2">{link.description}</p>
                  )}

                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => incrementVisitCount(index)}
                    className="text-xs text-gray-500 hover:text-gray-900 hover:underline break-all transition-colors inline-block mb-2"
                  >
                    {link.url}
                  </a>

                  <div className="flex flex-wrap items-center gap-2 text-xs text-gray-500">
                    <span className="font-medium">Visits: {link.visitCount}</span>
                    <span>•</span>
                    <span>{new Date(link.addedAt).toLocaleDateString()}</span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-1">
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => incrementVisitCount(index)}
                    className="w-9 h-9 flex items-center justify-center text-gray-600 hover:text-black hover:bg-gray-100 rounded-lg transition-all active:scale-95"
                    title="Open"
                  >
                    <FiExternalLink size={16} />
                  </a>
                  <button
                    type="button"
                    onClick={() => removeLink(index)}
                    className="w-9 h-9 flex items-center justify-center text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all active:scale-95"
                    title="Remove"
                  >
                    <FiTrash2 size={16} />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {localLinks.length === 0 && !showAddForm && (
          <div className="flex flex-col items-center justify-center py-12">
            <div className="w-16 h-16 mb-4 rounded-full bg-gray-100 flex items-center justify-center">
              <FiLink className="text-gray-400" size={28} />
            </div>
            <p className="text-sm font-medium text-gray-500">No links added yet</p>
            <p className="text-xs text-gray-400 mt-1">Click "Add Link" to get started</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default LinkManager;