import { FiImage, FiFile, FiLink, FiCode, FiFileText } from 'react-icons/fi';
import { extractPlainTextFromNote } from '../../utils/fileUtils';

const ContentPreview = ({ content }) => {
  if (!content) return null;
  const hasContent = Boolean(extractPlainTextFromNote(content.content));
  const hasImages = content.images && content.images.length > 0;
  const hasFiles = content.files && content.files.length > 0;
  const hasLinks = content.links && content.links.length > 0;
  const hasCodeSnippets = content.codeSnippets && content.codeSnippets.length > 0;

  if (!hasImages && !hasFiles && !hasLinks && !hasContent && !hasCodeSnippets) {
    return null;
  }

  return (
    <div className="flex items-center gap-1.5 flex-wrap">
      {hasContent && (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-slate-100 text-slate-700 border border-slate-200/80 rounded-md text-[11px] font-medium">
          <FiFileText size={11} className="text-slate-500" />
          <span>Notes</span>
        </span>
      )}

      {hasImages && (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-slate-50 text-slate-700 border border-slate-200/80 rounded-md text-[11px] font-medium tabular-nums">
          <FiImage size={11} className="text-blue-600" />
          <span>{content.images.length}</span>
        </span>
      )}

      {hasFiles && (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-slate-50 text-slate-700 border border-slate-200/80 rounded-md text-[11px] font-medium tabular-nums">
          <FiFile size={11} className="text-emerald-600" />
          <span>{content.files.length}</span>
        </span>
      )}

      {hasCodeSnippets && (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-slate-50 text-slate-700 border border-slate-200/80 rounded-md text-[11px] font-medium tabular-nums">
          <FiCode size={11} className="text-indigo-600" />
          <span>{content.codeSnippets.length}</span>
        </span>
      )}

      {hasLinks && (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-slate-50 text-slate-700 border border-slate-200/80 rounded-md text-[11px] font-medium tabular-nums">
          <FiLink size={11} className="text-violet-600" />
          <span>{content.links.length}</span>
        </span>
      )}
    </div>
  );
};

export default ContentPreview;
