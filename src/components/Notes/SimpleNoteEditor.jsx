
import { useState, useEffect } from 'react';
import FileUploader from './FileUploader';
import ImageGallery from './ImageGallery';
import LinkManager from './LinkManager';
import CodeSnippetManager from './CodeSinppetManager';
import { FiSave, FiBold, FiItalic, FiList, FiCode, FiType, FiAlertCircle } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';

const SimpleNoteEditor = ({ 
  initialContent = '', 
  initialImages = [],
  initialFiles = [],
  initialLinks = [],
  initialCodeSnippets = [],
  onSave, 
  onCancel 
}) => {
  const [content, setContent] = useState(initialContent);
  const [files, setFiles] = useState(initialFiles);
  const [images, setImages] = useState(initialImages);
  const [links, setLinks] = useState(initialLinks);
  const [codeSnippets, setCodeSnippets] = useState(initialCodeSnippets);
  const [activeTab, setActiveTab] = useState('editor');
  const [saving, setSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  const logOperation = (operation, data) => {
    if (process.env.NODE_ENV === 'development') {
      console.log(`[SimpleNoteEditor] ${operation}:`, {
        timestamp: new Date().toISOString(),
        ...data
      });
    }
  };

  useEffect(() => {
    logOperation('Initialized', {
      hasContent: !!initialContent,
      imagesCount: initialImages.length,
      filesCount: initialFiles.length,
      linksCount: initialLinks.length,
      codeSnippetsCount: initialCodeSnippets.length
    });

    if (initialContent) setContent(initialContent);
    if (initialImages.length > 0) setImages(initialImages);
    if (initialFiles.length > 0) setFiles(initialFiles);
    if (initialLinks.length > 0) setLinks(initialLinks);
    if (initialCodeSnippets.length > 0) setCodeSnippets(initialCodeSnippets);
  }, [initialContent, initialImages, initialFiles, initialLinks, initialCodeSnippets]);

  useEffect(() => {
    const hasContentChanges = content !== initialContent;
    const hasImagesChanges = JSON.stringify(images) !== JSON.stringify(initialImages);
    const hasFilesChanges = JSON.stringify(files) !== JSON.stringify(initialFiles);
    const hasLinksChanges = JSON.stringify(links) !== JSON.stringify(initialLinks);
    const hasCodeSnippetsChanges = JSON.stringify(codeSnippets) !== JSON.stringify(initialCodeSnippets);

    const changed = hasContentChanges || hasImagesChanges || hasFilesChanges || hasLinksChanges || hasCodeSnippetsChanges;
    setHasChanges(changed);
  }, [content, images, files, links, codeSnippets, initialContent, initialImages, initialFiles, initialLinks, initialCodeSnippets]);

  const hasAnyContent = () => {
    return (
      (content && content.trim().length > 0) ||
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
      const invalidImages = images.filter(img => !img.url || !img.url.trim());
      if (invalidImages.length > 0) {
        toast.error('Some images have invalid URLs');
        logOperation('Validation Failed', { reason: 'Invalid image URLs', count: invalidImages.length });
        return false;
      }
    }

    if (files && files.length > 0) {
      const invalidFiles = files.filter(file => !file.url || !file.name);
      if (invalidFiles.length > 0) {
        toast.error('Some files are invalid');
        logOperation('Validation Failed', { reason: 'Invalid files', count: invalidFiles.length });
        return false;
      }
    }

    if (links && links.length > 0) {
      const invalidLinks = links.filter(link => !link.url || !link.url.trim());
      if (invalidLinks.length > 0) {
        toast.error('Some links have invalid URLs');
        logOperation('Validation Failed', { reason: 'Invalid links', count: invalidLinks.length });
        return false;
      }
    }

    if (codeSnippets && codeSnippets.length > 0) {
      const invalidSnippets = codeSnippets.filter(snippet => !snippet.title || !snippet.code);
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

    if (!validateData()) {
      return;
    }

    setSaving(true);

    try {
      const noteData = {
        content: content.trim() || '',
        images: images || [],
        files: files || [],
        links: links || [],
        codeSnippets: codeSnippets || [],
        metadata: {
          wordCount: content.split(/\s+/).filter(Boolean).length,
          characterCount: content.length,
          imagesCount: images.length,
          filesCount: files.length,
          linksCount: links.length,
          codeSnippetsCount: codeSnippets.length,
          lastModified: new Date().toISOString(),
        },
      };

      const sizeInBytes = new Blob([JSON.stringify(noteData)]).size;
      const sizeKB = Math.round(sizeInBytes / 1024);

      if (process.env.NODE_ENV === 'development') {
        console.log('💾 SAVING NOTE DATA:', {
          hasText: !!noteData.content,
          textLength: noteData.content.length,
          images: noteData.images.length,
          files: noteData.files.length,
          links: noteData.links.length,
          codeSnippets: noteData.codeSnippets.length,
          sizeKB: sizeKB,
        });
      }

      if (sizeInBytes > 900000) {
        throw new Error(`Content too large (${sizeKB}KB). Maximum is 900KB. Please reduce images, files, or code snippets.`);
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
        logOperation('Cancelled', { hadChanges: true });
        onCancel();
      }
    } else {
      logOperation('Cancelled', { hadChanges: false });
      onCancel();
    }
  };

  const insertText = (before, after = '') => {
    const textarea = document.getElementById('note-textarea');
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = content.substring(start, end);
    const newText = content.substring(0, start) + before + selectedText + after + content.substring(end);
    setContent(newText);
    
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(
        start + before.length, 
        start + before.length + selectedText.length
      );
    }, 0);
  };

  const formatText = (type) => {
    switch (type) {
      case 'bold':
        insertText('**', '**');
        break;
      case 'italic':
        insertText('*', '*');
        break;
      case 'heading':
        insertText('# ');
        break;
      case 'list':
        insertText('• ');
        break;
      case 'code':
        insertText('`', '`');
        break;
      default:
        break;
    }
  };

  const tabs = [
    { 
      id: 'editor', 
      label: '📝 Editor', 
      count: content.trim().length > 0 ? 1 : 0,
      showCount: false 
    },
    { 
      id: 'images', 
      label: '🖼️ Images', 
      count: images.length,
      showCount: true 
    },
    { 
      id: 'files', 
      label: '📁 Files', 
      count: files.length,
      showCount: true 
    },
    { 
      id: 'links', 
      label: '🔗 Links', 
      count: links.length,
      showCount: true 
    },
    { 
      id: 'code', 
      label: '💻 Code', 
      count: codeSnippets.length,
      showCount: true 
    },
  ];

  const totalItems = images.length + files.length + links.length + codeSnippets.length + (content.trim() ? 1 : 0);

  return (
    <div className="bg-white rounded-2xl shadow-xl overflow-hidden border-2 border-gray-200">
      {/* Header Info */}
      <div className="px-4 sm:px-6 py-3 bg-gradient-to-r from-gray-50 to-gray-100 border-b-2 border-gray-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h3 className="font-bold text-gray-900 text-sm sm:text-base">Content Editor</h3>
          {hasChanges && (
            <motion.span
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="px-2 py-1 bg-gray-900 text-white rounded-full text-xs font-medium flex items-center gap-1"
            >
              <FiAlertCircle size={12} />
              <span className="hidden xs:inline">Unsaved</span>
            </motion.span>
          )}
        </div>
        <div className="text-xs sm:text-sm text-gray-600">
          {totalItems > 0 ? (
            <span className="px-3 py-1 bg-gray-900 text-white rounded-full font-semibold">
              {totalItems} item{totalItems !== 1 ? 's' : ''}
            </span>
          ) : (
            <span className="text-gray-500">No content</span>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b-2 border-gray-200 bg-gray-50 overflow-x-auto scrollbar-hide">
        {tabs.map((tab) => (
          <button 
            type="button" 
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            disabled={saving}
            className={`flex-shrink-0 px-3 sm:px-4 py-3 font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base ${
              activeTab === tab.id
                ? 'bg-white text-gray-900 border-b-2 border-gray-900'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
            }`}
          >
            <span className="flex items-center justify-center gap-2 whitespace-nowrap">
              {tab.label}
              {tab.showCount && tab.count > 0 && (
                <span className="px-2 py-0.5 bg-gray-900 text-white rounded-full text-xs font-bold">
                  {tab.count}
                </span>
              )}
            </span>
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="p-4 sm:p-6 min-h-[400px] max-h-[600px] overflow-y-auto">
        {activeTab === 'editor' && (
          <div className="space-y-4">
            {/* Toolbar */}
            <div className="flex gap-1.5 sm:gap-2 p-3 bg-gray-100 rounded-xl border-2 border-gray-200 flex-wrap">
              <button
                type="button" 
                onClick={() => formatText('heading')}
                disabled={saving}
                className="flex items-center gap-1.5 px-2.5 sm:px-3 py-2 hover:bg-gray-200 rounded-lg transition-all text-xs sm:text-sm font-semibold disabled:opacity-50 active:scale-95"
                title="Heading"
              >
                <FiType size={16} /> <span className="hidden xs:inline">H1</span>
              </button>
              <button
                type="button" 
                onClick={() => formatText('bold')}
                disabled={saving}
                className="flex items-center gap-1.5 px-2.5 sm:px-3 py-2 hover:bg-gray-200 rounded-lg transition-all text-xs sm:text-sm font-semibold disabled:opacity-50 active:scale-95"
                title="Bold"
              >
                <FiBold size={16} /> <span className="hidden xs:inline">Bold</span>
              </button>
              <button
                type="button" 
                onClick={() => formatText('italic')}
                disabled={saving}
                className="flex items-center gap-1.5 px-2.5 sm:px-3 py-2 hover:bg-gray-200 rounded-lg transition-all text-xs sm:text-sm font-semibold disabled:opacity-50 active:scale-95"
                title="Italic"
              >
                <FiItalic size={16} /> <span className="hidden xs:inline">Italic</span>
              </button>
              <button
                type="button" 
                onClick={() => formatText('list')}
                disabled={saving}
                className="flex items-center gap-1.5 px-2.5 sm:px-3 py-2 hover:bg-gray-200 rounded-lg transition-all text-xs sm:text-sm font-semibold disabled:opacity-50 active:scale-95"
                title="List"
              >
                <FiList size={16} /> <span className="hidden xs:inline">List</span>
              </button>
              <button
                type="button" 
                onClick={() => formatText('code')}
                disabled={saving}
                className="flex items-center gap-1.5 px-2.5 sm:px-3 py-2 hover:bg-gray-200 rounded-lg transition-all text-xs sm:text-sm font-semibold disabled:opacity-50 active:scale-95"
                title="Code"
              >
                <FiCode size={16} /> <span className="hidden xs:inline">Code</span>
              </button>
            </div>

            {/* Editor */}
            <textarea
              id="note-textarea"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              disabled={saving}
              className="w-full h-96 p-4 border-2 border-gray-300 rounded-xl focus:border-gray-900 focus:ring-4 focus:ring-gray-100 transition-all outline-none resize-none disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base"
              placeholder="Start writing your notes here...

💡 Tips:
• Use **bold** for bold text
• Use *italic* for italic text  
• Use # for headings
• Use • for bullet points
• Use `code` for inline code

📌 Note: You can also add images, files, links, and code snippets using the tabs above!"
            />

            {/* Stats */}
            <div className="flex flex-col xs:flex-row xs:items-center justify-between gap-3 pt-4 border-t-2 border-gray-200">
              <div className="flex gap-2 sm:gap-4 flex-wrap">
                <span className="px-2.5 py-1 bg-gray-100 rounded-lg text-xs sm:text-sm font-semibold text-gray-700">
                  📝 {content.split(/\s+/).filter(Boolean).length} words
                </span>
                <span className="px-2.5 py-1 bg-gray-100 rounded-lg text-xs sm:text-sm font-semibold text-gray-700">
                  🔤 {content.length} chars
                </span>
              </div>
              {content.length > 0 && (
                <span className="text-xs font-semibold text-gray-900">
                  ✓ Ready
                </span>
              )}
            </div>
          </div>
        )}

        {activeTab === 'images' && (
          <div>
            <div className="mb-4">
              <h4 className="font-bold text-gray-900 flex items-center gap-2 text-sm sm:text-base">
                🖼️ Image Gallery
                {images.length > 0 && (
                  <span className="text-sm text-gray-600 font-normal">
                    ({images.length} image{images.length !== 1 ? 's' : ''})
                  </span>
                )}
              </h4>
              <p className="text-xs sm:text-sm text-gray-600 mt-1">
                Upload images to include in your concept notes
              </p>
            </div>
            <ImageGallery images={images} onImagesChange={setImages} />
          </div>
        )}

        {activeTab === 'files' && (
          <div>
            <div className="mb-4">
              <h4 className="font-bold text-gray-900 flex items-center gap-2 text-sm sm:text-base">
                📁 File Attachments
                {files.length > 0 && (
                  <span className="text-sm text-gray-600 font-normal">
                    ({files.length} file{files.length !== 1 ? 's' : ''})
                  </span>
                )}
              </h4>
              <p className="text-xs sm:text-sm text-gray-600 mt-1">
                Attach PDFs, documents, and other files
              </p>
            </div>
            <FileUploader files={files} onFilesChange={setFiles} />
          </div>
        )}

        {activeTab === 'links' && (
          <div>
            <div className="mb-4">
              <h4 className="font-bold text-gray-900 flex items-center gap-2 text-sm sm:text-base">
                🔗 Links & References
                {links.length > 0 && (
                  <span className="text-sm text-gray-600 font-normal">
                    ({links.length} link{links.length !== 1 ? 's' : ''})
                  </span>
                )}
              </h4>
              <p className="text-xs sm:text-sm text-gray-600 mt-1">
                Add useful links and online resources
              </p>
            </div>
            <LinkManager links={links} onLinksChange={setLinks} />
          </div>
        )}

        {activeTab === 'code' && (
          <div>
            <div className="mb-4">
              <h4 className="font-bold text-gray-900 flex items-center gap-2 text-sm sm:text-base">
                💻 Code Snippets
                {codeSnippets.length > 0 && (
                  <span className="text-sm text-gray-600 font-normal">
                    ({codeSnippets.length} snippet{codeSnippets.length !== 1 ? 's' : ''})
                  </span>
                )}
              </h4>
              <p className="text-xs sm:text-sm text-gray-600 mt-1">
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

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-3 p-4 sm:p-6 bg-gray-50 border-t-2 border-gray-200">
        <button
          type="button" 
          onClick={handleSave}
          disabled={saving || !hasAnyContent()}
          className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-gray-900 text-white rounded-xl hover:bg-black transition-all font-bold shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-gray-900 active:scale-95"
        >
          {saving ? (
            <>
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              <span>Saving...</span>
            </>
          ) : (
            <>
              <FiSave size={18} /> 
              <span>Save Content</span>
            </>
          )}
        </button>
        <button
          type="button" 
          onClick={handleCancel}
          disabled={saving}
          className="px-6 py-3 bg-gray-200 text-gray-700 rounded-xl hover:bg-gray-300 transition-all font-bold disabled:opacity-50 disabled:cursor-not-allowed active:scale-95"
        >
          Cancel
        </button>
      </div>

      {/* Helper Text */}
      {!hasAnyContent() && (
        <div className="px-4 sm:px-6 pb-6">
          <div className="p-4 bg-gray-100 border-2 border-gray-200 rounded-xl">
            <p className="text-xs sm:text-sm text-gray-800">
              💡 <strong>Tip:</strong> Add at least one of the following to save:
              <span className="block mt-2 ml-5 space-y-1">
                <span className="block">• Text content in the editor</span>
                <span className="block">• One or more images</span>
                <span className="block">• File attachments</span>
                <span className="block">• Reference links</span>
                <span className="block">• Code snippets</span>
              </span>
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default SimpleNoteEditor;