import { FiImage, FiFile, FiLink, FiCode } from 'react-icons/fi';
import { extractPlainTextFromNote } from '../../utils/fileUtils';

const ContentPreview = ({ content }) => {
  if (!content) return null;
  const hasContent = Boolean(extractPlainTextFromNote(content.content));
  const hasImages = content.images && content.images.length > 0;
  const hasFiles = content.files && content.files.length > 0;
  const hasLinks = content.links && content.links.length > 0;
  const hasCodeSnippets = content.codeSnippets && content.codeSnippets.length > 0;

  // If nothing to show, return null
  if (!hasImages && !hasFiles && !hasLinks && !hasContent && !hasCodeSnippets) {
  return null;
}

  return (
    <div className="flex items-center gap-2 flex-wrap">
      {hasImages && (
        <span className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">
          <FiImage size={12} />
          {content.images.length}
        </span>
      )}
      
      {hasFiles && (
        <span className="inline-flex items-center gap-1 px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">
          <FiFile size={12} />
          {content.files.length}
        </span>
      )}
      {hasCodeSnippets && (
  <span className="inline-flex items-center gap-1 px-2 py-1 bg-indigo-100 text-indigo-700 rounded-full text-xs font-medium">
    <FiCode size={12} />
    {content.codeSnippets.length}
  </span>
)}
      {hasLinks && (
        <span className="inline-flex items-center gap-1 px-2 py-1 bg-purple-100 text-purple-700 rounded-full text-xs font-medium">
          <FiLink size={12} />
          {content.links.length}
        </span>
      )}

      {hasContent && (
        <span className="inline-flex items-center gap-1 px-2 py-1 bg-gray-100 text-gray-700 rounded-full text-xs font-medium">
          📝 Notes
        </span>
      )}
    </div>
  );
};

export default ContentPreview;