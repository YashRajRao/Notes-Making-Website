// import { useState } from 'react';
// import { FiCopy, FiTrash2, FiCheck } from 'react-icons/fi';
// import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
// import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
// import toast from 'react-hot-toast';

// const CodeSnippetCard = ({ snippet, onDelete, getLanguageIcon }) => {
//   const [copied, setCopied] = useState(false);

//   // Copy to clipboard
//   const handleCopy = async () => {
//     try {
//       await navigator.clipboard.writeText(snippet.code);
//       setCopied(true);
//       toast.success('Code copied to clipboard!');

//       console.log('📋 [CodeSnippetCard] Code copied:', {
//         snippetId: snippet.id,
//         language: snippet.language,
//       });

//       setTimeout(() => setCopied(false), 2000);
//     } catch (error) {
//       console.error('❌ [CodeSnippetCard] Copy failed:', error);
//       toast.error('Failed to copy code');
//     }
//   };

//   // Delete with confirmation
//   const handleDelete = () => {
//     if (window.confirm(`Delete code snippet "${snippet.title}"?`)) {
//       onDelete(snippet.id);
//     }
//   };

//   return (
//     <div className="bg-white border-2 border-gray-200 rounded-lg overflow-hidden hover:shadow-lg transition-shadow">
//       {/* Header */}
//       <div className="flex items-center justify-between p-3 bg-gray-50 border-b border-gray-200">
//         <div className="flex items-center gap-2 flex-1 min-w-0">
//           <span className="text-xl">{getLanguageIcon(snippet.language)}</span>
//           <div className="flex-1 min-w-0">
//             <h5 className="font-semibold text-gray-800 truncate">
//               {snippet.title}
//             </h5>
//             {snippet.description && (
//               <p className="text-xs text-gray-600 truncate mt-0.5">
//                 {snippet.description}
//               </p>
//             )}
//           </div>
//         </div>

//         <div className="flex items-center gap-1">
//           <button
//             type="button"
//             onClick={handleCopy}
//             className={`p-2 rounded-lg transition-all ${
//               copied
//                 ? 'bg-green-100 text-green-600'
//                 : 'bg-blue-100 text-blue-600 hover:bg-blue-200'
//             }`}
//             title="Copy code"
//           >
//             {copied ? <FiCheck size={18} /> : <FiCopy size={18} />}
//           </button>
//           <button
//             type="button"
//             onClick={handleDelete}
//             className="p-2 bg-red-100 text-red-600 hover:bg-red-200 rounded-lg transition-colors"
//             title="Delete snippet"
//           >
//             <FiTrash2 size={18} />
//           </button>
//         </div>
//       </div>

//       {/* Code Block */}
//       <div className="relative">
//         <SyntaxHighlighter
//           language={snippet.language}
//           style={vscDarkPlus}
//           showLineNumbers={true}
//           customStyle={{
//             margin: 0,
//             borderRadius: 0,
//             fontSize: '13px',
//             maxHeight: '400px',
//           }}
//           codeTagProps={{
//             style: {
//               fontFamily: "'Fira Code', 'Courier New', monospace",
//             },
//           }}
//         >
//           {snippet.code}
//         </SyntaxHighlighter>

//         {/* Language Badge */}
//         <div className="absolute top-2 right-2">
//           <span className="px-2 py-1 bg-gray-800 bg-opacity-70 text-white text-xs font-mono rounded backdrop-blur-sm">
//             {snippet.language}
//           </span>
//         </div>
//       </div>

//       {/* Footer */}
//       <div className="px-3 py-2 bg-gray-50 border-t border-gray-200 flex items-center justify-between text-xs text-gray-500">
//         <span>
//           {snippet.code.split('\n').length} lines • {snippet.code.length} characters
//         </span>
//         <span>
//           Added: {new Date(snippet.addedAt).toLocaleDateString()}
//         </span>
//       </div>
//     </div>
//   );
// };

// export default CodeSnippetCard; 
import { useState } from 'react';
import { FiCopy, FiTrash2, FiCheck, FiCode } from 'react-icons/fi';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';

const CodeSnippetCard = ({ snippet, onDelete, getLanguageIcon }) => {
  const [copied, setCopied] = useState(false);

  // Copy to clipboard
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(snippet.code);
      setCopied(true);
      toast.success('Code copied to clipboard!');

      console.log('📋 [CodeSnippetCard] Code copied:', {
        snippetId: snippet.id,
        language: snippet.language,
      });

      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('❌ [CodeSnippetCard] Copy failed:', error);
      toast.error('Failed to copy code');
    }
  };

  // Delete with confirmation
  const handleDelete = () => {
    if (window.confirm(`Delete code snippet "${snippet.title}"?`)) {
      onDelete(snippet.id);
    }
  };

  return (
    <div className="group bg-white border-2 border-gray-200 rounded-2xl overflow-hidden hover:border-gray-300 hover:shadow-xl transition-all duration-300">
      {/* Header */}
      <div className="flex flex-col xs:flex-row xs:items-center justify-between gap-3 p-4 sm:p-5 bg-gradient-to-r from-gray-50 to-gray-100 border-b-2 border-gray-200">
        <div className="flex items-start gap-3 flex-1 min-w-0">
          <div className="flex-shrink-0 w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-white border-2 border-gray-200 flex items-center justify-center">
            <span className="text-xl sm:text-2xl">{getLanguageIcon(snippet.language)}</span>
          </div>
          <div className="flex-1 min-w-0">
            <h5 className="font-bold text-gray-900 text-sm sm:text-base truncate group-hover:text-black transition-colors">
              {snippet.title}
            </h5>
            {snippet.description && (
              <p className="text-xs sm:text-sm text-gray-600 line-clamp-2 mt-1">
                {snippet.description}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className={`flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-lg transition-all font-semibold text-sm active:scale-95 ${
              copied
                ? 'bg-gray-900 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
            title="Copy code"
          >
            {copied ? (
              <>
                <FiCheck size={16} />
                <span className="hidden xs:inline">Copied</span>
              </>
            ) : (
              <>
                <FiCopy size={16} />
                <span className="hidden xs:inline">Copy</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={handleDelete}
            className="w-9 h-9 flex items-center justify-center text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all active:scale-95"
            title="Delete snippet"
          >
            <FiTrash2 size={16} />
          </button>
        </div>
      </div>

      {/* Code Block */}
      <div className="relative">
        <SyntaxHighlighter
          language={snippet.language}
          style={vscDarkPlus}
          showLineNumbers={true}
          customStyle={{
            margin: 0,
            borderRadius: 0,
            fontSize: '13px',
            maxHeight: '400px',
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
          <span className="px-3 py-1 bg-gray-900 bg-opacity-90 text-white text-xs font-bold rounded-lg backdrop-blur-sm shadow-lg border border-gray-700">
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
          {new Date(snippet.addedAt).toLocaleDateString()}
        </span>
      </div>
    </div>
  );
};

export default CodeSnippetCard;