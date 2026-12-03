// import { useState } from 'react';
// import { FiPlus, FiCode } from 'react-icons/fi';
// import CodeSnippetCard from './CodeSnippetCard';
// import toast from 'react-hot-toast';
// import { motion, AnimatePresence } from 'framer-motion';

// // Supported programming languages
// const SUPPORTED_LANGUAGES = [
//   { value: 'javascript', label: 'JavaScript', icon: '🟨' },
//   { value: 'typescript', label: 'TypeScript', icon: '🔷' },
//   { value: 'jsx', label: 'React JSX', icon: '⚛️' },
//   { value: 'python', label: 'Python', icon: '🐍' },
//   { value: 'java', label: 'Java', icon: '☕' },
//   { value: 'cpp', label: 'C++', icon: '⚙️' },
//   { value: 'c', label: 'C', icon: '🔧' },
//   { value: 'csharp', label: 'C#', icon: '💜' },
//   { value: 'php', label: 'PHP', icon: '🐘' },
//   { value: 'ruby', label: 'Ruby', icon: '💎' },
//   { value: 'go', label: 'Go', icon: '🔵' },
//   { value: 'rust', label: 'Rust', icon: '🦀' },
//   { value: 'swift', label: 'Swift', icon: '🍎' },
//   { value: 'kotlin', label: 'Kotlin', icon: '🟣' },
//   { value: 'html', label: 'HTML', icon: '🌐' },
//   { value: 'css', label: 'CSS', icon: '🎨' },
//   { value: 'sql', label: 'SQL', icon: '🗄️' },
//   { value: 'bash', label: 'Bash/Shell', icon: '💻' },
//   { value: 'json', label: 'JSON', icon: '📋' },
//   { value: 'yaml', label: 'YAML', icon: '📄' },
//   { value: 'markdown', label: 'Markdown', icon: '📝' },
//   { value: 'xml', label: 'XML', icon: '📰' },
// ];

// const CodeSnippetManager = ({ snippets = [], onSnippetsChange }) => {
//   const [showAddForm, setShowAddForm] = useState(false);
//   const [newSnippet, setNewSnippet] = useState({
//     title: '',
//     language: 'javascript',
//     code: '',
//     description: '',
//   });
//   const [errors, setErrors] = useState({});

//   // Validation
//   const validateSnippet = () => {
//     const newErrors = {};

//     if (!newSnippet.title.trim()) {
//       newErrors.title = 'Snippet title is required';
//     } else if (newSnippet.title.length > 100) {
//       newErrors.title = 'Title must be less than 100 characters';
//     }

//     if (!newSnippet.code.trim()) {
//       newErrors.code = 'Code cannot be empty';
//     } else if (newSnippet.code.length > 50000) {
//       newErrors.code = 'Code is too long (max 50,000 characters)';
//     }

//     if (newSnippet.description.length > 500) {
//       newErrors.description = 'Description must be less than 500 characters';
//     }

//     setErrors(newErrors);
//     return Object.keys(newErrors).length === 0;
//   };

//   // Add snippet
//   const handleAddSnippet = () => {
//     if (!validateSnippet()) {
//       toast.error('Please fix the errors');
//       return;
//     }

//     const snippet = {
//       id: `snippet-${Date.now()}`,
//       title: newSnippet.title.trim(),
//       language: newSnippet.language,
//       code: newSnippet.code.trim(),
//       description: newSnippet.description.trim(),
//       addedAt: new Date().toISOString(),
//     };

//     const updatedSnippets = [...snippets, snippet];

//     // Size check (Firestore limit)
//     const sizeInBytes = new Blob([JSON.stringify(updatedSnippets)]).size;
//     const sizeKB = Math.round(sizeInBytes / 1024);

//     if (sizeInBytes > 800000) {
//       toast.error(`Code snippets too large (${sizeKB}KB). Maximum is 800KB.`);
//       return;
//     }

//     onSnippetsChange(updatedSnippets);

//     // Reset form
//     setNewSnippet({
//       title: '',
//       language: 'javascript',
//       code: '',
//       description: '',
//     });
//     setShowAddForm(false);
//     setErrors({});
//     toast.success('Code snippet added!');

//     console.log('✅ [CodeSnippetManager] Snippet added:', {
//       id: snippet.id,
//       language: snippet.language,
//       codeLength: snippet.code.length,
//       totalSnippets: updatedSnippets.length,
//       totalSizeKB: sizeKB,
//     });
//   };

//   // Delete snippet
//   const handleDelete = (snippetId) => {
//     const updatedSnippets = snippets.filter((s) => s.id !== snippetId);
//     onSnippetsChange(updatedSnippets);
//     toast.success('Code snippet deleted');

//     console.log('🗑️ [CodeSnippetManager] Snippet deleted:', {
//       snippetId,
//       remainingSnippets: updatedSnippets.length,
//     });
//   };

//   // Cancel add
//   const handleCancel = () => {
//     setShowAddForm(false);
//     setNewSnippet({
//       title: '',
//       language: 'javascript',
//       code: '',
//       description: '',
//     });
//     setErrors({});
//   };

//   // Get language icon
//   const getLanguageIcon = (lang) => {
//     const language = SUPPORTED_LANGUAGES.find((l) => l.value === lang);
//     return language ? language.icon : '💻';
//   };

//   return (
//     <div className="space-y-4">
//       {/* Header */}
//       <div className="flex items-center justify-between">
//         <h4 className="font-semibold text-gray-700 flex items-center gap-2">
//           <FiCode /> Code Snippets ({snippets.length})
//         </h4>
//         <button
//           type="button"
//           onClick={() => setShowAddForm(!showAddForm)}
//           className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors text-sm font-medium"
//         >
//           <FiPlus size={18} />
//           Add Snippet
//         </button>
//       </div>

//       {/* Add Form */}
//       <AnimatePresence>
//         {showAddForm && (
//           <motion.div
//             initial={{ opacity: 0, height: 0 }}
//             animate={{ opacity: 1, height: 'auto' }}
//             exit={{ opacity: 0, height: 0 }}
//             className="bg-gray-50 rounded-lg p-4 space-y-4 border border-gray-200"
//           >
//             {/* Title */}
//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-1">
//                 Snippet Title *
//               </label>
//               <input
//                 type="text"
//                 value={newSnippet.title}
//                 onChange={(e) => {
//                   setNewSnippet({ ...newSnippet, title: e.target.value });
//                   if (errors.title) setErrors({ ...errors, title: '' });
//                 }}
//                 placeholder="e.g., useState Hook Example"
//                 className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent ${
//                   errors.title ? 'border-red-500 bg-red-50' : 'border-gray-300'
//                 }`}
//                 maxLength={100}
//               />
//               {errors.title && (
//                 <p className="mt-1 text-sm text-red-600">{errors.title}</p>
//               )}
//               <p className="mt-1 text-xs text-gray-500">
//                 {newSnippet.title.length}/100 characters
//               </p>
//             </div>

//             {/* Language */}
//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-1">
//                 Programming Language *
//               </label>
//               <select
//                 value={newSnippet.language}
//                 onChange={(e) =>
//                   setNewSnippet({ ...newSnippet, language: e.target.value })
//                 }
//                 className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
//               >
//                 {SUPPORTED_LANGUAGES.map((lang) => (
//                   <option key={lang.value} value={lang.value}>
//                     {lang.icon} {lang.label}
//                   </option>
//                 ))}
//               </select>
//             </div>

//             {/* Code */}
//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-1">
//                 Code *
//               </label>
//               <textarea
//                 value={newSnippet.code}
//                 onChange={(e) => {
//                   setNewSnippet({ ...newSnippet, code: e.target.value });
//                   if (errors.code) setErrors({ ...errors, code: '' });
//                 }}
//                 rows={10}
//                 placeholder="Paste your code here..."
//                 className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent font-mono text-sm resize-none ${
//                   errors.code ? 'border-red-500 bg-red-50' : 'border-gray-300'
//                 }`}
//                 style={{ tabSize: 2 }}
//               />
//               {errors.code && (
//                 <p className="mt-1 text-sm text-red-600">{errors.code}</p>
//               )}
//               <p className="mt-1 text-xs text-gray-500">
//                 {newSnippet.code.length.toLocaleString()}/50,000 characters
//               </p>
//             </div>

//             {/* Description */}
//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-1">
//                 Description (Optional)
//               </label>
//               <textarea
//                 value={newSnippet.description}
//                 onChange={(e) => {
//                   setNewSnippet({ ...newSnippet, description: e.target.value });
//                   if (errors.description)
//                     setErrors({ ...errors, description: '' });
//                 }}
//                 rows={2}
//                 placeholder="Brief description of what this code does..."
//                 className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none ${
//                   errors.description ? 'border-red-500 bg-red-50' : 'border-gray-300'
//                 }`}
//                 maxLength={500}
//               />
//               {errors.description && (
//                 <p className="mt-1 text-sm text-red-600">{errors.description}</p>
//               )}
//               <p className="mt-1 text-xs text-gray-500">
//                 {newSnippet.description.length}/500 characters
//               </p>
//             </div>

//             {/* Action Buttons */}
//             <div className="flex gap-2 pt-2">
//               <button
//                 type="button"
//                 onClick={handleAddSnippet}
//                 className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium"
//               >
//                 Add Snippet
//               </button>
//               <button
//                 type="button"
//                 onClick={handleCancel}
//                 className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition-colors font-medium"
//               >
//                 Cancel
//               </button>
//             </div>
//           </motion.div>
//         )}
//       </AnimatePresence>

//       {/* Snippets List */}
//       <div className="space-y-3">
//         <AnimatePresence>
//           {snippets.map((snippet, index) => (
//             <motion.div
//               key={snippet.id}
//               initial={{ opacity: 0, y: -10 }}
//               animate={{ opacity: 1, y: 0 }}
//               exit={{ opacity: 0, y: -10 }}
//               transition={{ delay: index * 0.05 }}
//             >
//               <CodeSnippetCard
//                 snippet={snippet}
//                 onDelete={handleDelete}
//                 getLanguageIcon={getLanguageIcon}
//               />
//             </motion.div>
//           ))}
//         </AnimatePresence>

//         {snippets.length === 0 && !showAddForm && (
//           <div className="text-center py-12 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
//             <FiCode className="mx-auto text-4xl text-gray-400 mb-2" />
//             <p className="text-gray-600 font-medium">No code snippets yet</p>
//             <p className="text-gray-500 text-sm mt-1">
//               Click "Add Snippet" to save your code
//             </p>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// };

// export default CodeSnippetManager; 
import { useState, useEffect, lazy, Suspense } from 'react';
import { FiPlus, FiCode, FiAlertCircle } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';

const CodeSnippetCard = lazy(() => import('./CodeSnippetCard'));

// Supported programming languages
const SUPPORTED_LANGUAGES = [
  { value: 'javascript', label: 'JavaScript', icon: '🟨' },
  { value: 'typescript', label: 'TypeScript', icon: '🔷' },
  { value: 'jsx', label: 'React JSX', icon: '⚛️' },
  { value: 'python', label: 'Python', icon: '🐍' },
  { value: 'java', label: 'Java', icon: '☕' },
  { value: 'cpp', label: 'C++', icon: '⚙️' },
  { value: 'c', label: 'C', icon: '🔧' },
  { value: 'csharp', label: 'C#', icon: '💜' },
  { value: 'php', label: 'PHP', icon: '🐘' },
  { value: 'ruby', label: 'Ruby', icon: '💎' },
  { value: 'go', label: 'Go', icon: '🔵' },
  { value: 'rust', label: 'Rust', icon: '🦀' },
  { value: 'swift', label: 'Swift', icon: '🍎' },
  { value: 'kotlin', label: 'Kotlin', icon: '🟣' },
  { value: 'html', label: 'HTML', icon: '🌐' },
  { value: 'css', label: 'CSS', icon: '🎨' },
  { value: 'sql', label: 'SQL', icon: '🗄️' },
  { value: 'bash', label: 'Bash/Shell', icon: '💻' },
  { value: 'json', label: 'JSON', icon: '📋' },
  { value: 'yaml', label: 'YAML', icon: '📄' },
  { value: 'markdown', label: 'Markdown', icon: '📝' },
  { value: 'xml', label: 'XML', icon: '📰' },
];

const CodeSnippetManager = ({ snippets = [], onSnippetsChange, onDraftChange }) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [newSnippet, setNewSnippet] = useState({
    title: '',
    language: 'javascript',
    code: '',
    description: '',
  });
  const [errors, setErrors] = useState({});

  useEffect(() => { onDraftChange?.(!!(newSnippet.title.trim() || newSnippet.code.trim() || newSnippet.description.trim())); }, [newSnippet, onDraftChange]);

  // Validation
  const validateSnippet = () => {
    const newErrors = {};

    if (!newSnippet.title.trim()) {
      newErrors.title = 'Snippet title is required';
    } else if (newSnippet.title.length > 100) {
      newErrors.title = 'Title must be less than 100 characters';
    }

    if (!newSnippet.code.trim()) {
      newErrors.code = 'Code cannot be empty';
    } else if (newSnippet.code.length > 50000) {
      newErrors.code = 'Code is too long (max 50,000 characters)';
    }

    if (newSnippet.description.length > 500) {
      newErrors.description = 'Description must be less than 500 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Add snippet
  const handleAddSnippet = () => {
    if (!validateSnippet()) {
      toast.error('Please fix the errors');
      return;
    }

    const snippet = {
      id: `snippet-${Date.now()}`,
      title: newSnippet.title.trim(),
      language: newSnippet.language,
      code: newSnippet.code.trim(),
      description: newSnippet.description.trim(),
      addedAt: new Date().toISOString(),
    };

    const updatedSnippets = [...snippets, snippet];

    // Size check (Firestore limit)
    const sizeInBytes = new Blob([JSON.stringify(updatedSnippets)]).size;
    const sizeKB = Math.round(sizeInBytes / 1024);

    if (sizeInBytes > 800000) {
      toast.error(`Code snippets too large (${sizeKB}KB). Maximum is 800KB.`);
      return;
    }

    onSnippetsChange(updatedSnippets);

    // Reset form
    setNewSnippet({
      title: '',
      language: 'javascript',
      code: '',
      description: '',
    });
    setShowAddForm(false);
    setErrors({});
    toast.success('Code snippet added!');

    console.log('✅ [CodeSnippetManager] Snippet added:', {
      id: snippet.id,
      language: snippet.language,
      codeLength: snippet.code.length,
      totalSnippets: updatedSnippets.length,
      totalSizeKB: sizeKB,
    });
  };

  // Delete snippet
  const handleDelete = (snippetId) => {
    const updatedSnippets = snippets.filter((s) => s.id !== snippetId);
    onSnippetsChange(updatedSnippets);
    toast.success('Code snippet deleted');

    console.log('🗑️ [CodeSnippetManager] Snippet deleted:', {
      snippetId,
      remainingSnippets: updatedSnippets.length,
    });
  };

  // Cancel add
  const handleCancel = () => {
    setShowAddForm(false);
    setNewSnippet({
      title: '',
      language: 'javascript',
      code: '',
      description: '',
    });
    setErrors({});
  };

  // Get language icon
  const getLanguageIcon = (lang) => {
    const language = SUPPORTED_LANGUAGES.find((l) => l.value === lang);
    return language ? language.icon : '💻';
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col xs:flex-row items-start xs:items-center justify-between gap-3">
        <h4 className="font-bold text-gray-900 text-base sm:text-lg flex items-center gap-2">
          <div className="w-9 h-9 rounded-lg bg-gray-100 flex items-center justify-center">
            <FiCode className="text-gray-700" size={18} />
          </div>
          <span>Code Snippets</span>
          <span className="text-sm font-medium text-gray-500 bg-gray-100 px-2.5 py-0.5 rounded-full">
            {snippets.length}
          </span>
        </h4>
        <button
          type="button"
          onClick={() => setShowAddForm(!showAddForm)}
          className="w-full xs:w-auto flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 bg-gray-900 text-white rounded-xl hover:bg-black transition-all text-sm font-bold shadow-lg hover:shadow-xl active:scale-95"
        >
          <FiPlus size={18} />
          <span>Add Snippet</span>
        </button>
      </div>

      {/* Add Form */}
      <AnimatePresence>
        {showAddForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="bg-gray-50 rounded-2xl p-4 sm:p-6 space-y-4 sm:space-y-5 border-2 border-gray-200 shadow-lg"
          >
            {/* Title */}
            <div>
              <label className="block text-sm font-bold text-gray-900 mb-2">
                Snippet Title <span className="text-red-600">*</span>
              </label>
              <input
                type="text"
                value={newSnippet.title}
                onChange={(e) => {
                  setNewSnippet({ ...newSnippet, title: e.target.value });
                  if (errors.title) setErrors({ ...errors, title: '' });
                }}
                placeholder="e.g., useState Hook Example"
                className={`w-full px-4 py-3 border-2 rounded-xl focus:ring-4 focus:ring-gray-100 transition-all outline-none text-sm sm:text-base ${
                  errors.title 
                    ? 'border-red-500 bg-red-50 focus:border-red-500' 
                    : 'border-gray-300 focus:border-gray-900'
                }`}
                maxLength={100}
              />
              {errors.title && (
                <motion.p
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-2 text-sm text-red-600 font-medium flex items-center gap-1"
                >
                  <FiAlertCircle size={14} />
                  {errors.title}
                </motion.p>
              )}
              <p className="mt-1.5 text-xs text-gray-600 font-medium">
                {newSnippet.title.length}/100 characters
              </p>
            </div>

            {/* Language */}
            <div>
              <label className="block text-sm font-bold text-gray-900 mb-2">
                Programming Language <span className="text-red-600">*</span>
              </label>
              <select
                value={newSnippet.language}
                onChange={(e) =>
                  setNewSnippet({ ...newSnippet, language: e.target.value })
                }
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-gray-900 focus:ring-4 focus:ring-gray-100 transition-all outline-none bg-white text-sm sm:text-base font-semibold"
              >
                {SUPPORTED_LANGUAGES.map((lang) => (
                  <option key={lang.value} value={lang.value}>
                    {lang.icon} {lang.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Code */}
            <div>
              <label className="block text-sm font-bold text-gray-900 mb-2">
                Code <span className="text-red-600">*</span>
              </label>
              <textarea
                value={newSnippet.code}
                onChange={(e) => {
                  setNewSnippet({ ...newSnippet, code: e.target.value });
                  if (errors.code) setErrors({ ...errors, code: '' });
                }}
                rows={10}
                placeholder="Paste your code here..."
                className={`w-full px-4 py-3 border-2 rounded-xl focus:ring-4 focus:ring-gray-100 transition-all outline-none font-mono text-sm resize-none ${
                  errors.code 
                    ? 'border-red-500 bg-red-50 focus:border-red-500' 
                    : 'border-gray-300 focus:border-gray-900'
                }`}
                style={{ tabSize: 2 }}
              />
              {errors.code && (
                <motion.p
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-2 text-sm text-red-600 font-medium flex items-center gap-1"
                >
                  <FiAlertCircle size={14} />
                  {errors.code}
                </motion.p>
              )}
              <p className="mt-1.5 text-xs text-gray-600 font-medium">
                {newSnippet.code.length.toLocaleString()}/50,000 characters
              </p>
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-bold text-gray-900 mb-2">
                Description <span className="text-gray-400 font-normal">(Optional)</span>
              </label>
              <textarea
                value={newSnippet.description}
                onChange={(e) => {
                  setNewSnippet({ ...newSnippet, description: e.target.value });
                  if (errors.description)
                    setErrors({ ...errors, description: '' });
                }}
                rows={3}
                placeholder="Brief description of what this code does..."
                className={`w-full px-4 py-3 border-2 rounded-xl focus:ring-4 focus:ring-gray-100 transition-all outline-none text-sm resize-none ${
                  errors.description 
                    ? 'border-red-500 bg-red-50 focus:border-red-500' 
                    : 'border-gray-300 focus:border-gray-900'
                }`}
                maxLength={500}
              />
              {errors.description && (
                <motion.p
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-2 text-sm text-red-600 font-medium flex items-center gap-1"
                >
                  <FiAlertCircle size={14} />
                  {errors.description}
                </motion.p>
              )}
              <p className="mt-1.5 text-xs text-gray-600 font-medium">
                {newSnippet.description.length}/500 characters
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                type="button"
                onClick={handleAddSnippet}
                className="flex-1 px-6 py-3 bg-gray-900 text-white rounded-xl hover:bg-black transition-all font-bold shadow-lg hover:shadow-xl active:scale-95"
              >
                Add Snippet
              </button>
              <button
                type="button"
                onClick={handleCancel}
                className="px-6 py-3 bg-gray-200 text-gray-700 rounded-xl hover:bg-gray-300 transition-all font-bold active:scale-95"
              >
                Cancel
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Snippets List */}
      <div className="space-y-3 sm:space-y-4">
        <AnimatePresence>
          {snippets.map((snippet, index) => (
            <motion.div
              key={snippet.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ delay: index * 0.05, duration: 0.3 }}
            >
              <Suspense
                fallback={
                  <pre className="p-3 bg-slate-900 text-slate-100 rounded-lg font-mono text-xs overflow-x-auto">
                    {snippet.code}
                  </pre>
                }
              >
                <CodeSnippetCard
                  snippet={snippet}
                  onDelete={handleDelete}
                  getLanguageIcon={getLanguageIcon}
                />
              </Suspense>
            </motion.div>
          ))}
        </AnimatePresence>

        {snippets.length === 0 && !showAddForm && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-12 sm:py-16 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-300"
          >
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-100 flex items-center justify-center">
              <FiCode className="text-gray-400" size={32} />
            </div>
            <p className="text-gray-900 font-bold text-sm sm:text-base mb-1">
              No code snippets yet
            </p>
            <p className="text-gray-600 text-xs sm:text-sm">
              Click "Add Snippet" to save your code
            </p>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default CodeSnippetManager;