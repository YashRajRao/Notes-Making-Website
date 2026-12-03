// Shared note typography and surface geometry for SimpleNoteEditor and ConceptViewer.
//
// Both components MUST share the exact same box geometry and CSS rules at the
// default "md" reader size so that spaces, blank lines, and soft line-wraps
// appear at the exact same position in the editor and in the eye-button viewer.

const SHARED_WHITESPACE_AND_INLINE = [
  '[&_h1]:whitespace-pre-wrap [&_h2]:whitespace-pre-wrap [&_h3]:whitespace-pre-wrap',
  '[&_p]:whitespace-pre-wrap [&_li]:whitespace-pre-wrap [&_blockquote]:whitespace-pre-wrap',
  '[&_strong]:font-bold [&_strong]:text-slate-900',
  '[&_em]:italic',
  '[&_u]:underline [&_u]:underline-offset-2',
  '[&_mark]:bg-yellow-200/90 [&_mark]:text-slate-900 [&_mark]:px-1 [&_mark]:rounded-sm',
  '[&_code]:px-1.5 [&_code]:py-0.5 [&_code]:bg-slate-100 [&_code]:text-indigo-900 [&_code]:rounded [&_code]:font-mono [&_code]:text-[0.88em]',
  '[&_pre]:my-1.5 [&_pre]:p-2.5 [&_pre]:bg-slate-900 [&_pre]:text-slate-100 [&_pre]:rounded-lg [&_pre]:font-mono [&_pre]:text-xs sm:[&_pre]:text-[13px] [&_pre]:leading-relaxed [&_pre]:overflow-x-auto [&_pre]:whitespace-pre',
  '[&_pre_code]:bg-transparent [&_pre_code]:text-slate-100 [&_pre_code]:p-0',
  '[&_hr]:my-2 [&_hr]:border-gray-200',
].join(' ');

const TYPOGRAPHY_MD = [
  'text-sm sm:text-[15px] text-slate-700 leading-[1.58] whitespace-pre-wrap break-words',
  '[&_h1]:text-lg sm:[&_h1]:text-xl [&_h1]:font-extrabold [&_h1]:text-slate-900 [&_h1]:mt-2.5 [&_h1:first-child]:mt-0 [&_h1]:mb-1 [&_h1]:pb-1 [&_h1]:border-b [&_h1]:border-indigo-200 [&_h1]:leading-snug',
  '[&_h2]:text-base sm:[&_h2]:text-[17px] [&_h2]:font-bold [&_h2]:text-slate-800 [&_h2]:mt-2 [&_h2:first-child]:mt-0 [&_h2]:mb-1 [&_h2]:pl-2.5 [&_h2]:border-l-[3px] [&_h2]:border-indigo-600 [&_h2]:leading-snug',
  '[&_h3]:text-sm sm:[&_h3]:text-[15px] [&_h3]:font-bold [&_h3]:text-indigo-950 [&_h3]:mt-1.5 [&_h3:first-child]:mt-0 [&_h3]:mb-0.5 [&_h3]:leading-snug',
  '[&_p]:text-sm sm:[&_p]:text-[15px] [&_p]:text-slate-700 [&_p]:my-1 [&_p:first-child]:mt-0 [&_p]:leading-[1.58]',
  '[&_ul]:list-disc [&_ul]:pl-5 [&_ul]:my-1 [&_ul]:space-y-0.5 [&_ul]:text-sm sm:[&_ul]:text-[15px] [&_ul]:text-slate-700 [&_ul]:whitespace-normal',
  '[&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:my-1 [&_ol]:space-y-0.5 [&_ol]:text-sm sm:[&_ol]:text-[15px] [&_ol]:text-slate-700 [&_ol]:whitespace-normal',
  '[&_li]:leading-[1.52]',
  '[&_blockquote]:my-1.5 [&_blockquote]:pl-3 [&_blockquote]:pr-2.5 [&_blockquote]:py-1.5 [&_blockquote]:bg-amber-50 [&_blockquote]:border-l-[3px] [&_blockquote]:border-amber-500 [&_blockquote]:rounded-r-lg [&_blockquote]:text-sm sm:[&_blockquote]:text-[15px] [&_blockquote]:leading-[1.58] [&_blockquote]:text-slate-800',
  SHARED_WHITESPACE_AND_INLINE,
].join(' ');

const TYPOGRAPHY_SM = [
  'text-xs sm:text-sm text-slate-700 leading-[1.55] whitespace-pre-wrap break-words',
  '[&_h1]:text-base sm:[&_h1]:text-lg [&_h1]:font-extrabold [&_h1]:text-slate-900 [&_h1]:mt-2.5 [&_h1:first-child]:mt-0 [&_h1]:mb-1 [&_h1]:pb-1 [&_h1]:border-b [&_h1]:border-indigo-200 [&_h1]:leading-snug',
  '[&_h2]:text-sm sm:[&_h2]:text-base [&_h2]:font-bold [&_h2]:text-slate-800 [&_h2]:mt-2 [&_h2:first-child]:mt-0 [&_h2]:mb-1 [&_h2]:pl-2.5 [&_h2]:border-l-[3px] [&_h2]:border-indigo-600 [&_h2]:leading-snug',
  '[&_h3]:text-xs sm:[&_h3]:text-sm [&_h3]:font-bold [&_h3]:text-indigo-950 [&_h3]:mt-1.5 [&_h3:first-child]:mt-0 [&_h3]:mb-0.5 [&_h3]:leading-snug',
  '[&_p]:text-xs sm:[&_p]:text-sm [&_p]:text-slate-700 [&_p]:my-1 [&_p:first-child]:mt-0 [&_p]:leading-[1.55]',
  '[&_ul]:list-disc [&_ul]:pl-5 [&_ul]:my-1 [&_ul]:space-y-0.5 [&_ul]:text-xs sm:[&_ul]:text-sm [&_ul]:text-slate-700 [&_ul]:whitespace-normal',
  '[&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:my-1 [&_ol]:space-y-0.5 [&_ol]:text-xs sm:[&_ol]:text-sm [&_ol]:text-slate-700 [&_ol]:whitespace-normal',
  '[&_li]:leading-[1.52]',
  '[&_blockquote]:my-1.5 [&_blockquote]:pl-3 [&_blockquote]:pr-2.5 [&_blockquote]:py-1.5 [&_blockquote]:bg-amber-50 [&_blockquote]:border-l-[3px] [&_blockquote]:border-amber-500 [&_blockquote]:rounded-r-lg [&_blockquote]:text-xs sm:[&_blockquote]:text-sm [&_blockquote]:leading-[1.55] [&_blockquote]:text-slate-800',
  SHARED_WHITESPACE_AND_INLINE,
].join(' ');

const TYPOGRAPHY_LG = [
  'text-base sm:text-[17px] text-slate-700 leading-[1.62] whitespace-pre-wrap break-words',
  '[&_h1]:text-xl sm:[&_h1]:text-2xl [&_h1]:font-extrabold [&_h1]:text-slate-900 [&_h1]:mt-2.5 [&_h1:first-child]:mt-0 [&_h1]:mb-1 [&_h1]:pb-1 [&_h1]:border-b [&_h1]:border-indigo-200 [&_h1]:leading-snug',
  '[&_h2]:text-lg sm:[&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-slate-800 [&_h2]:mt-2 [&_h2:first-child]:mt-0 [&_h2]:mb-1 [&_h2]:pl-2.5 [&_h2]:border-l-[3px] [&_h2]:border-indigo-600 [&_h2]:leading-snug',
  '[&_h3]:text-base sm:[&_h3]:text-lg [&_h3]:font-bold [&_h3]:text-indigo-950 [&_h3]:mt-1.5 [&_h3:first-child]:mt-0 [&_h3]:mb-0.5 [&_h3]:leading-snug',
  '[&_p]:text-base sm:[&_p]:text-[17px] [&_p]:text-slate-700 [&_p]:my-1 [&_p:first-child]:mt-0 [&_p]:leading-[1.62]',
  '[&_ul]:list-disc [&_ul]:pl-5 [&_ul]:my-1 [&_ul]:space-y-0.5 [&_ul]:text-base sm:[&_ul]:text-[17px] [&_ul]:text-slate-700 [&_ul]:whitespace-normal',
  '[&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:my-1 [&_ol]:space-y-0.5 [&_ol]:text-base sm:[&_ol]:text-[17px] [&_ol]:text-slate-700 [&_ol]:whitespace-normal',
  '[&_li]:leading-[1.52]',
  '[&_blockquote]:my-1.5 [&_blockquote]:pl-3 [&_blockquote]:pr-2.5 [&_blockquote]:py-1.5 [&_blockquote]:bg-amber-50 [&_blockquote]:border-l-[3px] [&_blockquote]:border-amber-500 [&_blockquote]:rounded-r-lg [&_blockquote]:text-base sm:[&_blockquote]:text-[17px] [&_blockquote]:leading-[1.62] [&_blockquote]:text-slate-800',
  SHARED_WHITESPACE_AND_INLINE,
].join(' ');

export function getNoteTypographyClasses(size = 'md') {
  if (size === 'sm') return TYPOGRAPHY_SM;
  if (size === 'lg') return TYPOGRAPHY_LG;
  return TYPOGRAPHY_MD;
}

export const EDITOR_SURFACE_CLASSES = [
  'w-full min-h-[280px] p-3.5 sm:p-4 bg-white border-2 border-gray-300 rounded-xl',
  'focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 transition-all outline-none',
  'empty:before:content-[attr(data-placeholder)] empty:before:text-gray-400 empty:before:pointer-events-none',
  TYPOGRAPHY_MD,
].join(' ');

// Matches EDITOR_SURFACE_CLASSES horizontal padding + 2px border width so the
// note text column inside ConceptViewer has the exact same pixel width.
export const NOTE_READER_SURFACE_CLASSES =
  'w-full p-3.5 sm:p-4 bg-white border-2 border-transparent rounded-xl';
