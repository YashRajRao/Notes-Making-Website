import {
  FiX,
  FiEdit2,
  FiClock,
  FiCalendar,
  FiFileText,
  FiImage,
  FiFile,
  FiCode,
  FiLink,
  FiInbox,
  FiCopy,
  FiCheck,
} from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';

import { useState, useMemo, useEffect, lazy, Suspense , useRef } from 'react';
import toast from 'react-hot-toast';
import ImageDisplay from './ImageDisplay';
import JumpToBottomButton from '../Common/JumpToBottomButton';
import FilesList from './FilesList';
import LinksDisplay from './LinksDisplay';
import {
  extractPlainTextFromNote,
  parseStructuredNoteBlocks,
} from '../../utils/fileUtils';
import {
  getNoteTypographyClasses,
  NOTE_READER_SURFACE_CLASSES,
} from '../../utils/noteStyles';

const CodeSnippetsDisplay = lazy(() => import('./CodeSnippetsDisplay'));

const formatConceptDate = (timestamp) => {
  if (!timestamp) return null;

  try {
    const date =
      typeof timestamp?.toDate === 'function'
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
      return <code key={idx}>{run.text}</code>;
    }

    let node = run.text;

    if (run.bold) {
      node = <strong>{node}</strong>;
    }

    if (run.italic) {
      node = <em>{node}</em>;
    }

    if (run.underline) {
      node = <u>{node}</u>;
    }

    if (run.highlight) {
      node = <mark>{node}</mark>;
    }

    return <span key={idx}>{node}</span>;
  });
};

const renderFormattedNotes = (rawText) => {
  const blocks = parseStructuredNoteBlocks(rawText);

  if (blocks.length === 0) return null;

  return blocks.map((block, index) => {
    if (block.type === 'spacer') {
      return (
        <p key={index}>
          <br />
        </p>
      );
    }

    if (block.type === 'hr') {
      return <hr key={index} />;
    }

    if (block.type === 'codeblock') {
      return (
        <pre key={index}>
          <code>{block.code}</code>
        </pre>
      );
    }

    if (block.type === 'h1') {
      return <h1 key={index}>{renderInlineRuns(block.runs)}</h1>;
    }

    if (block.type === 'h2') {
      return <h2 key={index}>{renderInlineRuns(block.runs)}</h2>;
    }

    if (block.type === 'h3') {
      return <h3 key={index}>{renderInlineRuns(block.runs)}</h3>;
    }

    if (block.type === 'ul') {
      return (
        <ul key={index}>
          {block.items.map((item, liIdx) => (
            <li key={liIdx}>{renderInlineRuns(item.runs)}</li>
          ))}
        </ul>
      );
    }

    if (block.type === 'ol') {
      return (
        <ol key={index}>
          {block.items.map((item, liIdx) => (
            <li key={liIdx}>{renderInlineRuns(item.runs)}</li>
          ))}
        </ol>
      );
    }

    if (block.type === 'callout') {
      return (
        <blockquote key={index}>
          {renderInlineRuns(block.runs)}
        </blockquote>
      );
    }

    return <p key={index}>{renderInlineRuns(block.runs)}</p>;
  });
};

const ConceptViewer = ({ concept, isOpen, onClose, onEdit }) => {
  const scrollRef = useRef(null);
  const bottomRef = useRef(null);
  const [activeTab, setActiveTab] = useState(null);
  const [readerSize, setReaderSize] = useState('md');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setCopied(false);
  }, [concept, isOpen]);

  useEffect(() => {
    if (!copied) return;

    const timeout = setTimeout(() => {
      setCopied(false);
    }, 2000);

    return () => clearTimeout(timeout);
  }, [copied]);

  const handleCopyNotes = async () => {
    try {
      // Copy the complete saved note, including content outside the viewport.
      const noteText = extractPlainTextFromNote(
        concept?.content?.content
      );

      await navigator.clipboard.writeText(noteText);

      setCopied(true);
      toast.success('All notes copied to clipboard!');
    } catch {
      setCopied(false);
      toast.error(
        'Unable to copy notes. Please allow clipboard access and try again.'
      );
    }
  };

  const availableTabs = useMemo(() => {
    if (!concept?.content) return [];

    const tabs = [
      {
        id: 'notes',
        Icon: FiFileText,
        label: 'Notes',
        shortLabel: 'Notes',
        hasContent: Boolean(
          extractPlainTextFromNote(concept.content.content)
        ),
        count: null,
      },
      {
        id: 'images',
        Icon: FiImage,
        label: 'Images',
        shortLabel: 'Images',
        hasContent: concept.content.images?.length > 0,
        count: concept.content.images?.length || 0,
      },
      {
        id: 'files',
        Icon: FiFile,
        label: 'Files',
        shortLabel: 'Files',
        hasContent: concept.content.files?.length > 0,
        count: concept.content.files?.length || 0,
      },
      {
        id: 'code',
        Icon: FiCode,
        label: 'Code Snippets',
        shortLabel: 'Code',
        hasContent: concept.content.codeSnippets?.length > 0,
        count: concept.content.codeSnippets?.length || 0,
      },
      {
        id: 'links',
        Icon: FiLink,
        label: 'Links',
        shortLabel: 'Links',
        hasContent: concept.content.links?.length > 0,
        count: concept.content.links?.length || 0,
      },
    ];

    return tabs.filter((tab) => tab.hasContent);
  }, [concept]);

  useEffect(() => {
    if (availableTabs.length === 0) {
      if (activeTab !== null) {
        setActiveTab(null);
      }

      return;
    }

    if (
      !activeTab ||
      !availableTabs.some((tab) => tab.id === activeTab)
    ) {
      setActiveTab(availableTabs[0].id);
    }
  }, [availableTabs, activeTab]);

  if (!isOpen || !concept) return null;

  const hasContent = availableTabs.length > 0;
  const createdDate = formatConceptDate(concept.createdAt);
  const updatedDate = formatConceptDate(
    concept.updatedAt ||
      concept.lastModified ||
      concept.content?.metadata?.lastModified
  );

  const renderTabContent = () => {
    if (!concept.content) return null;

    switch (activeTab) {
      case 'notes':
        return (
          <motion.div
            key="notes"
            initial={{ opacity: 0, x: 8 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -8 }}
            transition={{ duration: 0.2, ease: 'easeInOut' }}
            className="w-full"
          >
            <div className="bg-white rounded-xl p-3 sm:p-4 border border-slate-200 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-2 px-1 pb-2.5 mb-2 border-b border-gray-100">
                <span className="text-xs font-bold uppercase tracking-wider text-indigo-700">
                  Study Notes
                </span>


                <div className="flex flex-wrap items-center gap-2">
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
                        aria-pressed={readerSize === opt.id}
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

                  <button
                    type="button"
                    onClick={handleCopyNotes}
                    title="Copy all notes"
                    className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-gray-700 transition-colors hover:bg-gray-50 hover:text-gray-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
                  >
                    {copied ? (
                      <FiCheck size={14} aria-hidden="true" />
                    ) : (
                      <FiCopy size={14} aria-hidden="true" />
                    )}

                    <span aria-live="polite">
                      {copied ? 'Copied!' : 'Copy'}
                    </span>
                  </button>
                </div>

              </div>

              <div
                className={`${NOTE_READER_SURFACE_CLASSES} ${getNoteTypographyClasses(readerSize)}`}
              >
                {renderFormattedNotes(concept.content.content)}
              </div>
            </div>
          </motion.div>
        );

      case 'images':
        return (
          <motion.div
            key="images"
            initial={{ opacity: 0, x: 8 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -8 }}
            transition={{ duration: 0.2, ease: 'easeInOut' }}
            className="w-full"
          >
            <ImageDisplay images={concept.content.images} />
          </motion.div>
        );

      case 'files':
        return (
          <motion.div
            key="files"
            initial={{ opacity: 0, x: 8 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -8 }}
            transition={{ duration: 0.2, ease: 'easeInOut' }}
            className="w-full"
          >
            <FilesList files={concept.content.files} />
          </motion.div>
        );

      case 'code':
        return (
          <motion.div
            key="code"
            initial={{ opacity: 0, x: 8 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -8 }}
            transition={{ duration: 0.2, ease: 'easeInOut' }}
            className="w-full"
          >
            <Suspense
              fallback={
                <div className="py-8 text-center text-xs text-slate-500">
                  Loading code snippets...
                </div>
              }
            >
              <CodeSnippetsDisplay
                codeSnippets={concept.content.codeSnippets}
              />
            </Suspense>
          </motion.div>
        );

      case 'links':
        return (
          <motion.div
            key="links"
            initial={{ opacity: 0, x: 8 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -8 }}
            transition={{ duration: 0.2, ease: 'easeInOut' }}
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
      className="fixed inset-0 bg-slate-900/45 backdrop-blur-xs flex items-center justify-center p-2.5 sm:p-4 z-50"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.97, opacity: 0, y: 12 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.97, opacity: 0, y: 12 }}
        transition={{ duration: 0.18 }}
        className="relative bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-4xl my-2 sm:my-6 flex flex-col max-h-[92dvh] sm:max-h-[90vh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex-shrink-0 border-b border-slate-200/80 bg-white">
          <div className="flex items-start justify-between gap-3 p-4 sm:p-5">
            <div className="flex-1 min-w-0">
              <h2 className="text-base sm:text-xl font-semibold text-slate-900 tracking-tight mb-1 leading-snug [overflow-wrap:anywhere]">
                {concept.title}
              </h2>

              {concept.description && (
                <p className="text-xs sm:text-sm text-slate-500 leading-relaxed [overflow-wrap:anywhere]">
                  {concept.description}
                </p>
              )}

              {(createdDate || updatedDate) && (
                <div className="flex flex-wrap items-center gap-3 mt-2.5 text-xs text-slate-400">
                  {createdDate && (
                    <span className="inline-flex items-center gap-1">
                      <FiCalendar size={12} />
                      <span className="hidden xs:inline">
                        Created{' '}
                      </span>
                      {createdDate}
                    </span>
                  )}

                  {updatedDate && (
                    <span className="inline-flex items-center gap-1">
                      <FiClock size={12} />
                      <span className="hidden xs:inline">
                        Updated{' '}
                      </span>
                      {updatedDate}
                    </span>
                  )}
                </div>
              )}
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              {onEdit && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onEdit(concept);
                  }}
                  className="w-10 h-10 flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                  title="Edit concept"
                >
                  <FiEdit2 size={15} />
                </button>
              )}

              <button
                type="button"
                onClick={onClose}
                className="w-10 h-10 flex items-center justify-center text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                title="Close"
              >
                <FiX size={18} />
              </button>
            </div>
          </div>

          {hasContent && (
            <div className="px-4 sm:px-5 pb-0 overflow-x-auto overflow-y-hidden scrollbar-hide border-t border-slate-100 bg-slate-50/50">
              <div className="flex gap-1 min-w-max sm:min-w-0">
                {availableTabs.map((tab) => {
                  const TabIcon = tab.Icon;

                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`relative px-3 sm:px-4 py-2.5 font-medium text-xs sm:text-sm transition-colors whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                        activeTab === tab.id
                          ? 'text-slate-900 bg-white'
                          : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100/60'
                      }`}
                    >
                      <TabIcon
                        size={14}
                        className={
                          activeTab === tab.id
                            ? 'text-slate-900'
                            : 'text-slate-400'
                        }
                      />

                      <span>{tab.shortLabel}</span>

                      {tab.count !== null && tab.count > 0 && (
                        <span
                          className={`inline-flex items-center justify-center min-w-[18px] h-4 px-1.5 rounded text-[10px] font-semibold tabular-nums ${
                            activeTab === tab.id
                              ? 'bg-slate-900 text-white'
                              : 'bg-slate-200/80 text-slate-600'
                          }`}
                        >
                          {tab.count}
                        </span>
                      )}

                      {activeTab === tab.id && (
                        <motion.div
                          layoutId="activeTab"
                          className="absolute bottom-0 left-0 right-0 h-0.5 bg-slate-900"
                          transition={{
                            type: 'spring',
                            bounce: 0.15,
                            duration: 0.4,
                          }}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
          {hasContent && (
            <div className="flex shrink-0 justify-end border-t border-slate-100 bg-white px-4 py-2 sm:px-5">
              {activeTab === 'notes' ? (
                  <div className="flex flex-wrap items-start gap-2">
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
                    <div className="flex flex-col items-stretch gap-1.5">
                      <button
                        type="button"
                        onClick={handleCopyNotes}
                        title="Copy all notes"
                        className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-gray-700 transition-colors hover:bg-gray-50 hover:text-gray-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
                      >
                        {copied ? <FiCheck size={14} aria-hidden="true" /> : <FiCopy size={14} aria-hidden="true" />}
                        <span aria-live="polite">{copied ? 'Copied!' : 'Copy all'}</span>
                      </button>
                      <JumpToBottomButton scrollRef={scrollRef} targetRef={bottomRef} />
                    </div>
                  </div>
              ) : (
                <JumpToBottomButton scrollRef={scrollRef} targetRef={bottomRef} />
              )}
            </div>
          )}
        </div>

        <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden bg-[#FAFAFA]">
          {!hasContent ? (
            <div className="flex items-center justify-center min-h-[260px] sm:min-h-[340px] p-6 sm:p-10">
              <div className="text-center max-w-sm">
                <div className="w-12 h-12 mx-auto mb-3.5 rounded-xl bg-white border border-slate-200 flex items-center justify-center shadow-2xs text-slate-400">
                  <FiInbox size={20} />
                </div>

                <h3 className="text-base font-semibold text-slate-900 mb-1">
                  No content added yet
                </h3>

                <p className="text-xs sm:text-sm text-slate-500 mb-5 leading-relaxed">
                  Add structured notes, images, attachments, code
                  snippets, or reference links to this concept.
                </p>

                {onEdit && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onEdit(concept);
                    }}
                    className="h-9 px-4 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors font-medium text-xs sm:text-sm shadow-2xs cursor-pointer"
                  >
                    Add Content
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="p-4 sm:p-6">
              <AnimatePresence mode="wait">
                {renderTabContent()}
              </AnimatePresence>
              <div ref={bottomRef} tabIndex={-1} aria-label="End of concept content" className="mt-4 rounded-lg text-center text-xs text-slate-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-300">
                End of content
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
};

export default ConceptViewer;