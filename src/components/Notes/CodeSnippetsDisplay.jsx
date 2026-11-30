// import { useState } from 'react';
// import { FiCopy, FiCheck, FiCode } from 'react-icons/fi';
// import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
// import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
// import toast from 'react-hot-toast';
// import { motion } from 'framer-motion';

// const CodeSnippetsDisplay = ({ codeSnippets = [], snippets = codeSnippets }) => {
//   const [copiedId, setCopiedId] = useState(null);

//   if (!snippets || snippets.length === 0) {
//     return (
//       <div className="text-center py-6 text-gray-500">
//         <FiCode className="mx-auto text-3xl mb-2 opacity-50" />
//         <p className="text-sm">No code snippets saved</p>
//       </div>
//     );
//   }

//   const handleCopy = async (snippet) => {
//     try {
//       await navigator.clipboard.writeText(snippet.code);
//       setCopiedId(snippet.id);
//       toast.success('Code copied!');
//       setTimeout(() => setCopiedId(null), 2000);
//     } catch (error) {
//       console.error('Copy failed:', error);
//       toast.error('Failed to copy code');
//     }
//   };

//   const getLanguageIcon = (lang) => {
//     const icons = {
//       javascript: '🟨',
//       typescript: '🔷',
//       jsx: '⚛️',
//       python: '🐍',
//       java: '☕',
//       cpp: '⚙️',
//       csharp: '💜',
//       php: '🐘',
//       ruby: '💎',
//       go: '🔵',
//       rust: '🦀',
//       html: '🌐',
//       css: '🎨',
//       sql: '🗄️',
//       bash: '💻',
//       json: '📋',
//     };
//     return icons[lang] || '💻';
//   };

//   return (
//     <div className="space-y-4">
//       {snippets.map((snippet, index) => (
//         <motion.div
//           key={snippet.id}
//           initial={{ opacity: 0, y: 20 }}
//           animate={{ opacity: 1, y: 0 }}
//           transition={{ delay: index * 0.1 }}
//           className="bg-white border-2 border-gray-200 rounded-lg overflow-hidden shadow-md hover:shadow-xl transition-shadow"
//         >
//           {/* Header */}
//           <div className="flex items-center justify-between p-4 bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-200">
//             <div className="flex items-center gap-3 flex-1">
//               <span className="text-2xl">{getLanguageIcon(snippet.language)}</span>
//               <div className="flex-1">
//                 <h4 className="font-bold text-gray-800 text-lg">
//                   {snippet.title}
//                 </h4>
//                 {snippet.description && (
//                   <p className="text-sm text-gray-600 mt-1">
//                     {snippet.description}
//                   </p>
//                 )}
//               </div>
//             </div>

//             <button
//               onClick={() => handleCopy(snippet)}
//               className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
//                 copiedId === snippet.id
//                   ? 'bg-green-100 text-green-700'
//                   : 'bg-blue-100 text-blue-700 hover:bg-blue-200'
//               }`}
//             >
//               {copiedId === snippet.id ? (
//                 <>
//                   <FiCheck size={18} />
//                   <span>Copied!</span>
//                 </>
//               ) : (
//                 <>
//                   <FiCopy size={18} />
//                   <span>Copy</span>
//                 </>
//               )}
//             </button>
//           </div>

//           {/* Code Block */}
//           <div className="relative">
//             <SyntaxHighlighter
//               language={snippet.language}
//               style={vscDarkPlus}
//               showLineNumbers={true}
//               customStyle={{
//                 margin: 0,
//                 fontSize: '14px',
//                 borderRadius: 0,
//               }}
//               codeTagProps={{
//                 style: {
//                   fontFamily: "'Fira Code', 'Courier New', monospace",
//                 },
//               }}
//             >
//               {snippet.code}
//             </SyntaxHighlighter>

//             {/* Language Badge */}
//             <div className="absolute top-3 right-3">
//               <span className="px-3 py-1 bg-gray-900 bg-opacity-80 text-white text-xs font-semibold rounded-full backdrop-blur-sm">
//                 {snippet.language.toUpperCase()}
//               </span>
//             </div>
//           </div>

//           {/* Footer */}
//           <div className="px-4 py-3 bg-gray-50 border-t border-gray-200 flex items-center justify-between text-sm text-gray-600">
//             <div className="flex items-center gap-4">
//               <span className="font-mono">
//                 📏 {snippet.code.split('\n').length} lines
//               </span>
//               <span className="font-mono">
//                 📝 {snippet.code.length} chars
//               </span>
//             </div>
//             <span className="text-xs">
//               Added: {new Date(snippet.addedAt).toLocaleDateString()}
//             </span>
//           </div>
//         </motion.div>
//       ))}
//     </div>
//   );
// };

// export default CodeSnippetsDisplay; 
import { useState } from 'react';
import { FiCopy, FiCheck, FiCode } from 'react-icons/fi';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';

const CodeSnippetsDisplay = ({ codeSnippets = [], snippets = codeSnippets }) => {
  const [copiedId, setCopiedId] = useState(null);

  if (!snippets || snippets.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 px-4">
        <div className="w-16 h-16 mb-4 rounded-full bg-gray-100 flex items-center justify-center">
          <FiCode className="text-gray-400" size={32} />
        </div>
        <p className="text-sm font-medium text-gray-500">No code snippets saved</p>
        <p className="text-xs text-gray-400 mt-1">Add code snippets to see them here</p>
      </div>
    );
  }

  const handleCopy = async (snippet) => {
    try {
      await navigator.clipboard.writeText(snippet.code);
      setCopiedId(snippet.id);
      toast.success('Code copied!');
      setTimeout(() => setCopiedId(null), 2000);
    } catch (error) {
      console.error('Copy failed:', error);
      toast.error('Failed to copy code');
    }
  };

  const getLanguageIcon = (lang) => {
    const icons = {
      javascript: '🟨',
      typescript: '🔷',
      jsx: '⚛️',
      python: '🐍',
      java: '☕',
      cpp: '⚙️',
      csharp: '💜',
      php: '🐘',
      ruby: '💎',
      go: '🔵',
      rust: '🦀',
      html: '🌐',
      css: '🎨',
      sql: '🗄️',
      bash: '💻',
      json: '📋',
    };
    return icons[lang] || '💻';
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {snippets.map((snippet, index) => (
        <motion.div
          key={snippet.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.08, duration: 0.3 }}
          className="group bg-white border-2 border-gray-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl hover:border-gray-300 transition-all duration-300"
        >
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 sm:p-5 bg-gradient-to-r from-gray-50 to-gray-100 border-b-2 border-gray-200">
            <div className="flex items-start gap-3 flex-1 min-w-0">
              <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-white border-2 border-gray-200 flex items-center justify-center">
                <span className="text-2xl">{getLanguageIcon(snippet.language)}</span>
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="font-bold text-gray-900 text-base sm:text-lg break-words group-hover:text-black transition-colors">
                  {snippet.title}
                </h4>
                {snippet.description && (
                  <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                    {snippet.description}
                  </p>
                )}
              </div>
            </div>

            <button
              onClick={() => handleCopy(snippet)}
              className={`flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl font-bold transition-all text-sm active:scale-95 ${
                copiedId === snippet.id
                  ? 'bg-gray-900 text-white shadow-lg'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              {copiedId === snippet.id ? (
                <>
                  <FiCheck size={18} />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <FiCopy size={18} />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>

          {/* Code Block */}
          <div className="relative">
            <SyntaxHighlighter
              language={snippet.language}
              style={vscDarkPlus}
              showLineNumbers={true}
              customStyle={{
                margin: 0,
                fontSize: '14px',
                borderRadius: 0,
              }}
              codeTagProps={{
                style: {
                  fontFamily: "'Fira Code', 'Courier New', monospace",
                },
              }}
            >
              {snippet.code}
            </SyntaxHighlighter>

            {/* Language Badge */}
            <div className="absolute top-3 right-3">
              <span className="px-3 py-1.5 bg-gray-900 bg-opacity-90 text-white text-xs font-bold rounded-lg backdrop-blur-sm shadow-lg border border-gray-700">
                {snippet.language.toUpperCase()}
              </span>
            </div>
          </div>

          {/* Footer */}
          <div className="px-4 sm:px-5 py-3 bg-gray-50 border-t-2 border-gray-200 flex flex-col xs:flex-row xs:items-center justify-between gap-2 text-xs sm:text-sm text-gray-600 font-medium">
            <div className="flex items-center gap-3 sm:gap-4 flex-wrap">
              <span className="flex items-center gap-1">
                <FiCode size={14} />
                {snippet.code.split('\n').length} lines
              </span>
              <span className="hidden xs:inline">•</span>
              <span>{snippet.code.length.toLocaleString()} chars</span>
            </div>
            <span className="text-xs text-gray-500">
              Added: {new Date(snippet.addedAt).toLocaleDateString()}
            </span>
          </div>
        </motion.div>
      ))}
    </div>
  );
};

export default CodeSnippetsDisplay;