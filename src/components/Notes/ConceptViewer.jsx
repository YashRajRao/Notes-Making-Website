
import { FiX, FiEdit2, FiClock, FiCalendar } from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';
import { useState, useMemo, useEffect } from 'react';
import ImageDisplay from './ImageDisplay';
import FilesList from './FilesList';
import LinksDisplay from './LinksDisplay';
import CodeSnippetsDisplay from './CodeSnippetsDisplay';
import { extractPlainTextFromNote, parseStructuredNoteBlocks } from '../../utils/fileUtils';

const formatConceptDate = (timestamp) => {
  if (!timestamp) return null;

  try {
    const date = typeof timestamp?.toDate === 'function'
      ? timestamp.toDate()
      : typeof timestamp?.seconds === 'number'
      ? new Date(timestamp.seconds * 1000)
      : new Date(timestamp);

    if (Number.isNaN(date.getTime())) {
      return null;
    }

    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return null;
  }
};

const renderInlineRuns = (runs) => {
  if (!runs || runs.length === 0) return null;

  return runs.map((run, idx) => {
    if (run.br) {
      return <br key={idx} />;
    }

    if (run.code) {
      return (
        <code
          key={idx}
          className="px-1.5 py-0.5 mx-0.5 bg-slate-100 text-indigo-950 border border-slate-200 rounded font-mono text-[0.88em]"
        >
          {run.text}
        </code>
      );
    }

    let node = run.text;

    if (run.bold) {
      node = <strong className="font-bold text-slate-900">{node}</strong>;
    }
    if (run.italic) {
      node = <em className="italic">{node}</em>;
    }
    if (run.underline) {
      node = <u className="underline underline-offset-2">{node}</u>;
    }
    if (run.highlight) {
      node = (
        <mark className="bg-yellow-200/90 text-slate-900 px-1 rounded-sm">
          {node}
        </mark>
      );
    }

    return <span key={idx}>{node}</span>;
  });
};

const SIZE_PRESETS = {
  sm: {
    h1: 'text-base sm:text-lg',
    h2: 'text-sm sm:text-base',
    h3: 'text-xs sm:text-sm',
    body: 'text-xs sm:text-sm leading-[1.55]',
  },
  md: {
    h1: 'text-lg sm:text-xl',
    h2: 'text-base sm:text-[17px]',
    h3: 'text-sm sm:text-[15px]',
    body: 'text-sm sm:text-[15px] leading-[1.58]',
  },
  lg: {
    h1: 'text-xl sm:text-2xl',
    h2: 'text-lg sm:text-xl',
    h3: 'text-base sm:text-lg',
    body: 'text-base sm:text-[17px] leading-[1.62]',
  },
};

const renderFormattedNotes = (rawText, sizeKey = 'md') => {
  const blocks = parseStructuredNoteBlocks(rawText);
  if (blocks.length === 0) return null;

  const sz = SIZE_PRESETS[sizeKey] || SIZE_PRESETS.md;

  return blocks.map((block, index) => {
    if (block.type === 'hr') {
      return <hr key={index} className="my-2 border-gray-200" />;
    }

    if (block.type === 'codeblock') {
      return (
        <pre
          key={index}
          className="my-1.5 p-2.5 sm:p-3 bg-slate-900 text-slate-100 rounded-lg overflow-x-auto font-mono text-xs sm:text-[13px] leading-relaxed"
        >
          <code>{block.code}</code>
        </pre>
      );
    }

    if (block.type === 'h1') {
      return (
        <h1
          key={index}
          className={`${sz.h1} font-extrabold text-slate-900 mt-3 first:mt-0 mb-1 pb-1 border-b border-indigo-200 leading-snug`}
        >
          {renderInlineRuns(block.runs)}
        </h1>
      );
    }

    if (block.type === 'h2') {
      return (
        <h2
          key={index}
          className={`${sz.h2} font-bold text-slate-800 mt-2.5 first:mt-0 mb-1 pl-2.5 border-l-[3px] border-indigo-600 leading-snug`}
        >
          {renderInlineRuns(block.runs)}
        </h2>
      );
    }

    if (block.type === 'h3') {
      return (
        <h3
          key={index}
          className={`${sz.h3} font-bold text-indigo-950 mt-2 first:mt-0 mb-0.5 leading-snug`}
        >
          {renderInlineRuns(block.runs)}
        </h3>
      );
    }

    if (block.type === 'ul') {
      return (
        <ul key={index} className={`list-disc pl-5 my-1 space-y-0.5 text-slate-700 ${sz.body}`}>
          {block.items.map((item, liIdx) => (
            <li key={liIdx} className="leading-[1.52]">
              {renderInlineRuns(item.runs)}
            </li>
          ))}
        </ul>
      );
    }

    if (block.type === 'ol') {
      return (
        <ol key={index} className={`list-decimal pl-5 my-1 space-y-0.5 text-slate-700 ${sz.body}`}>
          {block.items.map((item, liIdx) => (
            <li key={liIdx} className="leading-[1.52]">
              {renderInlineRuns(item.runs)}
            </li>
          ))}
        </ol>
      );
    }

    if (block.type === 'callout') {
      return (
        <blockquote
          key={index}
          className={`my-1.5 pl-3 pr-2.5 py-1.5 bg-amber-50 border-l-[3px] border-amber-500 rounded-r-lg text-slate-800 ${sz.body}`}
        >
          {renderInlineRuns(block.runs)}
        </blockquote>
      );
    }

    return (
      <p key={index} className={`text-slate-700 my-1 whitespace-pre-wrap ${sz.body}`}>
        {renderInlineRuns(block.runs)}
      </p>
    );
  });
};

const ConceptViewer = ({ concept, isOpen, onClose, onEdit }) => {
  const [activeTab, setActiveTab] = useState(null);
  const [readerSize, setReaderSize] = useState('md');

  // Memoize available tabs
  const availableTabs = useMemo(() => {
    if (!concept?.content) return [];

    const tabs = [
      {
        id: 'notes',
        icon: '📝',
        label: 'Notes',
        shortLabel: 'Notes',
        hasContent: Boolean(extractPlainTextFromNote(concept.content.content)),
        count: null
      },
      {
        id: 'images',
        icon: '🖼️',
        label: 'Images',
        shortLabel: 'Images',
        hasContent: concept.content.images?.length > 0,
        count: concept.content.images?.length || 0
      },
      {
        id: 'files',
        icon: '📁',
        label: 'Files',
        shortLabel: 'Files',
        hasContent: concept.content.files?.length > 0,
        count: concept.content.files?.length || 0
      },
      {
        id: 'code',
        icon: '💻',
        label: 'Code Snippets',
        shortLabel: 'Code',
        hasContent: concept.content.codeSnippets?.length > 0,
        count: concept.content.codeSnippets?.length || 0
      },
      {
        id: 'links',
        icon: '🔗',
        label: 'Links',
        shortLabel: 'Links',
        hasContent: concept.content.links?.length > 0,
        count: concept.content.links?.length || 0
      }
    ];

    return tabs.filter(tab => tab.hasContent);
  }, [concept]);

  // Set default active tab
  useEffect(() => {
    if (availableTabs.length === 0) {
      if (activeTab !== null) {
        setActiveTab(null);
      }
      return;
    }

    if (!activeTab || !availableTabs.some((tab) => tab.id === activeTab)) {
      setActiveTab(availableTabs[0].id);
    }
  }, [availableTabs, activeTab]);

  if (!isOpen || !concept) return null;

  const hasContent = availableTabs.length > 0;
  const createdDate = formatConceptDate(concept.createdAt);
  const updatedDate = formatConceptDate(
    concept.updatedAt || concept.lastModified || concept.content?.metadata?.lastModified
  );

  // Render tab content
  const renderTabContent = () => {
    if (!concept.content) return null;

    switch (activeTab) {
      case 'notes':
        return (
          <motion.div
            key="notes"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
            className="w-full"
          >
            <div className="bg-white rounded-xl p-4 sm:p-5 border border-gray-200 shadow-xs">
              <div className="flex items-center justify-between gap-2 pb-2.5 mb-3 border-b border-gray-100">
                <span className="text-xs font-bold uppercase tracking-wider text-indigo-700">
                  Study Notes
                </span>
                <div className="inline-flex items-center bg-gray-100 rounded-lg p-0.5 border border-gray-200">
                  {[
                    { id: 'sm', label: 'A-' },
                    { id: 'md', label: 'A' },
                    { id: 'lg', label: 'A+' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setReaderSize(opt.id)}
                      className={`px-2 py-0.5 rounded-md text-xs font-bold transition-colors ${
                        readerSize === opt.id
                          ? 'bg-white text-gray-900 shadow-xs'
                          : 'text-gray-500 hover:text-gray-900'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="text-slate-700">
                {renderFormattedNotes(concept.content.content, readerSize)}
              </div>
            </div>
          </motion.div>
        );

      case 'images':
        return (
          <motion.div
            key="images"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
            className="w-full"
          >
            <ImageDisplay images={concept.content.images} />
          </motion.div>
        );

      case 'files':
        return (
          <motion.div
            key="files"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
            className="w-full"
          >
            <FilesList files={concept.content.files} />
          </motion.div>
        );

      case 'code':
        return (
          <motion.div
            key="code"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
            className="w-full"
          >
            <CodeSnippetsDisplay codeSnippets={concept.content.codeSnippets} />
          </motion.div>
        );

      case 'links':
        return (
          <motion.div
            key="links"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
            className="w-full"
          >
            <LinksDisplay links={concept.content.links} />
          </motion.div>
        );

      default:
        return null;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-2.5 sm:p-4 z-50"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 20 }}
        transition={{ type: "spring", duration: 0.5, bounce: 0.3 }}
        className="relative bg-white rounded-2xl shadow-2xl w-full max-w-5xl my-2 sm:my-8 flex flex-col max-h-[92dvh] sm:max-h-[90vh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex-shrink-0 border-b-2 border-gray-100 bg-gradient-to-r from-gray-50 via-white to-gray-50">
          <div className="flex flex-col sm:flex-row justify-between items-start gap-3 sm:gap-4 p-4 sm:p-6">
            <div className="flex-1 pr-20 sm:pr-0 w-full min-w-0">
              <h2 className="text-lg sm:text-2xl lg:text-3xl font-bold text-gray-900 mb-2 sm:mb-3 leading-tight break-words">
                {concept.title}
              </h2>
              {concept.description && (
                <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
                  {concept.description}
                </p>
              )}
              
              {/* Metadata */}
              <div className="flex flex-wrap items-center gap-3 sm:gap-4 mt-3 sm:mt-4 text-xs sm:text-sm text-gray-500">
                {createdDate && (
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <FiCalendar className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    <span className="hidden xs:inline">Created </span>
                    {createdDate}
                  </span>
                )}
                {updatedDate && (
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <FiClock className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    <span className="hidden xs:inline">Updated </span>
                    {updatedDate}
                  </span>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-2 absolute top-4 right-4 sm:static">
              {onEdit && (
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => {
                    onClose();
                    onEdit(concept);
                  }}
                  className="p-2 sm:p-2.5 text-gray-700 hover:text-black hover:bg-gray-100 rounded-xl transition-all duration-200"
                  title="Edit concept"
                >
                  <FiEdit2 className="w-4 h-4 sm:w-5 sm:h-5" />
                </motion.button>
              )}
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={onClose}
                className="p-2 sm:p-2.5 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-xl transition-all duration-200"
                title="Close"
              >
                <FiX className="w-5 h-5 sm:w-6 sm:h-6" />
              </motion.button>
            </div>
          </div>

          {/* Tab Navigation */}
          {hasContent && (
            <div className="px-4 sm:px-6 pb-0 overflow-x-auto overflow-y-hidden scrollbar-hide">
              <div className="flex gap-1 sm:gap-2 min-w-max sm:min-w-0">
                {availableTabs.map((tab) => (
                  <motion.button
                    key={tab.id}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setActiveTab(tab.id)}
                    className={`
                      relative px-3 sm:px-4 lg:px-6 py-2.5 sm:py-3 rounded-t-xl font-semibold text-xs sm:text-sm lg:text-base
                      transition-all duration-200 whitespace-nowrap flex items-center gap-2
                      ${activeTab === tab.id
                        ? 'bg-white text-gray-900 shadow-lg'
                        : 'bg-transparent text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                      }
                    `}
                  >
                    <span className="text-base sm:text-lg">{tab.icon}</span>
                    <span className="hidden xs:inline">{tab.shortLabel}</span>
                    {tab.count !== null && tab.count > 0 && (
                      <span className={`
                        hidden sm:inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-xs font-bold
                        ${activeTab === tab.id
                          ? 'bg-gray-900 text-white'
                          : 'bg-gray-200 text-gray-700'
                        }
                      `}>
                        {tab.count}
                      </span>
                    )}
                    
                    {/* Active Indicator */}
                    {activeTab === tab.id && (
                      <motion.div
                        layoutId="activeTab"
                        className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-gray-900 via-gray-700 to-gray-900 rounded-t-full"
                        transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                      />
                    )}
                  </motion.button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden">
          {!hasContent ? (
            <div className="flex items-center justify-center min-h-[300px] sm:min-h-[400px] p-6 sm:p-12">
              <div className="text-center max-w-md">
                <div className="text-5xl sm:text-6xl lg:text-7xl mb-4 sm:mb-6">📭</div>
                <h3 className="text-lg sm:text-xl lg:text-2xl font-bold text-gray-900 mb-2 sm:mb-3">
                  No Content Added
                </h3>
                <p className="text-sm sm:text-base text-gray-600 mb-6 sm:mb-8 leading-relaxed">
                  This concept doesn't have any detailed content yet. Click below to start adding notes, images, files, and more.
                </p>
                {onEdit && (
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => {
                      onClose();
                      onEdit(concept);
                    }}
                    className="px-6 py-3 sm:px-8 sm:py-4 bg-gray-900 text-white rounded-xl hover:bg-black transition-all duration-200 font-bold text-sm sm:text-base shadow-lg shadow-gray-900/30"
                  >
                    Add Content
                  </motion.button>
                )}
              </div>
            </div>
          ) : (
            <div className="p-4 sm:p-6 lg:p-8">
              <AnimatePresence mode="wait">
                {renderTabContent()}
              </AnimatePresence>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex-shrink-0 border-t-2 border-gray-100 p-4 sm:p-5 bg-gradient-to-r from-gray-50 to-white">
          <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 sm:gap-3">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={onClose}
              className="w-full sm:w-auto px-6 py-2.5 sm:py-3 bg-gray-100 text-gray-900 rounded-xl hover:bg-gray-200 transition-all duration-200 font-semibold text-sm sm:text-base"
            >
              Close
            </motion.button>
            {onEdit && hasContent && (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => {
                  onClose();
                  onEdit(concept);
                }}
                className="w-full sm:w-auto px-6 py-2.5 sm:py-3 bg-gray-900 text-white rounded-xl hover:bg-black transition-all duration-200 font-semibold text-sm sm:text-base shadow-lg shadow-gray-900/20"
              >
                Edit Content
              </motion.button>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default ConceptViewer;