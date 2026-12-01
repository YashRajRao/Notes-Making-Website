import { useState, useEffect, useRef, useCallback } from 'react';
import FileUploader from './FileUploader';
import ImageGallery from './ImageGallery';
import LinkManager from './LinkManager';
import CodeSnippetManager from './CodeSinppetManager';
import {
  FiSave,
  FiBold,
  FiItalic,
  FiUnderline,
  FiList,
  FiCode,
  FiAlertCircle,
  FiMaximize2,
  FiMinimize2,
  FiZap,
  FiRotateCcw,
  FiFileText,
  FiImage,
  FiFile,
  FiLink,
  FiInfo,
} from 'react-icons/fi';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import {
  convertNoteToEditorHtml,
  extractPlainTextFromNote,
  sanitizeNoteHtml,
} from '../../utils/fileUtils';

const EDITOR_SURFACE_CLASSES = [
  'w-full min-h-[280px] p-3.5 sm:p-4 bg-white border-2 border-gray-300 rounded-xl',
  'focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 transition-all outline-none',
  'text-sm sm:text-[15px] text-slate-700 leading-[1.58] break-words overflow-y-auto',
  'empty:before:content-[attr(data-placeholder)] empty:before:text-gray-400 empty:before:pointer-events-none',
  '[&_h1]:text-lg sm:[&_h1]:text-xl [&_h1]:font-extrabold [&_h1]:text-slate-900 [&_h1]:mt-2.5 [&_h1:first-child]:mt-0 [&_h1]:mb-1 [&_h1]:pb-1 [&_h1]:border-b [&_h1]:border-indigo-200 [&_h1]:leading-snug',
  '[&_h2]:text-base sm:[&_h2]:text-[17px] [&_h2]:font-bold [&_h2]:text-slate-800 [&_h2]:mt-2 [&_h2:first-child]:mt-0 [&_h2]:mb-1 [&_h2]:pl-2.5 [&_h2]:border-l-[3px] [&_h2]:border-indigo-600 [&_h2]:leading-snug',
  '[&_h3]:text-sm sm:[&_h3]:text-[15px] [&_h3]:font-bold [&_h3]:text-indigo-950 [&_h3]:mt-1.5 [&_h3:first-child]:mt-0 [&_h3]:mb-0.5 [&_h3]:leading-snug',
  '[&_p]:text-sm sm:[&_p]:text-[15px] [&_p]:text-slate-700 [&_p]:my-1 [&_p]:leading-[1.58]',
  '[&_ul]:list-disc [&_ul]:pl-5 [&_ul]:my-1 [&_ul]:space-y-0.5 [&_ul]:text-sm sm:[&_ul]:text-[15px] [&_ul]:text-slate-700',
  '[&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:my-1 [&_ol]:space-y-0.5 [&_ol]:text-sm sm:[&_ol]:text-[15px] [&_ol]:text-slate-700',
  '[&_li]:leading-[1.52]',
  '[&_blockquote]:my-1.5 [&_blockquote]:pl-3 [&_blockquote]:pr-2.5 [&_blockquote]:py-1.5 [&_blockquote]:bg-amber-50 [&_blockquote]:border-l-[3px] [&_blockquote]:border-amber-500 [&_blockquote]:rounded-r-lg [&_blockquote]:text-sm [&_blockquote]:text-slate-800',
  '[&_pre]:my-1.5 [&_pre]:p-2.5 [&_pre]:bg-slate-900 [&_pre]:text-slate-100 [&_pre]:rounded-lg [&_pre]:font-mono [&_pre]:text-xs sm:[&_pre]:text-[13px] [&_pre]:leading-relaxed [&_pre]:overflow-x-auto',
  '[&_mark]:bg-yellow-200/90 [&_mark]:text-slate-900 [&_mark]:px-1 [&_mark]:rounded-sm',
  '[&_code]:px-1.5 [&_code]:py-0.5 [&_code]:bg-slate-100 [&_code]:text-indigo-900 [&_code]:rounded [&_code]:font-mono [&_code]:text-[0.88em]',
  '[&_pre_code]:bg-transparent [&_pre_code]:text-slate-100 [&_pre_code]:p-0',
  '[&_hr]:my-2 [&_hr]:border-gray-200',
].join(' ');

const SimpleNoteEditor = ({
  initialContent = '',
  initialImages = [],
  initialFiles = [],
  initialLinks = [],
  initialCodeSnippets = [],
  onSave,
  onCancel,
}) => {
  const [content, setContent] = useState(() => convertNoteToEditorHtml(initialContent));
  const [plainDraft, setPlainDraft] = useState(() => extractPlainTextFromNote(initialContent));
  const [editorMode, setEditorMode] = useState('visual');
  const [isExpanded, setIsExpanded] = useState(false);
  const [files, setFiles] = useState(initialFiles);
  const [images, setImages] = useState(initialImages);
  const [links, setLinks] = useState(initialLinks);
  const [codeSnippets, setCodeSnippets] = useState(initialCodeSnippets);
  const [activeTab, setActiveTab] = useState('editor');
  const [saving, setSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  const editorRef = useRef(null);
  const hydratedHtmlRef = useRef('');

  const logOperation = (operation, data) => {
    if (import.meta.env.DEV) {
      console.log(`[SimpleNoteEditor] ${operation}:`, {
        timestamp: new Date().toISOString(),
        ...data,
      });
    }
  };

  useEffect(() => {
    const normalizedHtml = convertNoteToEditorHtml(initialContent);
    setContent(normalizedHtml);
    setPlainDraft(extractPlainTextFromNote(initialContent));
    hydratedHtmlRef.current = normalizedHtml;
    if (editorRef.current && editorRef.current.innerHTML !== normalizedHtml) {
      editorRef.current.innerHTML = normalizedHtml;
    }
    if (initialImages.length > 0) setImages(initialImages);
    if (initialFiles.length > 0) setFiles(initialFiles);
    if (initialLinks.length > 0) setLinks(initialLinks);
    if (initialCodeSnippets.length > 0) setCodeSnippets(initialCodeSnippets);
  }, [initialContent, initialImages, initialFiles, initialLinks, initialCodeSnippets]);

  useEffect(() => {
    if (activeTab === 'editor' && editorMode === 'visual' && editorRef.current) {
      try {
        document.execCommand('defaultParagraphSeparator', false, 'p');
      } catch {
        // Ignore unsupported browser command
      }
      if (editorRef.current.innerHTML !== hydratedHtmlRef.current) {
        editorRef.current.innerHTML = content || '';
        hydratedHtmlRef.current = content || '';
      }
    }
  }, [activeTab, editorMode, content]);

  const plainText = editorMode === 'visual' ? extractPlainTextFromNote(content) : plainDraft.trim();
  const wordCount = plainText ? plainText.split(/\s+/).filter(Boolean).length : 0;
  const charCount = plainText.length;

  useEffect(() => {
    const baselineHtml = convertNoteToEditorHtml(initialContent);
    const currentNormalized =
      editorMode === 'visual'
        ? sanitizeNoteHtml(content)
        : convertNoteToEditorHtml(plainDraft);
    const hasContentChanges = currentNormalized !== baselineHtml;
    const hasImagesChanges = JSON.stringify(images) !== JSON.stringify(initialImages);
    const hasFilesChanges = JSON.stringify(files) !== JSON.stringify(initialFiles);
    const hasLinksChanges = JSON.stringify(links) !== JSON.stringify(initialLinks);
    const hasCodeSnippetsChanges = JSON.stringify(codeSnippets) !== JSON.stringify(initialCodeSnippets);

    setHasChanges(
      hasContentChanges ||
        hasImagesChanges ||
        hasFilesChanges ||
        hasLinksChanges ||
        hasCodeSnippetsChanges
    );
  }, [
    content,
    plainDraft,
    editorMode,
    images,
    files,
    links,
    codeSnippets,
    initialContent,
    initialImages,
    initialFiles,
    initialLinks,
    initialCodeSnippets,
  ]);

  const syncFromVisualDom = useCallback(() => {
    if (!editorRef.current) return;
    const rawDomHtml = editorRef.current.innerHTML;
    hydratedHtmlRef.current = rawDomHtml;
    setContent(rawDomHtml);
  }, []);

  const replaceVisualHtml = useCallback((nextHtml) => {
    const clean = sanitizeNoteHtml(nextHtml);
    hydratedHtmlRef.current = clean;
    setContent(clean);
    if (editorRef.current) {
      editorRef.current.innerHTML = clean;
    }
  }, []);

  const focusEditor = () => {
    if (editorRef.current) {
      editorRef.current.focus();
    }
  };

  const applyBlockTag = (tag) => {
    focusEditor();
    try {
      document.execCommand('formatBlock', false, tag);
    } catch {
      document.execCommand('formatBlock', false, `<${tag.toLowerCase()}>`);
    }
    syncFromVisualDom();
  };

  const applyInlineCommand = (cmd) => {
    focusEditor();
    document.execCommand(cmd, false, null);
    syncFromVisualDom();
  };

  const toggleInlineWrapper = (tagName) => {
    focusEditor();
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0 || !editorRef.current) return;
    const range = sel.getRangeAt(0);
    if (!editorRef.current.contains(range.commonAncestorContainer)) return;

    let parentEl =
      range.commonAncestorContainer.nodeType === 1
        ? range.commonAncestorContainer
        : range.commonAncestorContainer.parentElement;

    while (parentEl && parentEl !== editorRef.current) {
      if (parentEl.tagName && parentEl.tagName.toLowerCase() === tagName) {
        const textNode = document.createTextNode(parentEl.textContent || '');
        parentEl.replaceWith(textNode);
        const nextRange = document.createRange();
        nextRange.selectNodeContents(textNode);
        sel.removeAllRanges();
        sel.addRange(nextRange);
        syncFromVisualDom();
        return;
      }
      parentEl = parentEl.parentElement;
    }

    if (range.collapsed) return;
    const selectedText = range.toString();
    if (!selectedText) return;

    const wrapper = document.createElement(tagName);
    wrapper.textContent = selectedText;
    range.deleteContents();
    range.insertNode(wrapper);
    const nextRange = document.createRange();
    nextRange.selectNodeContents(wrapper);
    sel.removeAllRanges();
    sel.addRange(nextRange);
    syncFromVisualDom();
  };

  const handleClearFormatting = () => {
    focusEditor();
    document.execCommand('removeFormat', false, null);
    applyBlockTag('P');
  };

  const handleAutoStructure = () => {
    if (editorMode === 'plain') {
      const structured = convertNoteToEditorHtml(plainDraft, { smartHeadings: true });
      setEditorMode('visual');
      setContent(structured);
      hydratedHtmlRef.current = structured;
      toast.success('Structured into clear headings & paragraphs!');
      return;
    }

    const currentText = extractPlainTextFromNote(editorRef.current?.innerHTML || content);
    if (!currentText) {
      toast.error('Write or paste some notes first');
      return;
    }
    const structured = convertNoteToEditorHtml(currentText, { smartHeadings: true });
    replaceVisualHtml(structured);
    toast.success('Structured into clear headings & paragraphs!');
  };

  const handleToggleMode = () => {
    if (editorMode === 'visual') {
      const extracted = extractPlainTextFromNote(editorRef.current?.innerHTML || content);
      setPlainDraft(extracted);
      setEditorMode('plain');
    } else {
      const converted = convertNoteToEditorHtml(plainDraft, { smartHeadings: false });
      setContent(converted);
      hydratedHtmlRef.current = converted;
      setEditorMode('visual');
    }
  };

  const handleVisualPaste = (e) => {
    e.preventDefault();
    const htmlData = e.clipboardData?.getData('text/html') || '';
    const textData = e.clipboardData?.getData('text/plain') || '';

    let cleanInsert = '';
    if (htmlData && /<(?:h[1-6]|p|ul|ol|li|blockquote|pre|strong|b|em|i|u|mark|code)\b/i.test(htmlData)) {
      cleanInsert = sanitizeNoteHtml(htmlData);
    } else if (textData) {
      cleanInsert = convertNoteToEditorHtml(textData, { smartHeadings: true });
    }

    if (cleanInsert) {
      document.execCommand('insertHTML', false, cleanInsert);
      syncFromVisualDom();
    }
  };

  const handleVisualKeyDown = (e) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      document.execCommand('insertText', false, '  ');
      syncFromVisualDom();
    }
  };

  const hasAnyContent = () => {
    return (
      plainText.length > 0 ||
      (images && images.length > 0) ||
      (files && files.length > 0) ||
      (links && links.length > 0) ||
      (codeSnippets && codeSnippets.length > 0)
    );
  };

  const validateData = () => {
    if (!hasAnyContent()) {
      toast.error('Please add some content, images, files, links, or code snippets');
      return false;
    }

    if (images && images.length > 0) {
      const invalidImages = images.filter((img) => !img.url || !img.url.trim());
      if (invalidImages.length > 0) {
        toast.error('Some images have invalid URLs');
        logOperation('Validation Failed', { reason: 'Invalid image URLs', count: invalidImages.length });
        return false;
      }
    }

    if (files && files.length > 0) {
      const invalidFiles = files.filter((file) => !file.url || !file.name);
      if (invalidFiles.length > 0) {
        toast.error('Some files are invalid');
        logOperation('Validation Failed', { reason: 'Invalid files', count: invalidFiles.length });
        return false;
      }
    }

    if (links && links.length > 0) {
      const invalidLinks = links.filter((link) => !link.url || !link.url.trim());
      if (invalidLinks.length > 0) {
        toast.error('Some links have invalid URLs');
        logOperation('Validation Failed', { reason: 'Invalid links', count: invalidLinks.length });
        return false;
      }
    }

    if (codeSnippets && codeSnippets.length > 0) {
      const invalidSnippets = codeSnippets.filter((snippet) => !snippet.title || !snippet.code);
      if (invalidSnippets.length > 0) {
        toast.error('Some code snippets are incomplete');
        logOperation('Validation Failed', { reason: 'Invalid code snippets', count: invalidSnippets.length });
        return false;
      }
    }

    return true;
  };

  const handleSave = async () => {
    if (saving) return;
    if (!validateData()) return;

    setSaving(true);

    try {
      const rawHtmlToSave =
        editorMode === 'visual'
          ? sanitizeNoteHtml(editorRef.current?.innerHTML || content)
          : convertNoteToEditorHtml(plainDraft, { smartHeadings: false });

      const finalPlain = extractPlainTextFromNote(rawHtmlToSave);
      const savedContentString = finalPlain ? rawHtmlToSave : '';

      const noteData = {
        content: savedContentString,
        images: images || [],
        files: files || [],
        links: links || [],
        codeSnippets: codeSnippets || [],
        metadata: {
          wordCount: finalPlain ? finalPlain.split(/\s+/).filter(Boolean).length : 0,
          characterCount: finalPlain.length,
          imagesCount: images.length,
          filesCount: files.length,
          linksCount: links.length,
          codeSnippetsCount: codeSnippets.length,
          lastModified: new Date().toISOString(),
        },
      };

      const sizeInBytes = new Blob([JSON.stringify(noteData)]).size;
      const sizeKB = Math.round(sizeInBytes / 1024);

      if (sizeInBytes > 900000) {
        throw new Error(
          `Content too large (${sizeKB}KB). Maximum is 900KB. Please reduce images, files, or code snippets.`
        );
      }

      await onSave(noteData);

      logOperation('Save Success', {
        imagesCount: images.length,
        filesCount: files.length,
        linksCount: links.length,
        codeSnippetsCount: codeSnippets.length,
        sizeKB,
      });
    } catch (error) {
      console.error('[SimpleNoteEditor] Save error:', error);
      logOperation('Save Error', { error: error.message });
      toast.error(error.message || 'Failed to save content');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    if (hasChanges) {
      if (window.confirm('You have unsaved changes. Are you sure you want to cancel?')) {
        onCancel();
      }
    } else {
      onCancel();
    }
  };

  const tabs = [
    {
      id: 'editor',
      label: 'Editor',
      Icon: FiFileText,
      count: plainText.length > 0 ? 1 : 0,
      showCount: false,
    },
    {
      id: 'images',
      label: 'Images',
      Icon: FiImage,
      count: images.length,
      showCount: true,
    },
    {
      id: 'files',
      label: 'Files',
      Icon: FiFile,
      count: files.length,
      showCount: true,
    },
    {
      id: 'links',
      label: 'Links',
      Icon: FiLink,
      count: links.length,
      showCount: true,
    },
    {
      id: 'code',
      label: 'Code',
      Icon: FiCode,
      count: codeSnippets.length,
      showCount: true,
    },
  ];

  const totalItems =
    images.length + files.length + links.length + codeSnippets.length + (plainText ? 1 : 0);

  const preventFocusLoss = (e) => e.preventDefault();

  return (
    <div
      className={
        isExpanded
          ? 'fixed inset-2 sm:inset-4 z-[60] bg-white rounded-xl shadow-2xl flex flex-col overflow-hidden border border-slate-200'
          : 'bg-white rounded-xl shadow-xs overflow-hidden border border-slate-200'
      }
    >
      <div className="px-3.5 py-2.5 bg-slate-50/80 border-b border-slate-200/80 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h3 className="font-semibold text-slate-900 text-xs sm:text-sm">Content Editor</h3>
          {hasChanges && (
            <motion.span
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="px-2 py-0.5 bg-amber-50 text-amber-700 border border-amber-200/80 rounded-md text-[11px] font-medium flex items-center gap-1"
            >
              <FiAlertCircle size={11} />
              <span className="hidden xs:inline">Unsaved</span>
            </motion.span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <div className="text-xs text-slate-500">
            {totalItems > 0 ? (
              <span className="px-2 py-0.5 bg-slate-900 text-white rounded-md text-[11px] font-medium tabular-nums">
                {totalItems} item{totalItems !== 1 ? 's' : ''}
              </span>
            ) : (
              <span className="text-slate-400">Empty</span>
            )}
          </div>
          <button
            type="button"
            onClick={() => setIsExpanded((prev) => !prev)}
            className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-200/60 rounded-md transition-colors cursor-pointer"
            title={isExpanded ? 'Exit Fullscreen' : 'Expand Editor'}
          >
            {isExpanded ? <FiMinimize2 size={14} /> : <FiMaximize2 size={14} />}
          </button>
        </div>
      </div>

      <div className="flex border-b border-slate-200/80 bg-slate-50/60 overflow-x-auto scrollbar-hide">
        {tabs.map((tab) => {
          const TabIcon = tab.Icon;
          return (
            <button
              type="button"
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              disabled={saving}
              className={`flex-shrink-0 px-3 sm:px-3.5 py-2 font-medium transition-colors disabled:opacity-50 text-xs sm:text-[13px] cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-white text-slate-900 border-b-2 border-slate-900'
                  : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100/70'
              }`}
            >
              <span className="flex items-center justify-center gap-1.5 whitespace-nowrap">
                <TabIcon size={13} className={activeTab === tab.id ? 'text-slate-900' : 'text-slate-400'} />
                <span>{tab.label}</span>
                {tab.showCount && tab.count > 0 && (
                  <span className="px-1.5 py-0.5 bg-slate-900 text-white rounded text-[10px] font-semibold tabular-nums">
                    {tab.count}
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </div>

      <div
        className={`p-3 sm:p-4 overflow-y-auto ${
          isExpanded ? 'flex-1' : 'min-h-[360px] max-h-[560px]'
        }`}
      >
        {activeTab === 'editor' && (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-1.5 p-2 bg-slate-50 rounded-xl border border-gray-200 flex-wrap">
              {editorMode === 'visual' ? (
                <div className="flex items-center gap-1 flex-wrap">
                  <button
                    type="button"
                    onMouseDown={preventFocusLoss}
                    onClick={() => applyBlockTag('H1')}
                    disabled={saving}
                    className="px-2 py-1 bg-white hover:bg-indigo-50 hover:text-indigo-700 border border-gray-200 rounded-lg text-xs font-extrabold text-slate-900 transition-colors"
                    title="Main Heading (H1)"
                  >
                    H1
                  </button>
                  <button
                    type="button"
                    onMouseDown={preventFocusLoss}
                    onClick={() => applyBlockTag('H2')}
                    disabled={saving}
                    className="px-2 py-1 bg-white hover:bg-indigo-50 hover:text-indigo-700 border border-gray-200 rounded-lg text-xs font-bold text-slate-800 transition-colors"
                    title="Sub-Heading (H2)"
                  >
                    H2
                  </button>
                  <button
                    type="button"
                    onMouseDown={preventFocusLoss}
                    onClick={() => applyBlockTag('H3')}
                    disabled={saving}
                    className="px-2 py-1 bg-white hover:bg-indigo-50 hover:text-indigo-700 border border-gray-200 rounded-lg text-xs font-semibold text-slate-700 transition-colors"
                    title="Topic Heading (H3)"
                  >
                    H3
                  </button>
                  <button
                    type="button"
                    onMouseDown={preventFocusLoss}
                    onClick={() => applyBlockTag('P')}
                    disabled={saving}
                    className="px-2 py-1 bg-white hover:bg-indigo-50 hover:text-indigo-700 border border-gray-200 rounded-lg text-xs font-medium text-slate-700 transition-colors"
                    title="Normal Paragraph"
                  >
                    Paragraph
                  </button>

                  <span className="h-4 w-px bg-gray-300 mx-0.5 hidden sm:inline-block" />

                  <button
                    type="button"
                    onMouseDown={preventFocusLoss}
                    onClick={() => applyInlineCommand('bold')}
                    disabled={saving}
                    className="p-1.5 bg-white hover:bg-gray-100 border border-gray-200 rounded-lg text-slate-800 transition-colors"
                    title="Bold"
                  >
                    <FiBold size={14} />
                  </button>
                  <button
                    type="button"
                    onMouseDown={preventFocusLoss}
                    onClick={() => applyInlineCommand('italic')}
                    disabled={saving}
                    className="p-1.5 bg-white hover:bg-gray-100 border border-gray-200 rounded-lg text-slate-800 transition-colors"
                    title="Italic"
                  >
                    <FiItalic size={14} />
                  </button>
                  <button
                    type="button"
                    onMouseDown={preventFocusLoss}
                    onClick={() => applyInlineCommand('underline')}
                    disabled={saving}
                    className="p-1.5 bg-white hover:bg-gray-100 border border-gray-200 rounded-lg text-slate-800 transition-colors"
                    title="Underline"
                  >
                    <FiUnderline size={14} />
                  </button>
                  <button
                    type="button"
                    onMouseDown={preventFocusLoss}
                    onClick={() => toggleInlineWrapper('mark')}
                    disabled={saving}
                    className="px-2 py-1 bg-yellow-100 hover:bg-yellow-200 border border-yellow-300 rounded-lg text-xs font-semibold text-amber-950 transition-colors"
                    title="Highlight selected text"
                  >
                    Highlight
                  </button>
                  <button
                    type="button"
                    onMouseDown={preventFocusLoss}
                    onClick={() => toggleInlineWrapper('code')}
                    disabled={saving}
                    className="p-1.5 bg-white hover:bg-gray-100 border border-gray-200 rounded-lg text-slate-800 transition-colors"
                    title="Inline Code"
                  >
                    <FiCode size={14} />
                  </button>

                  <span className="h-4 w-px bg-gray-300 mx-0.5 hidden sm:inline-block" />

                  <button
                    type="button"
                    onMouseDown={preventFocusLoss}
                    onClick={() => applyInlineCommand('insertUnorderedList')}
                    disabled={saving}
                    className="px-2 py-1 bg-white hover:bg-gray-100 border border-gray-200 rounded-lg text-xs font-medium text-slate-800 flex items-center gap-1 transition-colors"
                    title="Bullet List"
                  >
                    <FiList size={13} />
                    <span className="hidden xs:inline">Bullets</span>
                  </button>
                  <button
                    type="button"
                    onMouseDown={preventFocusLoss}
                    onClick={() => applyInlineCommand('insertOrderedList')}
                    disabled={saving}
                    className="px-2 py-1 bg-white hover:bg-gray-100 border border-gray-200 rounded-lg text-xs font-medium text-slate-800 transition-colors"
                    title="Numbered List"
                  >
                    1. List
                  </button>
                  <button
                    type="button"
                    onMouseDown={preventFocusLoss}
                    onClick={() => applyBlockTag('BLOCKQUOTE')}
                    disabled={saving}
                    className="px-2 py-1 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-lg text-xs font-semibold text-amber-900 transition-colors"
                    title="Important Note Callout"
                  >
                    Note Box
                  </button>
                  <button
                    type="button"
                    onMouseDown={preventFocusLoss}
                    onClick={() => applyBlockTag('PRE')}
                    disabled={saving}
                    className="px-2 py-1 bg-slate-800 hover:bg-slate-900 text-white rounded-lg text-xs font-mono transition-colors"
                    title="Code Block"
                  >
                    {'{ }'}
                  </button>
                  <button
                    type="button"
                    onMouseDown={preventFocusLoss}
                    onClick={handleClearFormatting}
                    disabled={saving}
                    className="p-1.5 bg-white hover:bg-gray-100 border border-gray-200 rounded-lg text-gray-600 hover:text-gray-900 transition-colors"
                    title="Reset selection to normal paragraph"
                  >
                    <FiRotateCcw size={13} />
                  </button>
                </div>
              ) : (
                <span className="text-xs font-semibold text-slate-600 px-1">
                  Plain Text Mode (use # for headings, - for bullets, or click Auto-Format)
                </span>
              )}

              <div className="flex items-center gap-1.5 ml-auto">
                <button
                  type="button"
                  onMouseDown={preventFocusLoss}
                  onClick={handleAutoStructure}
                  disabled={saving}
                  className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors"
                  title="Automatically detect headings, lists, and paragraphs"
                >
                  <FiZap size={12} />
                  <span>Auto-Format</span>
                </button>
                <button
                  type="button"
                  onClick={handleToggleMode}
                  disabled={saving}
                  className="px-2.5 py-1 bg-white hover:bg-gray-100 border border-gray-300 rounded-lg text-xs font-semibold text-slate-700 transition-colors"
                >
                  {editorMode === 'visual' ? 'Plain Text' : 'Visual View'}
                </button>
              </div>
            </div>

            {editorMode === 'visual' ? (
              <div
                ref={editorRef}
                contentEditable={!saving}
                suppressContentEditableWarning
                onInput={syncFromVisualDom}
                onBlur={syncFromVisualDom}
                onPaste={handleVisualPaste}
                onKeyDown={handleVisualKeyDown}
                data-placeholder="Write or paste your study notes here... Select any line and click H1, H2, H3, Paragraph, Bullets, or Auto-Format — how it looks here is exactly how it appears in View & PDF."
                className={`${EDITOR_SURFACE_CLASSES} ${
                  isExpanded ? 'min-h-[calc(100vh-270px)]' : 'max-h-[380px]'
                }`}
              />
            ) : (
              <textarea
                id="note-textarea"
                value={plainDraft}
                onChange={(e) => setPlainDraft(e.target.value)}
                disabled={saving}
                className={`w-full p-3.5 sm:p-4 border-2 border-gray-300 rounded-xl focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 transition-all outline-none text-sm sm:text-[15px] text-slate-700 leading-[1.58] resize-y ${
                  isExpanded ? 'min-h-[calc(100vh-270px)]' : 'min-h-[280px] max-h-[380px]'
                }`}
                placeholder="Write or paste plain text here... Click 'Visual View' or 'Auto-Format' anytime to preview structured headings & paragraphs."
              />
            )}

            <div className="flex items-center justify-between gap-2 pt-1.5 text-xs text-gray-600">
              <div className="flex gap-2 flex-wrap">
                <span className="px-2 py-0.5 bg-gray-100 rounded-md font-semibold text-gray-700">
                  {wordCount} words
                </span>
                <span className="px-2 py-0.5 bg-gray-100 rounded-md font-semibold text-gray-700">
                  {charCount} chars
                </span>
              </div>
              <span className="text-[11px] text-gray-500">
                Live WYSIWYG — matches View & PDF
              </span>
            </div>
          </div>
        )}

        {activeTab === 'images' && (
          <div>
            <div className="mb-3">
              <h4 className="font-semibold text-slate-900 flex items-center gap-2 text-xs sm:text-sm">
                <FiImage size={14} className="text-slate-500" />
                <span>Image Gallery</span>
                {images.length > 0 && (
                  <span className="text-xs text-slate-500 font-normal tabular-nums">
                    ({images.length})
                  </span>
                )}
              </h4>
              <p className="text-xs text-slate-500 mt-0.5">
                Upload images to include in your concept notes
              </p>
            </div>
            <ImageGallery images={images} onImagesChange={setImages} />
          </div>
        )}

        {activeTab === 'files' && (
          <div>
            <div className="mb-3">
              <h4 className="font-semibold text-slate-900 flex items-center gap-2 text-xs sm:text-sm">
                <FiFile size={14} className="text-slate-500" />
                <span>File Attachments</span>
                {files.length > 0 && (
                  <span className="text-xs text-slate-500 font-normal tabular-nums">
                    ({files.length})
                  </span>
                )}
              </h4>
              <p className="text-xs text-slate-500 mt-0.5">
                Attach PDFs, documents, and reference files
              </p>
            </div>
            <FileUploader files={files} onFilesChange={setFiles} />
          </div>
        )}

        {activeTab === 'links' && (
          <div>
            <div className="mb-3">
              <h4 className="font-semibold text-slate-900 flex items-center gap-2 text-xs sm:text-sm">
                <FiLink size={14} className="text-slate-500" />
                <span>Links &amp; References</span>
                {links.length > 0 && (
                  <span className="text-xs text-slate-500 font-normal tabular-nums">
                    ({links.length})
                  </span>
                )}
              </h4>
              <p className="text-xs text-slate-500 mt-0.5">
                Add useful links and online resources
              </p>
            </div>
            <LinkManager links={links} onLinksChange={setLinks} />
          </div>
        )}

        {activeTab === 'code' && (
          <div>
            <div className="mb-3">
              <h4 className="font-semibold text-slate-900 flex items-center gap-2 text-xs sm:text-sm">
                <FiCode size={14} className="text-slate-500" />
                <span>Code Snippets</span>
                {codeSnippets.length > 0 && (
                  <span className="text-xs text-slate-500 font-normal tabular-nums">
                    ({codeSnippets.length})
                  </span>
                )}
              </h4>
              <p className="text-xs text-slate-500 mt-0.5">
                Save code examples with syntax highlighting
              </p>
            </div>
            <CodeSnippetManager
              snippets={codeSnippets}
              onSnippetsChange={setCodeSnippets}
            />
          </div>
        )}
      </div>

      <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 p-3 sm:p-3.5 bg-slate-50/80 border-t border-slate-200/80">
        <button
          type="button"
          onClick={handleCancel}
          disabled={saving}
          className="h-9 px-4 bg-white border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors font-medium disabled:opacity-50 text-xs sm:text-sm cursor-pointer"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={handleSave}
          disabled={saving || !hasAnyContent()}
          className="flex-1 sm:flex-initial h-9 flex items-center justify-center gap-1.5 px-4 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors font-medium shadow-2xs disabled:opacity-50 disabled:cursor-not-allowed text-xs sm:text-sm cursor-pointer"
        >
          {saving ? (
            <>
              <div className="animate-spin rounded-full h-3.5 w-3.5 border-2 border-white/30 border-t-white" />
              <span>Saving...</span>
            </>
          ) : (
            <>
              <FiSave size={14} />
              <span>Save Content</span>
            </>
          )}
        </button>
      </div>

      {!hasAnyContent() && (
        <div className="px-3.5 pb-3.5 bg-slate-50/80">
          <div className="p-2.5 bg-white border border-slate-200/80 rounded-lg text-xs text-slate-600 flex items-center gap-2">
            <FiInfo size={13} className="text-slate-400 flex-shrink-0" />
            <span>Write or paste notes in Editor, or attach Images, Files, Links, or Code Snippets above to save.</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default SimpleNoteEditor;
