
// ==========================================
import { useState, useEffect, useCallback } from 'react';
import { FiX, FiSave, FiLoader, FiAlertCircle, FiCheckCircle, FiEdit2, FiLayers, FiFileText, FiImage, FiFile, FiLink, FiCode, FiCommand } from 'react-icons/fi';
import SimpleNoteEditor from './SimpleNoteEditor';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import { extractPlainTextFromNote, parseStructuredNoteBlocks } from '../../utils/fileUtils';

const renderPreviewBlocks = (rawContent) => {
  const blocks = parseStructuredNoteBlocks(rawContent);
  if (blocks.length === 0) return null;

  return blocks.map((block, idx) => {
    if (block.type === 'hr') {
      return <hr key={idx} className="my-1.5 border-gray-200" />;
    }
    if (block.type === 'codeblock') {
      return (
        <pre key={idx} className="my-1 p-2 bg-slate-900 text-slate-100 rounded-lg font-mono text-xs overflow-x-auto">
          <code>{block.code}</code>
        </pre>
      );
    }
    if (block.type === 'h1') {
      return (
        <h4 key={idx} className="text-sm sm:text-base font-extrabold text-slate-900 mt-2 first:mt-0 mb-0.5 pb-0.5 border-b border-indigo-200">
          {block.plainText}
        </h4>
      );
    }
    if (block.type === 'h2') {
      return (
        <h5 key={idx} className="text-xs sm:text-sm font-bold text-slate-800 mt-1.5 first:mt-0 mb-0.5 pl-2 border-l-2 border-indigo-600">
          {block.plainText}
        </h5>
      );
    }
    if (block.type === 'h3') {
      return (
        <h6 key={idx} className="text-xs sm:text-[13px] font-bold text-indigo-950 mt-1.5 first:mt-0 mb-0.5">
          {block.plainText}
        </h6>
      );
    }
    if (block.type === 'ul') {
      return (
        <ul key={idx} className="list-disc pl-4 my-0.5 space-y-0.5 text-xs sm:text-sm text-slate-700">
          {block.items.map((it, i) => (
            <li key={i}>{it.plainText}</li>
          ))}
        </ul>
      );
    }
    if (block.type === 'ol') {
      return (
        <ol key={idx} className="list-decimal pl-4 my-0.5 space-y-0.5 text-xs sm:text-sm text-slate-700">
          {block.items.map((it, i) => (
            <li key={i}>{it.plainText}</li>
          ))}
        </ol>
      );
    }
    if (block.type === 'callout') {
      return (
        <div key={idx} className="my-1 pl-2.5 py-1 bg-amber-50 border-l-2 border-amber-500 rounded-r text-xs sm:text-sm text-slate-800">
          {block.plainText}
        </div>
      );
    }
    return (
      <p key={idx} className="text-xs sm:text-sm text-slate-700 my-0.5 leading-relaxed">
        {block.plainText}
      </p>
    );
  });
};

const ConceptForm = ({ concept, onSubmit, onClose, level, isLoading = false }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
  });
  const [noteContent, setNoteContent] = useState(null);
  const [showEditor, setShowEditor] = useState(false);
  const [localLoading, setLocalLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  const loading = isLoading || localLoading;

  useEffect(() => {
    if (concept) {
      console.log('📝 [ConceptForm] Editing concept:', concept);
      setFormData({
        title: concept.title || '',
        description: concept.description || '',
      });
      if (concept.content) {
        console.log('📝 [ConceptForm] Existing content:', concept.content);
        setNoteContent(concept.content);
      }
    }
  }, [concept]);

  useEffect(() => {
    const hasChanges =
      formData.title !== (concept?.title || '') ||
      formData.description !== (concept?.description || '') ||
      JSON.stringify(noteContent) !== JSON.stringify(concept?.content || null);

    setHasUnsavedChanges(hasChanges);
  }, [formData, noteContent, concept]);

  const handleClose = useCallback(() => {
    if (hasUnsavedChanges && !loading) {
      if (window.confirm('You have unsaved changes. Are you sure you want to close?')) {
        onClose();
      }
    } else {
      onClose();
    }
  }, [hasUnsavedChanges, loading, onClose]);

  const validateForm = useCallback(() => {
    const newErrors = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Concept title is required';
    } else if (formData.title.trim().length < 2) {
      newErrors.title = 'Title must be at least 2 characters';
    } else if (formData.title.trim().length > 100) {
      newErrors.title = 'Title must be less than 100 characters';
    }

    if (formData.description.length > 500) {
      newErrors.description = 'Description must be less than 500 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [formData.title, formData.description]);

  const handleSubmit = useCallback(async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      toast.error('Please fix the errors before submitting');
      return;
    }

    if (loading) return;

    setLocalLoading(true);

    try {
      const conceptData = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        content: noteContent || null,
      };

      console.log('🚀 [ConceptForm] SUBMITTING:', {
        title: conceptData.title,
        hasContent: !!conceptData.content,
        contentKeys: conceptData.content ? Object.keys(conceptData.content) : [],
        content: conceptData.content,
      });

      if (conceptData.content) {
        const contentCheck = {
          hasText: !!(conceptData.content.content && conceptData.content.content.trim()),
          hasImages: !!(conceptData.content.images && conceptData.content.images.length > 0),
          hasFiles: !!(conceptData.content.files && conceptData.content.files.length > 0),
          hasLinks: !!(conceptData.content.links && conceptData.content.links.length > 0),
          hasCodeSnippets: !!(conceptData.content.codeSnippets && conceptData.content.codeSnippets.length > 0),
        };

        console.log('📦 [ConceptForm] Content breakdown:', contentCheck);

        if (
          !contentCheck.hasText &&
          !contentCheck.hasImages &&
          !contentCheck.hasFiles &&
          !contentCheck.hasLinks &&
          !contentCheck.hasCodeSnippets
        ) {
          console.warn('⚠️ [ConceptForm] Content object exists but is empty');
          conceptData.content = null;
        }
      }

      await onSubmit(conceptData);

      setHasUnsavedChanges(false);
    } catch (error) {
      console.error('❌ [ConceptForm] Error saving concept:', error);
      toast.error(error.message || 'Failed to save concept. Please try again.');
    } finally {
      setLocalLoading(false);
    }
  }, [validateForm, loading, formData.title, formData.description, noteContent, onSubmit]);

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));

    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const handleSaveNote = useCallback((content) => {
    console.log('💾 [ConceptForm] Saving note content:', content);

    if (!content || typeof content !== 'object') {
      console.error('❌ [ConceptForm] Invalid content received:', content);
      toast.error('Invalid content format');
      return;
    }

    const hasData =
      (content.content && content.content.trim()) ||
      (content.images && content.images.length > 0) ||
      (content.files && content.files.length > 0) ||
      (content.links && content.links.length > 0) ||
      (content.codeSnippets && content.codeSnippets.length > 0);

    if (!hasData) {
      console.warn('⚠️ [ConceptForm] Content saved but is empty');
    }

    console.log('✅ [ConceptForm] Content validated and saved:', {
      hasText: !!(content.content && content.content.trim()),
      imagesCount: content.images?.length || 0,
      filesCount: content.files?.length || 0,
      linksCount: content.links?.length || 0,
      codeSnippetsCount: content.codeSnippets?.length || 0,
    });

    setNoteContent(content);
    setShowEditor(false);
    toast.success('Content saved successfully!');
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        if (!showEditor && !loading) {
          handleSubmit(e);
        }
      }

      if (e.key === 'Escape' && !showEditor && !loading) {
        handleClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [handleClose, showEditor, loading, handleSubmit]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-slate-900/45 backdrop-blur-xs flex items-center justify-center p-2.5 sm:p-4 z-50 overflow-y-auto"
      onClick={(e) => e.target === e.currentTarget && !loading && handleClose()}
    >
      <motion.div
        initial={{ scale: 0.97, opacity: 0, y: 14 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.97, opacity: 0, y: 14 }}
        transition={{ duration: 0.18 }}
        className="relative bg-white rounded-2xl border border-slate-200 shadow-xl max-w-4xl w-full my-2 sm:my-6 max-h-[92dvh] sm:max-h-[90vh] flex flex-col overflow-hidden"
      >
        <div className="flex-shrink-0 flex justify-between items-center gap-3 px-4 sm:px-6 py-4 border-b border-slate-200/80 bg-white">
          <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 flex-1 min-w-0">
            <span className="w-8 h-8 rounded-lg bg-slate-100 border border-slate-200/80 flex items-center justify-center text-slate-700 flex-shrink-0">
              {concept ? <FiEdit2 size={15} /> : <FiLayers size={15} />}
            </span>
            <h2 className="text-base sm:text-lg font-semibold text-slate-900 tracking-tight">
              {concept ? 'Edit Concept' : 'Create Concept'}
            </h2>
            {level && (
              <span className="px-2 py-0.5 bg-slate-100 text-slate-700 border border-slate-200/80 rounded-md text-xs font-medium tabular-nums">
                {level === 2 ? 'Main Concept' : `Level ${level - 1}`}
              </span>
            )}
            {hasUnsavedChanges && !loading && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-amber-50 text-amber-700 border border-amber-200/80 rounded-md text-xs font-medium">
                <FiAlertCircle size={12} />
                <span className="hidden sm:inline">Unsaved changes</span>
                <span className="sm:hidden">Unsaved</span>
              </span>
            )}
            {loading && (
              <span className="inline-flex items-center gap-1.5 text-slate-600 text-xs font-medium">
                <FiLoader className="animate-spin" size={13} />
                <span className="hidden sm:inline">Saving...</span>
              </span>
            )}
          </div>

          <button
            onClick={handleClose}
            disabled={loading}
            className="w-8 h-8 flex items-center justify-center text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors disabled:opacity-50 cursor-pointer flex-shrink-0"
            title="Close (Esc)"
          >
            <FiX size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4 sm:space-y-5">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Concept title <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => handleInputChange('title', e.target.value)}
                className={`w-full h-10 px-3 border rounded-lg focus:ring-2 transition-colors outline-none text-sm shadow-2xs ${
                  errors.title
                    ? 'border-red-400 bg-red-50/40 focus:border-red-500 focus:ring-red-500/15'
                    : 'border-slate-200 hover:border-slate-300 focus:border-slate-900 focus:ring-slate-900/10 bg-white'
                } ${loading ? 'opacity-60 cursor-not-allowed' : ''}`}
                placeholder="e.g., Quadratic Formula, useState Hook"
                required
                disabled={loading}
                maxLength={100}
                autoFocus={!concept}
              />
              {errors.title && (
                <p className="mt-1.5 text-xs text-red-600 flex items-center gap-1 font-medium">
                  <FiAlertCircle size={13} />
                  {errors.title}
                </p>
              )}
              <p className="mt-1 text-[11px] text-slate-400 tabular-nums">
                {formData.title.length}/100 characters
              </p>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Brief description <span className="text-slate-400 font-normal">(Optional)</span>
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => handleInputChange('description', e.target.value)}
                rows="2"
                className={`w-full px-3 py-2.5 border rounded-lg focus:ring-2 resize-none transition-colors outline-none text-sm shadow-2xs ${
                  errors.description
                    ? 'border-red-400 bg-red-50/40 focus:border-red-500 focus:ring-red-500/15'
                    : 'border-slate-200 hover:border-slate-300 focus:border-slate-900 focus:ring-slate-900/10 bg-white'
                } ${loading ? 'opacity-60 cursor-not-allowed' : ''}`}
                placeholder="Short summary of this concept..."
                disabled={loading}
                maxLength={500}
              />
              {errors.description && (
                <p className="mt-1.5 text-xs text-red-600 flex items-center gap-1 font-medium">
                  <FiAlertCircle size={13} />
                  {errors.description}
                </p>
              )}
              <p className="mt-1 text-[11px] text-slate-400 tabular-nums">
                {formData.description.length}/500 characters
              </p>
            </div>

            <div className="border-t border-slate-200/80 pt-4 sm:pt-5">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 sm:gap-4 mb-3">
                <h3 className="text-sm sm:text-[15px] font-semibold text-slate-900 flex items-center gap-2">
                  <FiFileText size={15} className="text-slate-500" />
                  <span>Structured Notes &amp; Attachments</span>
                  <span className="text-xs text-slate-400 font-normal">(Optional)</span>
                </h3>

                {noteContent ? (
                  <div className="flex items-center gap-3 w-full sm:w-auto">
                    <span className="text-xs text-emerald-700 font-medium inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-50 border border-emerald-200/80 rounded-md">
                      <FiCheckCircle size={13} className="text-emerald-600" />
                      Saved
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowEditor(true)}
                      disabled={loading}
                      className="text-xs sm:text-sm text-slate-800 hover:text-slate-950 font-medium underline underline-offset-2 disabled:opacity-50 transition-colors cursor-pointer"
                    >
                      Edit Content
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowEditor(true)}
                    disabled={loading}
                    className="w-full sm:w-auto h-9 px-4 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors text-xs sm:text-sm font-medium shadow-2xs disabled:opacity-50 cursor-pointer"
                  >
                    Add Content
                  </button>
                )}
              </div>

              <AnimatePresence>
                {showEditor && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.22 }}
                    className="mt-3"
                  >
                    <SimpleNoteEditor
                      initialContent={noteContent?.content || ''}
                      initialImages={noteContent?.images || []}
                      initialFiles={noteContent?.files || []}
                      initialLinks={noteContent?.links || []}
                      initialCodeSnippets={noteContent?.codeSnippets || []}
                      onSave={handleSaveNote}
                      onCancel={() => setShowEditor(false)}
                    />
                  </motion.div>
                )}
              </AnimatePresence>

              {noteContent && !showEditor && (
                <div className="bg-slate-50/80 rounded-xl p-3.5 border border-slate-200/80">
                  {extractPlainTextFromNote(noteContent.content) && (
                    <div className="bg-white rounded-lg p-3 border border-slate-200/80 max-h-48 overflow-y-auto mb-2.5">
                      {renderPreviewBlocks(noteContent.content)}
                    </div>
                  )}
                  <div className="flex flex-wrap gap-2 text-xs text-slate-600 font-medium">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-white border border-slate-200/80 rounded-md tabular-nums">
                      <FiImage size={12} className="text-blue-600" />
                      {noteContent.images?.length || 0} images
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-white border border-slate-200/80 rounded-md tabular-nums">
                      <FiFile size={12} className="text-emerald-600" />
                      {noteContent.files?.length || 0} files
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-white border border-slate-200/80 rounded-md tabular-nums">
                      <FiLink size={12} className="text-violet-600" />
                      {noteContent.links?.length || 0} links
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-white border border-slate-200/80 rounded-md tabular-nums">
                      <FiCode size={12} className="text-indigo-600" />
                      {noteContent.codeSnippets?.length || 0} code
                    </span>
                  </div>
                  {!extractPlainTextFromNote(noteContent.content) &&
                    (!noteContent.images || noteContent.images.length === 0) &&
                    (!noteContent.files || noteContent.files.length === 0) &&
                    (!noteContent.links || noteContent.links.length === 0) &&
                    (!noteContent.codeSnippets || noteContent.codeSnippets.length === 0) && (
                      <div className="mt-2.5 p-2.5 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-800 font-medium flex items-center gap-1.5">
                        <FiAlertCircle size={14} className="flex-shrink-0" />
                        <span>Content is empty. Add notes or attachments above.</span>
                      </div>
                    )}
                </div>
              )}
            </div>

            {!showEditor && (
              <div className="flex flex-col-reverse sm:flex-row justify-end gap-2.5 pt-4 border-t border-slate-200/80">
                <button
                  type="button"
                  onClick={handleClose}
                  disabled={loading}
                  className="h-9 sm:h-10 px-4 bg-white border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors font-medium disabled:opacity-50 text-xs sm:text-sm cursor-pointer"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={loading || !formData.title.trim()}
                  className="flex-1 sm:flex-initial h-9 sm:h-10 px-5 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors font-medium shadow-2xs disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-xs sm:text-sm cursor-pointer"
                >
                  {loading ? (
                    <>
                      <FiLoader className="animate-spin" size={15} />
                      <span>{concept ? 'Updating...' : 'Creating...'}</span>
                    </>
                  ) : (
                    <>
                      <FiSave size={15} />
                      <span>{concept ? 'Update Concept' : 'Create Concept'}</span>
                    </>
                  )}
                </button>
              </div>
            )}

            <div className="text-xs text-slate-500 border-t border-slate-200/80 bg-slate-50/70 -mx-4 sm:-mx-6 -mb-4 sm:-mb-6 px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-medium text-slate-600">
                <FiCommand size={12} className="text-slate-400" />
                <span>Shortcuts</span>
              </span>
              <div className="flex flex-wrap gap-3">
                <span className="inline-flex items-center gap-1.5">
                  <kbd className="px-1.5 py-0.5 bg-white border border-slate-200 rounded text-[11px] font-mono text-slate-700">
                    Ctrl/Cmd + S
                  </kbd>
                  <span>Save</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <kbd className="px-1.5 py-0.5 bg-white border border-slate-200 rounded text-[11px] font-mono text-slate-700">
                    Esc
                  </kbd>
                  <span>Close</span>
                </span>
              </div>
            </div>
          </form>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default ConceptForm;