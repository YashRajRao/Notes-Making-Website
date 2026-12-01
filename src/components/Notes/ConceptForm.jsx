
// ==========================================
import { useState, useEffect, useCallback } from 'react';
import { FiX, FiSave, FiLoader, FiAlertCircle, FiCheckCircle } from 'react-icons/fi';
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
      className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-2.5 sm:p-4 z-50 overflow-y-auto"
      onClick={(e) => e.target === e.currentTarget && !loading && handleClose()}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 50 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 50 }}
        transition={{ type: "spring", duration: 0.5 }}
        className="relative bg-white rounded-2xl shadow-2xl max-w-4xl w-full my-2 sm:my-8 max-h-[92dvh] sm:max-h-[90vh] flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="flex-shrink-0 flex flex-col sm:flex-row justify-between items-start gap-3 sm:gap-0 p-4 sm:p-6 border-b border-gray-200 bg-gradient-to-r from-gray-50 via-white to-gray-50">
          <div className="flex flex-wrap items-center gap-2 sm:gap-3 flex-1 pr-11 sm:pr-0">
            <h2 className="text-lg sm:text-2xl font-bold text-gray-900">
              {concept ? '✏️ Edit Concept' : '💡 Create Concept'}
            </h2>
            {level && (
              <span className="px-2.5 sm:px-3 py-1 bg-gray-900 text-white rounded-full text-xs sm:text-sm font-medium">
                Level {level}
              </span>
            )}
            {hasUnsavedChanges && !loading && (
              <span className="flex items-center gap-1 text-amber-600 text-xs sm:text-sm font-medium">
                <FiAlertCircle size={14} className="sm:w-4 sm:h-4" />
                <span className="hidden sm:inline">Unsaved changes</span>
                <span className="sm:hidden">Unsaved</span>
              </span>
            )}
            {loading && (
              <span className="flex items-center gap-2 text-gray-700 text-xs sm:text-sm font-medium">
                <FiLoader className="animate-spin" size={14} />
                <span className="hidden sm:inline">Saving...</span>
              </span>
            )}
          </div>

          <button 
            onClick={handleClose} 
            disabled={loading} 
            className="absolute top-4 right-4 sm:static text-gray-500 hover:text-gray-900 transition-colors p-2 hover:bg-gray-100 rounded-xl disabled:opacity-50" 
            title="Close (Esc)"
          >
            <FiX size={22} className="sm:w-6 sm:h-6" />
          </button>
        </div>

        {/* Form Content */}
        <div className="flex-1 overflow-y-auto">
          <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-5 sm:space-y-6">
            {/* Title Field */}
            <div>
              <label className="block text-sm font-bold text-gray-900 mb-2">
                Concept Title <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => handleInputChange('title', e.target.value)}
                className={`w-full px-4 py-3 sm:py-3.5 border-2 rounded-xl focus:ring-2 focus:ring-gray-900 focus:border-transparent transition-all duration-200 text-sm sm:text-base ${
                  errors.title ? 'border-red-500 bg-red-50' : 'border-gray-200 hover:border-gray-300'
                } ${loading ? 'opacity-60 cursor-not-allowed' : ''}`}
                placeholder="e.g., Quadratic Formula, useState Hook"
                required
                disabled={loading}
                maxLength={100}
                autoFocus={!concept}
              />
              {errors.title && (
                <motion.p
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-2 text-sm text-red-600 flex items-center gap-1.5 font-medium"
                >
                  <FiAlertCircle size={14} />
                  {errors.title}
                </motion.p>
              )}
              <p className="mt-1.5 text-xs text-gray-500">
                {formData.title.length}/100 characters
              </p>
            </div>

            {/* Description Field */}
            <div>
              <label className="block text-sm font-bold text-gray-900 mb-2">
                Brief Description
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => handleInputChange('description', e.target.value)}
                rows="3"
                className={`w-full px-4 py-3 sm:py-3.5 border-2 rounded-xl focus:ring-2 focus:ring-gray-900 focus:border-transparent resize-none transition-all duration-200 text-sm sm:text-base ${
                  errors.description ? 'border-red-500 bg-red-50' : 'border-gray-200 hover:border-gray-300'
                } ${loading ? 'opacity-60 cursor-not-allowed' : ''}`}
                placeholder="Short summary of this concept..."
                disabled={loading}
                maxLength={500}
              />
              {errors.description && (
                <motion.p
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-2 text-sm text-red-600 flex items-center gap-1.5 font-medium"
                >
                  <FiAlertCircle size={14} />
                  {errors.description}
                </motion.p>
              )}
              <p className="mt-1.5 text-xs text-gray-500">
                {formData.description.length}/500 characters
              </p>
            </div>

            {/* Content Section */}
            <div className="border-t-2 border-gray-100 pt-5 sm:pt-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4 mb-4">
                <h3 className="text-base sm:text-lg font-bold text-gray-900 flex items-center gap-2">
                  📝 Detailed Notes & Content
                  <span className="text-xs sm:text-sm text-gray-500 font-normal">(Optional)</span>
                </h3>

                {noteContent ? (
                  <div className="flex items-center gap-3 w-full sm:w-auto">
                    <span className="text-sm text-gray-900 font-medium flex items-center gap-1.5">
                      <FiCheckCircle size={16} className="text-green-600" />
                      Content saved
                    </span>
                    <button 
                      type="button" 
                      onClick={() => setShowEditor(true)} 
                      disabled={loading} 
                      className="text-sm text-gray-900 hover:text-black font-medium underline underline-offset-2 disabled:opacity-50 transition-colors"
                    >
                      Edit Content
                    </button>
                  </div>
                ) : (
                  <button 
                    type="button" 
                    onClick={() => setShowEditor(true)} 
                    disabled={loading} 
                    className="w-full sm:w-auto px-4 sm:px-5 py-2.5 sm:py-3 bg-gray-900 text-white rounded-xl hover:bg-black transition-all duration-200 text-sm font-semibold shadow-lg shadow-gray-900/20 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Add Content
                  </button>
                )}
              </div>

              {/* Editor */}
              <AnimatePresence>
                {showEditor && (
                  <motion.div 
                    initial={{ opacity: 0, height: 0 }} 
                    animate={{ opacity: 1, height: 'auto' }} 
                    exit={{ opacity: 0, height: 0 }} 
                    transition={{ duration: 0.3 }}
                    className="mt-4"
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

              {/* Content Preview */}
              {noteContent && !showEditor && (
                <motion.div 
                  initial={{ opacity: 0 }} 
                  animate={{ opacity: 1 }} 
                  className="bg-gradient-to-br from-gray-50 to-slate-50 rounded-xl p-3.5 sm:p-4 border-2 border-gray-100"
                >
                  {extractPlainTextFromNote(noteContent.content) && (
                    <div className="bg-white rounded-lg p-3 border border-gray-200 max-h-48 overflow-y-auto mb-2.5">
                      {renderPreviewBlocks(noteContent.content)}
                    </div>
                  )}
                  <div className="flex flex-wrap gap-3 sm:gap-4 text-xs sm:text-sm text-gray-600 font-medium">
                    <span className="inline-flex items-center gap-1.5">
                      🖼️ {noteContent.images?.length || 0} images
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      📁 {noteContent.files?.length || 0} files
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      🔗 {noteContent.links?.length || 0} links
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      💻 {noteContent.codeSnippets?.length || 0} code
                    </span>
                  </div>
                  {!extractPlainTextFromNote(noteContent.content) &&
                    (!noteContent.images || noteContent.images.length === 0) &&
                    (!noteContent.files || noteContent.files.length === 0) &&
                    (!noteContent.links || noteContent.links.length === 0) &&
                    (!noteContent.codeSnippets || noteContent.codeSnippets.length === 0) && (
                      <div className="mt-3 p-3 bg-amber-50 border-2 border-amber-200 rounded-lg text-xs sm:text-sm text-amber-800 font-medium">
                        ⚠️ Content is empty. Add some content or remove this section.
                      </div>
                    )}
                </motion.div>
              )}
            </div>

            {/* Action Buttons */}
            {!showEditor && (
              <div className="flex flex-col sm:flex-row gap-3 pt-5 sm:pt-6 border-t-2 border-gray-100">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  disabled={loading || !formData.title.trim()}
                  className="flex-1 px-6 py-3.5 sm:py-4 bg-gray-900 text-white rounded-xl hover:bg-black transition-all duration-200 font-bold shadow-lg shadow-gray-900/30 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2.5 text-sm sm:text-base"
                >
                  {loading ? (
                    <>
                      <FiLoader className="animate-spin" size={18} />
                      <span>{concept ? 'Updating...' : 'Creating...'}</span>
                    </>
                  ) : (
                    <>
                      <FiSave size={18} />
                      <span>{concept ? 'Update Concept' : 'Create Concept'}</span>
                    </>
                  )}
                </motion.button>

                <motion.button 
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="button" 
                  onClick={handleClose} 
                  disabled={loading} 
                  className="px-6 py-3.5 sm:py-4 bg-gray-100 text-gray-900 rounded-xl hover:bg-gray-200 transition-all duration-200 font-bold disabled:opacity-50 text-sm sm:text-base"
                >
                  Cancel
                </motion.button>
              </div>
            )}

            {/* Keyboard Shortcuts */}
            <div className="text-xs sm:text-sm text-gray-600 border-t-2 border-gray-100 pt-4 bg-gray-50 -mx-4 sm:-mx-6 px-4 sm:px-6 py-4 rounded-b-2xl">
              <p className="font-bold mb-2 text-gray-900">⌨️ Keyboard Shortcuts:</p>
              <div className="flex flex-wrap gap-3 sm:gap-4">
                <span className="inline-flex items-center gap-1.5">
                  <kbd className="px-2 py-1 bg-white border border-gray-300 rounded text-xs font-mono">Ctrl/Cmd + S</kbd>
                  <span>Save</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <kbd className="px-2 py-1 bg-white border border-gray-300 rounded text-xs font-mono">Esc</kbd>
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