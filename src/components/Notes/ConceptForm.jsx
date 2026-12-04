
// ==========================================
import { useState, useEffect, useCallback, useRef, useId } from 'react';
import { FiX, FiSave, FiLoader, FiAlertCircle, FiEdit2, FiLayers, FiFileText, FiCommand } from 'react-icons/fi';
import SimpleNoteEditor from './SimpleNoteEditor';
import JumpToBottomButton from '../Common/JumpToBottomButton';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
const ConceptForm = ({ concept, onSubmit, onClose, level, isLoading = false }) => {
  const [formData, setFormData] = useState(() => ({
    title: concept?.title || '',
    description: concept?.description || '',
  }));
  const initialContent = useRef(concept?.content && typeof concept.content === 'object' ? concept.content : null).current;
  const editorRef = useRef(null);
  const scrollRef = useRef(null);
  const submitActionsRef = useRef(null);
  const submitting = useRef(false);
  const formId = useId();
  const [editorDirty, setEditorDirty] = useState(false);
  const [uploadCount, setUploadCount] = useState(0);
  const [localLoading, setLocalLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const loading = isLoading || localLoading;
  const hasUnsavedChanges = editorDirty || formData.title !== (concept?.title || '') || formData.description !== (concept?.description || '');

  const handleClose = useCallback(() => {
    if (loading || uploadCount > 0 || editorRef.current?.isUploading()) {
      if (!loading) toast.error('Please wait for uploads to finish before closing.');
      return;
    }
    if ((hasUnsavedChanges || editorRef.current?.isDirty()) && !window.confirm('You have unsaved changes. Are you sure you want to close?')) return;
    onClose();
  }, [hasUnsavedChanges, loading, onClose, uploadCount]);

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

    if (loading || submitting.current) return;

    submitting.current = true;
    setLocalLoading(true);

    try {
      if (!editorRef.current) throw new Error('Content editor is not ready. Please try again.');
      const conceptData = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        content: editorRef.current.getContent(),
      };
      await onSubmit(conceptData);
    } catch (error) {
      console.error('Error saving concept:', error);
      toast.error(error.message || 'Failed to save concept. Please try again.');
    } finally {
      submitting.current = false;
      setLocalLoading(false);
    }
  }, [validateForm, loading, formData.title, formData.description, onSubmit]);

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));

    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        if (!loading) handleSubmit(e);
      }
      if (e.key === 'Escape' && !loading) handleClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [handleClose, loading, handleSubmit]);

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

        <div className="flex justify-end border-b border-slate-100 bg-slate-50/60 px-4 py-2 sm:px-6">
          <JumpToBottomButton scrollRef={scrollRef} targetRef={submitActionsRef} label={concept ? 'Jump to Update Concept' : 'Jump to Create Concept'} />
        </div>
        <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto">
          <form id={formId} onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4 sm:space-y-5">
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

              </div>
              <SimpleNoteEditor
                ref={editorRef}
                initialNote={initialContent}
                initialContent={initialContent?.content || ''}
                initialImages={initialContent?.images}
                initialFiles={initialContent?.files}
                initialLinks={initialContent?.links}
                initialCodeSnippets={initialContent?.codeSnippets}
                initialMetadata={initialContent?.metadata}
                onDirtyChange={setEditorDirty}
                onUploadCountChange={setUploadCount}
                disabled={loading}
                formId={formId}
                submitLabel={concept ? 'Update Concept' : 'Create Concept'}
                canSubmit={!loading && uploadCount === 0 && !!formData.title.trim()}
              />
            </div>

            <div ref={submitActionsRef} tabIndex={-1} aria-label="Concept save actions" className="flex flex-col-reverse sm:flex-row justify-end gap-2.5 pt-4 border-t border-slate-200/80 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-300">
              <button type="button" onClick={handleClose} disabled={loading} className="w-full sm:w-auto min-h-11 px-4 bg-white border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors font-medium disabled:opacity-50 text-xs sm:text-sm cursor-pointer">Cancel</button>
              <button type="submit" disabled={loading || uploadCount > 0 || !formData.title.trim()} className="w-full sm:w-auto min-h-11 px-5 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors font-medium shadow-2xs disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-xs sm:text-sm cursor-pointer">
                {loading ? <><FiLoader className="animate-spin" size={15} /><span>{concept ? 'Updating...' : 'Creating...'}</span></> : <><FiSave size={15} /><span>{concept ? 'Update Concept' : 'Create Concept'}</span></>}
              </button>
            </div>
            {uploadCount > 0 && <p role="status" className="text-xs text-slate-500">Please wait for attachments to finish uploading before saving.</p>}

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