import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { auth, db, storage } from '../config/firebase';
import toast from 'react-hot-toast';

// Production logging
const logOperation = (operation, status, details = {}) => {
  const log = {
    operation,
    status,
    timestamp: new Date().toISOString(),
    ...details
  };
  if (import.meta.env?.DEV) {
    console.log(`[fileUtils] ${operation}:`, log);
  }
  return log;
};

const logError = (operation, error, context = {}) => {
  const errorLog = {
    operation,
    error: error.message,
    code: error.code,
    timestamp: new Date().toISOString(),
    ...context
  };
  console.error(`[fileUtils] ERROR in ${operation}:`, errorLog);
  // TODO: Send to error tracking service
  return errorLog;
};

// File validation
const validateFile = (file, maxSize = 10 * 1024 * 1024) => {
  if (!file || !(file instanceof File)) {
    throw new Error('Invalid file object');
  }

  if (file.size > maxSize) {
    throw new Error(`File size must be less than ${Math.round(maxSize / 1024 / 1024)}MB`);
  }

  if (file.size === 0) {
    throw new Error('File is empty');
  }

  if (file.name.length > 255) {
    throw new Error('File name is too long');
  }

  return true;
};

// Sanitize filename
const sanitizeFilename = (filename) => {
  return filename
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .replace(/_{2,}/g, '_')
    .substring(0, 255);
};

export const uploadToFirebaseStorage = async (file, userId, folder = 'files') => {
  const operationId = `upload-${Date.now()}`;
  
  try {
    logOperation('UploadToFirebaseStorage', 'started', { 
      operationId,
      fileName: file.name,
      fileSize: file.size,
      folder,
      userId 
    });

    // Validate inputs
    validateFile(file);

    if (!userId || typeof userId !== 'string') {
      throw new Error('Invalid user ID');
    }

    if (!folder || typeof folder !== 'string') {
      throw new Error('Invalid folder name');
    }

    // Sanitize folder name
    const sanitizedFolder = folder.replace(/[^a-zA-Z0-9_-]/g, '_');

    // Create unique filename
    const timestamp = Date.now();
    const sanitizedName = sanitizeFilename(file.name);
    const fileName = `${timestamp}_${sanitizedName}`;
    
    const storagePath = `users/${userId}/${sanitizedFolder}/${fileName}`;
    const storageRef = ref(storage, storagePath);
    
    logOperation('UploadToFirebaseStorage', 'uploading', { operationId, storagePath });

    const snapshot = await uploadBytes(storageRef, file, {
      contentType: file.type,
      customMetadata: {
        uploadedAt: new Date().toISOString(),
        originalName: file.name,
        operationId
      }
    });
    
    const downloadURL = await getDownloadURL(snapshot.ref);
    
    const result = {
      url: downloadURL,
      path: snapshot.ref.fullPath,
      name: file.name,
      size: file.size,
      type: file.type,
      uploadedAt: new Date().toISOString(),
    };

    logOperation('UploadToFirebaseStorage', 'success', { 
      operationId,
      path: result.path,
      size: result.size 
    });

    toast.success('File uploaded successfully!');
    return result;
  } catch (error) {
    logError('UploadToFirebaseStorage', error, { operationId, fileName: file?.name });
    
    let errorMessage = 'Failed to upload to Firebase';
    
    if (error.code === 'storage/unauthorized') {
      errorMessage = 'Upload permission denied';
    } else if (error.code === 'storage/canceled') {
      errorMessage = 'Upload was canceled';
    } else if (error.code === 'storage/quota-exceeded') {
      errorMessage = 'Storage quota exceeded';
    } else if (error.message) {
      errorMessage = error.message;
    }

    toast.error(errorMessage);
    throw error;
  }
};

export const deleteFromFirebaseStorage = async (path) => {
  const operationId = `delete-${Date.now()}`;
  
  try {
    logOperation('DeleteFromFirebaseStorage', 'started', { operationId, path });

    if (!path || typeof path !== 'string') {
      throw new Error('Invalid storage path');
    }

    const storageRef = ref(storage, path);
    await deleteObject(storageRef);

    logOperation('DeleteFromFirebaseStorage', 'success', { operationId, path });
    toast.success('File deleted successfully!');
    return true;
  } catch (error) {
    logError('DeleteFromFirebaseStorage', error, { operationId, path });

    if (error.code === 'storage/object-not-found') {
      console.warn('[fileUtils] File not found, may already be deleted');
      return true; // Consider it success if file doesn't exist
    }

    toast.error('Failed to delete file');
    return false;
  }
};

export const compressImage = (file, maxWidth = 1920, quality = 0.8) => {
  return new Promise((resolve, reject) => {
    const operationId = `compress-${Date.now()}`;
    
    try {
      logOperation('CompressImage', 'started', { 
        operationId,
        fileName: file.name,
        originalSize: file.size,
        maxWidth,
        quality 
      });

      // Validate file
      if (!file || !file.type.startsWith('image/')) {
        throw new Error('Invalid image file');
      }

      if (file.size > 50 * 1024 * 1024) {
        throw new Error('Image is too large to compress');
      }

      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();
      
      img.onload = () => {
        try {
          const ratio = Math.min(maxWidth / img.width, maxWidth / img.height);
          canvas.width = img.width * ratio;
          canvas.height = img.height * ratio;
          
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          
          canvas.toBlob((blob) => {
            if (!blob) {
              throw new Error('Failed to compress image');
            }

            logOperation('CompressImage', 'success', { 
              operationId,
              originalSize: file.size,
              compressedSize: blob.size,
              reduction: Math.round((1 - blob.size / file.size) * 100) + '%'
            });

            resolve(blob);
          }, 'image/jpeg', quality);
        } catch (error) {
          logError('CompressImage', error, { operationId });
          reject(error);
        }
      };
      
      img.onerror = () => {
        const error = new Error('Failed to load image');
        logError('CompressImage', error, { operationId });
        reject(error);
      };
      
      img.src = URL.createObjectURL(file);
    } catch (error) {
      logError('CompressImage', error, { operationId });
      reject(error);
    }
  });
};

export const validateFileType = (file, allowedTypes) => {
  try {
    if (!file || !(file instanceof File)) {
      return false;
    }

    if (!Array.isArray(allowedTypes) || allowedTypes.length === 0) {
      logError('validateFileType', new Error('Invalid allowedTypes'), { allowedTypes });
      return false;
    }

    const isAllowed = allowedTypes.some(type => {
      if (type.includes('*')) {
        const baseType = type.split('/')[0];
        return file.type.startsWith(baseType + '/');
      }
      return file.type === type;
    });

    if (!isAllowed) {
      logOperation('validateFileType', 'rejected', { 
        fileName: file.name,
        fileType: file.type,
        allowedTypes 
      });
    }

    return isAllowed;
  } catch (error) {
    logError('validateFileType', error);
    return false;
  }
};

export const formatFileSize = (bytes) => {
  try {
    if (typeof bytes !== 'number' || bytes < 0) {
      return '0 Bytes';
    }

    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    if (i >= sizes.length) {
      return 'File too large';
    }

    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  } catch (error) {
    logError('formatFileSize', error, { bytes });
    return 'Unknown size';
  }
};

// Additional utility: Get file extension
export const getFileExtension = (filename) => {
  try {
    if (!filename || typeof filename !== 'string') {
      return '';
    }

    const parts = filename.split('.');
    return parts.length > 1 ? parts.pop().toLowerCase() : '';
  } catch (error) {
    logError('getFileExtension', error, { filename });
    return '';
  }
};

// Additional utility: Check if file is image
export const isImageFile = (file) => {
  try {
    if (!file) return false;
    
    if (file instanceof File) {
      return file.type.startsWith('image/');
    }
    
    if (typeof file === 'string') {
      const imageExtensions = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg', 'bmp'];
      const ext = getFileExtension(file);
      return imageExtensions.includes(ext);
    }

    return false;
  } catch (error) {
    logError('isImageFile', error);
    return false;
  }
};

const parseConceptContentForPdf = (rawContent) => {
  const empty = {
    content: '',
    images: [],
    files: [],
    links: [],
    codeSnippets: [],
  };

  if (!rawContent) return empty;

  if (typeof rawContent === 'object') {
    return {
      content: typeof rawContent.content === 'string' ? rawContent.content : '',
      images: Array.isArray(rawContent.images) ? rawContent.images : [],
      files: Array.isArray(rawContent.files) ? rawContent.files : [],
      links: Array.isArray(rawContent.links) ? rawContent.links : [],
      codeSnippets: Array.isArray(rawContent.codeSnippets) ? rawContent.codeSnippets : [],
    };
  }

  if (typeof rawContent === 'string') {
    try {
      const parsed = JSON.parse(rawContent);
      if (parsed && typeof parsed === 'object') {
        return {
          content: typeof parsed.content === 'string' ? parsed.content : '',
          images: Array.isArray(parsed.images) ? parsed.images : [],
          files: Array.isArray(parsed.files) ? parsed.files : [],
          links: Array.isArray(parsed.links) ? parsed.links : [],
          codeSnippets: Array.isArray(parsed.codeSnippets) ? parsed.codeSnippets : [],
        };
      }
    } catch {
      return { ...empty, content: rawContent };
    }
  }

  return empty;
};

const normalizePdfText = (value) => {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/\r\n/g, '\n')
    .replace(/\u00A0/g, ' ')
    .replace(/[\u2018\u2019\u2032]/g, "'")
    .replace(/[\u201C\u201D\u2033]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u2026/g, '...')
    .replace(/\u2022/g, '*')
    .replace(/\u2192/g, '->')
    .replace(/\u2190/g, '<-')
    .replace(/\u21D2/g, '=>')
    .replace(/\u203A/g, '>')
    .replace(/\u2039/g, '<')
    .replace(/\u2264/g, '<=')
    .replace(/\u2265/g, '>=')
    .replace(/\u2260/g, '!=')
    .replace(/\u20B9/g, 'Rs.')
    .replace(/[\u2713\u2714]/g, '[OK]')
    .replace(/\p{Extended_Pictographic}|\uFE0F|\u200D/gu, '')
    .trim();
};

const decodeHtmlEntitiesPreservingNbsp = (str) => {
  if (!str || typeof str !== 'string') return '';
  return str
    .replace(/&nbsp;/gi, '\u00A0')
    .replace(/&#160;/g, '\u00A0')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => {
      const cp = parseInt(hex, 16);
      return Number.isFinite(cp) ? String.fromCodePoint(cp) : '';
    })
    .replace(/&#(\d+);/gi, (_, dec) => {
      const cp = parseInt(dec, 10);
      return Number.isFinite(cp) ? String.fromCodePoint(cp) : '';
    });
};

export const decodeHtmlEntities = (str) => {
  if (!str || typeof str !== 'string') return '';
  return decodeHtmlEntitiesPreservingNbsp(str).replace(/\u00A0/g, ' ');
};

export const escapeHtml = (str) => {
  if (!str || typeof str !== 'string') return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
};

export const isStructuredHtmlNote = (raw) => {
  if (!raw || typeof raw !== 'string') return false;
  return /<(?:h[1-6]|p|ul|ol|li|blockquote|pre|div|strong|b|em|i|u|mark|code|br)\b/i.test(raw);
};

export const extractPlainTextFromNote = (raw) => {
  if (!raw || typeof raw !== 'string') return '';
  if (!isStructuredHtmlNote(raw)) {
    return raw.replace(/\r\n/g, '\n').trim();
  }
  const withBreaks = raw
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(?:p|div|h[1-6]|li|blockquote|pre|tr)>/gi, '\n')
    .replace(/<[^>]+>/g, '');
  return decodeHtmlEntities(withBreaks)
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
};

const INLINE_NOTE_TAGS = new Set(['strong', 'em', 'u', 'mark', 'code']);
const TOP_TEXT_BLOCK_TAGS = new Set(['p', 'h1', 'h2', 'h3']);

const flattenNormalizedNoteHtml = (inputHtml) => {
  const tokens = inputHtml.split(/(<\/?[a-z0-9]+>)/gi);
  const out = [];
  const openInline = [];

  let inPre = false;
  let preBuffer = '';
  let listTag = null;
  let inLi = false;
  let liBuffer = '';
  let listItems = [];
  let inBlockquote = false;
  let quoteBuffer = '';
  let activeBlock = null;
  let blockBuffer = '';

  const closeInlineTagsOn = (buf) => {
    let res = buf;
    for (let i = openInline.length - 1; i >= 0; i--) {
      res += `</${openInline[i]}>`;
    }
    return res;
  };

  const reopenInlineTags = () => openInline.map((t) => `<${t}>`).join('');

  const openTopBlock = (tag) => {
    activeBlock = tag;
    blockBuffer = reopenInlineTags();
  };

  const flushTopBlock = (isExplicitClose = false) => {
    if (!activeBlock) return;
    const closedBuf = closeInlineTagsOn(blockBuffer);
    const plainVisible = decodeHtmlEntities(closedBuf.replace(/<[^>]+>/g, '')).trim();
    if (plainVisible.length > 0) {
      out.push(`<${activeBlock}>${closedBuf}</${activeBlock}>`);
    } else if (isExplicitClose || /<br>|&nbsp;|&#160;|\u00A0/i.test(closedBuf)) {
      out.push('<p><br></p>');
    }
    activeBlock = null;
    blockBuffer = '';
  };

  const flushLi = () => {
    if (!inLi) return;
    const closedBuf = closeInlineTagsOn(liBuffer).replace(/(?:<br>)$/i, '');
    const plainVisible = decodeHtmlEntities(closedBuf.replace(/<[^>]+>/g, '')).trim();
    if (plainVisible.length > 0) {
      listItems.push(`<li>${closedBuf}</li>`);
    }
    inLi = false;
    liBuffer = '';
  };

  const flushList = () => {
    flushLi();
    if (listTag && listItems.length > 0) {
      out.push(`<${listTag}>${listItems.join('')}</${listTag}>`);
    }
    listTag = null;
    listItems = [];
  };

  const flushBlockquote = () => {
    if (!inBlockquote) return;
    const closedBuf = closeInlineTagsOn(quoteBuffer).replace(/(?:<br>)$/i, '');
    const plainVisible = decodeHtmlEntities(closedBuf.replace(/<[^>]+>/g, '')).trim();
    if (plainVisible.length > 0) {
      out.push(`<blockquote>${closedBuf}</blockquote>`);
    }
    inBlockquote = false;
    quoteBuffer = '';
  };

  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    if (!token) continue;

    const tagMatch = token.match(/^<(\/?)([a-z0-9]+)>$/i);
    if (!tagMatch) {
      if (inPre) {
        preBuffer += token;
      } else if (inLi) {
        liBuffer += token;
      } else if (inBlockquote) {
        quoteBuffer += token;
      } else if (listTag) {
        // Ignore stray inter-item whitespace inside <ul>/<ol>
        if (decodeHtmlEntities(token).trim()) {
          inLi = true;
          liBuffer = reopenInlineTags() + token;
        }
      } else {
        if (!activeBlock) {
          // Ignore structural newline indentation between top-level block tags
          if (/^\s*$/.test(token) && token.includes('\n')) {
            continue;
          }
          if (!token) continue;
          openTopBlock('p');
        }
        blockBuffer += token;
      }
      continue;
    }

    const isClose = Boolean(tagMatch[1]);
    const tag = tagMatch[2].toLowerCase();

    if (inPre) {
      if (isClose && tag === 'pre') {
        out.push(`<pre>${preBuffer}</pre>`);
        inPre = false;
        preBuffer = '';
      } else if (tag === 'code') {
        preBuffer += token;
      } else if (tag === 'br' && !isClose) {
        preBuffer += '\n';
      } else if (isClose && TOP_TEXT_BLOCK_TAGS.has(tag)) {
        preBuffer += '\n';
      }
      continue;
    }

    if (!isClose && tag === 'pre') {
      flushTopBlock(false);
      flushBlockquote();
      flushList();
      inPre = true;
      preBuffer = '';
      continue;
    }

    if (!isClose && tag === 'hr') {
      flushTopBlock(false);
      flushBlockquote();
      flushList();
      out.push('<hr>');
      continue;
    }

    if (tag === 'ul' || tag === 'ol') {
      if (!isClose) {
        flushTopBlock(false);
        flushBlockquote();
        if (listTag && listTag !== tag) flushList();
        if (!listTag) listTag = tag;
      } else if (listTag === tag) {
        flushList();
      }
      continue;
    }

    if (tag === 'li') {
      if (!listTag) {
        flushTopBlock(false);
        flushBlockquote();
        listTag = 'ul';
      }
      if (!isClose) {
        flushLi();
        inLi = true;
        liBuffer = reopenInlineTags();
      } else {
        flushLi();
      }
      continue;
    }

    if (tag === 'blockquote') {
      if (!isClose) {
        flushTopBlock(false);
        flushList();
        if (!inBlockquote) {
          inBlockquote = true;
          quoteBuffer = reopenInlineTags();
        }
      } else {
        flushBlockquote();
      }
      continue;
    }

    if (TOP_TEXT_BLOCK_TAGS.has(tag)) {
      if (inLi) {
        if (!isClose && decodeHtmlEntities(liBuffer.replace(/<[^>]+>/g, '')).trim()) {
          liBuffer += '<br>';
        }
        continue;
      }
      if (inBlockquote) {
        if (!isClose && decodeHtmlEntities(quoteBuffer.replace(/<[^>]+>/g, '')).trim()) {
          quoteBuffer += '<br>';
        }
        continue;
      }
      if (!isClose) {
        flushTopBlock(false);
        openTopBlock(tag);
      } else if (activeBlock) {
        flushTopBlock(true);
      }
      continue;
    }

    if (tag === 'br') {
      if (!isClose) {
        if (inLi) {
          liBuffer += '<br>';
        } else if (inBlockquote) {
          quoteBuffer += '<br>';
        } else {
          if (!activeBlock) openTopBlock('p');
          blockBuffer += '<br>';
        }
      }
      continue;
    }

    if (INLINE_NOTE_TAGS.has(tag)) {
      if (!isClose) {
        if (!openInline.includes(tag)) openInline.push(tag);
        if (inLi) {
          liBuffer += `<${tag}>`;
        } else if (inBlockquote) {
          quoteBuffer += `<${tag}>`;
        } else {
          if (!activeBlock) openTopBlock('p');
          blockBuffer += `<${tag}>`;
        }
      } else {
        const idx = openInline.lastIndexOf(tag);
        if (idx !== -1) openInline.splice(idx, 1);
        if (inLi) {
          liBuffer += `</${tag}>`;
        } else if (inBlockquote) {
          quoteBuffer += `</${tag}>`;
        } else if (activeBlock) {
          blockBuffer += `</${tag}>`;
        }
      }
    }
  }

  if (inPre) {
    out.push(`<pre>${preBuffer}</pre>`);
  }
  flushBlockquote();
  flushList();
  flushTopBlock(false);

  return out.join('');
};

export const sanitizeNoteHtml = (rawHtml) => {
  if (!rawHtml || typeof rawHtml !== 'string') return '';

  let html = rawHtml
    .replace(/\r\n/g, '\n')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(?:script|style|iframe|object|embed|meta|link)[\s\S]*?<\/(?:script|style|iframe|object|embed)>/gi, '')
    .replace(/<(?:meta|link|img|input|button|form)[^>]*\/?>/gi, '');

  // Unwrap styled spans (loop so nested spans are also converted cleanly)
  const spanRe = /<span\b([^>]*)>((?:(?!<span\b)[\s\S])*?)<\/span>/gi;
  let guard = 0;
  while (spanRe.test(html) && guard < 12) {
    spanRe.lastIndex = 0;
    guard += 1;
    html = html.replace(spanRe, (_, attrs, inner) => {
      const styleMatch = attrs.match(/style\s*=\s*["']([^"']*)["']/i);
      if (!styleMatch) return inner;
      const style = styleMatch[1];
      let wrapped = inner;
      if (/background(?:-color)?\s*:\s*(?!transparent|none|rgba?\(\s*0\s*,\s*0\s*,\s*0\s*,\s*0\s*\)|#fff(?:fff)?\b|white\b)/i.test(style)) {
        wrapped = `<mark>${wrapped}</mark>`;
      }
      if (/font-weight\s*:\s*(?:bold|[6-9]00)/i.test(style)) {
        wrapped = `<strong>${wrapped}</strong>`;
      }
      if (/font-style\s*:\s*italic/i.test(style)) {
        wrapped = `<em>${wrapped}</em>`;
      }
      if (/text-decoration[^;]*underline/i.test(style)) {
        wrapped = `<u>${wrapped}</u>`;
      }
      return wrapped;
    });
  }

  html = html
    .replace(/<(\/?)b\b[^>]*>/gi, '<$1strong>')
    .replace(/<(\/?)i\b[^>]*>/gi, '<$1em>')
    .replace(/<(\/?)h[4-6]\b[^>]*>/gi, '<$1h3>')
    .replace(/<div\b[^>]*>/gi, '<p>')
    .replace(/<\/div>/gi, '</p>');

  const allowedTags = new Set([
    'h1', 'h2', 'h3', 'p', 'ul', 'ol', 'li', 'blockquote', 'pre',
    'code', 'strong', 'em', 'u', 'mark', 'br', 'hr'
  ]);

  html = html.replace(/<(\/?)([a-z0-9]+)\b[^>]*(\/?)>/gi, (full, slash, tagName) => {
    const lower = tagName.toLowerCase();
    if (!allowedTags.has(lower)) return '';
    if (lower === 'br' || lower === 'hr') return `<${lower}>`;
    return `<${slash ? '/' : ''}${lower}>`;
  });

  html = flattenNormalizedNoteHtml(html);

  if (!extractPlainTextFromNote(html)) {
    return '';
  }

  return html;
};

const formatInlineMarkdownToHtml = (line) => {
  const escaped = escapeHtml(line);
  return escaped
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/__([^_]+)__/g, '<strong>$1</strong>')
    .replace(/(^|[\s(])\*([^*\n]+)\*(?=[\s).,!?:;]|$)/g, '$1<em>$2</em>');
};

const looksLikeSectionHeading = (trimmed, nextTrimmed, prevWasBlank) => {
  if (!prevWasBlank || !trimmed || trimmed.length > 72) return false;
  if (/^[•\-*>\d]/.test(trimmed) && !/^\d+(?:\.\d+)*\s+[A-Z]/.test(trimmed)) return false;
  if (/[.!?,;]$/.test(trimmed) && !trimmed.endsWith(':')) return false;
  if (trimmed.endsWith(':') && trimmed.length <= 58 && nextTrimmed) return true;
  const wordCount = trimmed.split(/\s+/).length;
  if (wordCount >= 1 && wordCount <= 8 && /^[A-Z0-9]/.test(trimmed) && nextTrimmed && nextTrimmed.length > trimmed.length + 12) {
    return true;
  }
  return false;
};

export const convertNoteToEditorHtml = (rawContent, options = {}) => {
  const { smartHeadings = false } = options;
  if (!rawContent || typeof rawContent !== 'string') return '';

  if (isStructuredHtmlNote(rawContent)) {
    if (!smartHeadings) {
      return sanitizeNoteHtml(rawContent);
    }
    const plain = extractPlainTextFromNote(rawContent);
    if (!plain) return '';
    return convertNoteToEditorHtml(plain, { smartHeadings: true });
  }

  const lines = rawContent.replace(/\r\n/g, '\n').split('\n');
  const htmlBlocks = [];
  let inCodeBlock = false;
  let codeLines = [];
  let listType = null;
  let listItems = [];
  let prevWasBlank = true;

  const flushList = () => {
    if (listType && listItems.length > 0) {
      htmlBlocks.push(`<${listType}>${listItems.map((it) => `<li>${it}</li>`).join('')}</${listType}>`);
    }
    listType = null;
    listItems = [];
  };

  for (let idx = 0; idx < lines.length; idx++) {
    const rawLine = lines[idx];
    const trimmed = rawLine.trim();
    const nextTrimmed = idx + 1 < lines.length ? lines[idx + 1].trim() : '';

    if (trimmed.startsWith('```')) {
      flushList();
      if (inCodeBlock) {
        htmlBlocks.push(`<pre><code>${escapeHtml(codeLines.join('\n'))}</code></pre>`);
        codeLines = [];
        inCodeBlock = false;
      } else {
        inCodeBlock = true;
      }
      prevWasBlank = false;
      continue;
    }

    if (inCodeBlock) {
      codeLines.push(rawLine);
      continue;
    }

    if (!trimmed) {
      flushList();
      if (!smartHeadings && htmlBlocks.length > 0 && idx < lines.length - 1) {
        htmlBlocks.push('<p><br></p>');
      }
      prevWasBlank = true;
      continue;
    }

    if (/^(-{3,}|\*{3,})$/.test(trimmed)) {
      flushList();
      htmlBlocks.push('<hr>');
      prevWasBlank = true;
      continue;
    }

    const hMatch = trimmed.match(/^(#{1,3})\s+(.+)$/);
    if (hMatch) {
      flushList();
      const level = hMatch[1].length;
      htmlBlocks.push(`<h${level}>${formatInlineMarkdownToHtml(hMatch[2])}</h${level}>`);
      prevWasBlank = false;
      continue;
    }

    const ulMatch = trimmed.match(/^(?:•|-|\*|\+)\s+(.+)$/);
    if (ulMatch) {
      if (listType && listType !== 'ul') flushList();
      listType = 'ul';
      listItems.push(formatInlineMarkdownToHtml(ulMatch[1]));
      prevWasBlank = false;
      continue;
    }

    const olMatch = trimmed.match(/^\d+[.)]\s+(.+)$/);
    if (olMatch && (!smartHeadings || trimmed.length > 55 || listType === 'ol' || /^\d+[.)]\s/.test(nextTrimmed))) {
      if (listType && listType !== 'ol') flushList();
      listType = 'ol';
      listItems.push(formatInlineMarkdownToHtml(olMatch[1]));
      prevWasBlank = false;
      continue;
    }

    if (trimmed.startsWith('>')) {
      flushList();
      const quoteBody = trimmed.replace(/^>\s*/, '');
      htmlBlocks.push(`<blockquote>${formatInlineMarkdownToHtml(quoteBody)}</blockquote>`);
      prevWasBlank = false;
      continue;
    }

    flushList();

    if (smartHeadings && looksLikeSectionHeading(trimmed, nextTrimmed, prevWasBlank)) {
      const cleanHeading = trimmed.endsWith(':') && trimmed.length <= 58 ? trimmed.slice(0, -1) : trimmed;
      const tag = htmlBlocks.length === 0 ? 'h1' : 'h2';
      htmlBlocks.push(`<${tag}>${formatInlineMarkdownToHtml(cleanHeading)}</${tag}>`);
      prevWasBlank = false;
      continue;
    }

    const paragraphText = smartHeadings ? trimmed : rawLine.replace(/[ \t]+$/, '');
    htmlBlocks.push(`<p>${formatInlineMarkdownToHtml(paragraphText)}</p>`);
    prevWasBlank = false;
  }

  flushList();
  if (inCodeBlock && codeLines.length > 0) {
    htmlBlocks.push(`<pre><code>${escapeHtml(codeLines.join('\n'))}</code></pre>`);
  }

  return sanitizeNoteHtml(htmlBlocks.join(''));
};

const parseInlineRunsFromHtml = (inlineHtml) => {
  if (!inlineHtml) return [];
  const runs = [];
  const state = { bold: false, italic: false, underline: false, highlight: false, code: false };
  const tokenRe = /(<\/?(?:strong|b|em|i|u|mark|code|br)\b[^>]*>)/gi;
  const parts = inlineHtml.split(tokenRe);

  parts.forEach((part) => {
    if (!part) return;
    const tagMatch = part.match(/^<(\/?)([a-z0-9]+)\b[^>]*>$/i);
    if (tagMatch) {
      const closing = Boolean(tagMatch[1]);
      const tag = tagMatch[2].toLowerCase();
      if (tag === 'br') {
        runs.push({ text: '\n', br: true });
      } else if (tag === 'strong' || tag === 'b') {
        state.bold = !closing;
      } else if (tag === 'em' || tag === 'i') {
        state.italic = !closing;
      } else if (tag === 'u') {
        state.underline = !closing;
      } else if (tag === 'mark') {
        state.highlight = !closing;
      } else if (tag === 'code') {
        state.code = !closing;
      }
      return;
    }

    const cleanPart = part.replace(/<[^>]+>/g, '');
    const text = decodeHtmlEntitiesPreservingNbsp(cleanPart);
    if (text) {
      runs.push({
        text,
        bold: state.bold,
        italic: state.italic,
        underline: state.underline,
        highlight: state.highlight,
        code: state.code,
      });
    }
  });

  return runs;
};

const runsToPlainText = (runs) => runs.map((r) => r.text || '').join('').trim();

export const parseStructuredNoteBlocks = (rawContent) => {
  if (!rawContent || typeof rawContent !== 'string' || !rawContent.trim()) {
    return [];
  }

  const normalizedHtml = isStructuredHtmlNote(rawContent)
    ? sanitizeNoteHtml(rawContent)
    : convertNoteToEditorHtml(rawContent, { smartHeadings: false });

  if (!normalizedHtml) return [];

  const blocks = [];
  const blockRe = /<(h1|h2|h3|p|blockquote|pre|ul|ol|hr)\b[^>]*>([\s\S]*?)<\/\1>|<(hr)\b[^>]*\/?>/gi;
  let lastIdx = 0;
  let match;

  const pushLooseInline = (fragment) => {
    const trimmed = fragment.trim();
    if (!trimmed) return;
    const runs = parseInlineRunsFromHtml(trimmed);
    const plainText = runsToPlainText(runs);
    if (plainText) {
      blocks.push({ type: 'p', runs, plainText });
    } else if (/<br\b/i.test(trimmed)) {
      // A loose <br> between blocks is an intentional blank line.
      blocks.push({ type: 'spacer' });
    }
  };

  while ((match = blockRe.exec(normalizedHtml)) !== null) {
    if (match.index > lastIdx) {
      pushLooseInline(normalizedHtml.slice(lastIdx, match.index));
    }
    lastIdx = blockRe.lastIndex;

    if (match[3] || (match[1] && match[1].toLowerCase() === 'hr')) {
      blocks.push({ type: 'hr' });
      continue;
    }

    const tag = match[1].toLowerCase();
    const inner = match[2] || '';

    if (tag === 'pre') {
      const codeContent = decodeHtmlEntities(inner.replace(/<\/?code\b[^>]*>/gi, '').replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, ''));
      if (codeContent.trim()) {
        blocks.push({ type: 'codeblock', code: codeContent });
      }
      continue;
    }

    if (tag === 'ul' || tag === 'ol') {
      const items = [];
      const liRe = /<li\b[^>]*>([\s\S]*?)<\/li>/gi;
      let liMatch;
      while ((liMatch = liRe.exec(inner)) !== null) {
        const itemRuns = parseInlineRunsFromHtml(liMatch[1]);
        const itemPlain = runsToPlainText(itemRuns);
        if (itemPlain) {
          items.push({ runs: itemRuns, plainText: itemPlain });
        }
      }
      if (items.length > 0) {
        blocks.push({ type: tag, items });
      }
      continue;
    }

    const runs = parseInlineRunsFromHtml(inner);
    const plainText = runsToPlainText(runs);
    if (!plainText) {
      // Blank <p><br></p> paragraphs are intentional gaps — keep them as
      // spacers so the PDF (and any block renderer) preserves the spacing
      // the user sees in the editor.
      if (tag === 'p') blocks.push({ type: 'spacer' });
      continue;
    }

    if (tag === 'blockquote') {
      blocks.push({ type: 'callout', runs, plainText });
    } else {
      blocks.push({ type: tag, runs, plainText });
    }
  }

  if (lastIdx < normalizedHtml.length) {
    pushLooseInline(normalizedHtml.slice(lastIdx));
  }

  return blocks;
};

const hasComplexUnicode = (str) => {
  if (!str) return false;
  for (let i = 0; i < str.length; i++) {
    const code = str.charCodeAt(i);
    if (code === 9 || code === 10 || code === 13) continue;
    if ((code >= 32 && code <= 126) || (code >= 160 && code <= 255)) continue;
    return true;
  }
  return false;
};

const normalizeExternalUrl = (url) => {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (/^(?:https?:\/\/|mailto:|tel:)/i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
};

const parseHexToRgb = (hex, fallback = [30, 41, 59]) => {
  if (!hex || typeof hex !== 'string') return fallback;
  const clean = hex.trim().replace(/^#/, '');
  const full = clean.length === 3
    ? clean.split('').map((ch) => ch + ch).join('')
    : clean;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return fallback;
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  if (luminance > 0.68) {
    return [Math.round(r * 0.55), Math.round(g * 0.55), Math.round(b * 0.55)];
  }
  return [r, g, b];
};

const LEVEL_THEMES = [
  {
    primary: [30, 41, 59],
    accent: [79, 70, 229],
    softBg: [238, 242, 255],
    border: [165, 180, 252],
    badgeText: 'MAIN CONCEPT',
  },
  {
    primary: [29, 78, 216],
    accent: [37, 99, 235],
    softBg: [239, 246, 255],
    border: [147, 197, 253],
    badgeText: 'NESTED LEVEL 1',
  },
  {
    primary: [109, 40, 217],
    accent: [124, 58, 237],
    softBg: [245, 243, 255],
    border: [196, 181, 253],
    badgeText: 'NESTED LEVEL 2',
  },
  {
    primary: [4, 120, 87],
    accent: [5, 150, 105],
    softBg: [236, 253, 245],
    border: [110, 231, 215],
    badgeText: 'NESTED LEVEL 3',
  },
  {
    primary: [180, 83, 9],
    accent: [217, 119, 6],
    softBg: [255, 251, 235],
    border: [252, 211, 77],
    badgeText: 'DEEP NESTED',
  },
];

const getLevelTheme = (depth) => {
  const theme = LEVEL_THEMES[Math.min(depth, LEVEL_THEMES.length - 1)];
  if (depth >= 4) {
    return { ...theme, badgeText: `NESTED LEVEL ${depth}` };
  }
  return theme;
};

export const buildConceptRoadmapTree = (rootConcept, conceptsPool = []) => {
  if (!rootConcept || !rootConcept.id) {
    return { flatNodes: [], maxDepth: 0, nestedCount: 0 };
  }

  const map = new Map();
  conceptsPool.forEach((item) => {
    if (item && item.id) {
      map.set(item.id, {
        ...item,
        content: parseConceptContentForPdf(item.content),
      });
    }
  });
  map.set(rootConcept.id, {
    ...rootConcept,
    content: parseConceptContentForPdf(rootConcept.content),
  });

  const getSortedChildren = (parentId) => {
    const children = [];
    map.forEach((item) => {
      if (item.id !== parentId && item.parentType === 'concept' && item.parentId === parentId) {
        children.push(item);
      }
    });
    return children.sort((a, b) => {
      const orderDiff = (a.order || 0) - (b.order || 0);
      if (orderDiff !== 0) return orderDiff;
      const aSec = a.createdAt?.seconds || 0;
      const bSec = b.createdAt?.seconds || 0;
      return aSec - bSec;
    });
  };

  const flatNodes = [];
  let maxDepth = 0;
  const visited = new Set();

  const traverse = (conceptObj, depth, numberLabel, parentMeta, lineage) => {
    if (!conceptObj || visited.has(conceptObj.id)) return;
    visited.add(conceptObj.id);
    if (depth > maxDepth) maxDepth = depth;

    const cleanTitle = normalizePdfText(conceptObj.title) || 'Untitled Concept';
    const currentLineage = [...lineage, `${numberLabel} ${cleanTitle}`];
    const childrenRaw = getSortedChildren(conceptObj.id);

    const node = {
      id: conceptObj.id,
      title: cleanTitle,
      rawTitle: conceptObj.title || 'Untitled Concept',
      description: normalizePdfText(conceptObj.description || ''),
      rawDescription: conceptObj.description || '',
      content: parseConceptContentForPdf(conceptObj.content),
      depth,
      numberLabel,
      parentNumber: parentMeta ? parentMeta.numberLabel : null,
      parentTitle: parentMeta ? parentMeta.title : null,
      lineage: currentLineage,
      lineageText: currentLineage.join('  >  '),
      childCount: childrenRaw.length,
    };

    flatNodes.push(node);

    childrenRaw.forEach((child, idx) => {
      traverse(
        child,
        depth + 1,
        `${numberLabel}.${idx + 1}`,
        { numberLabel, title: cleanTitle },
        currentLineage
      );
    });
  };

  traverse(map.get(rootConcept.id), 0, '1', null, []);

  return {
    flatNodes,
    maxDepth,
    nestedCount: Math.max(0, flatNodes.length - 1),
  };
};

const fetchMissingNestedConcepts = async (rootId, existingConcepts = [], effectiveUserId = null) => {
  const combinedMap = new Map();
  existingConcepts.forEach((c) => {
    if (c && c.id) combinedMap.set(c.id, c);
  });

  if (!effectiveUserId || !rootId) {
    return Array.from(combinedMap.values());
  }

  const visitedQueries = new Set();
  const queue = [rootId];

  while (queue.length > 0) {
    const currentParentId = queue.shift();
    if (!currentParentId || visitedQueries.has(currentParentId)) continue;
    visitedQueries.add(currentParentId);

    try {
      const childQuery = query(
        collection(db, 'concepts'),
        where('parentId', '==', currentParentId),
        where('parentType', '==', 'concept'),
        where('userId', '==', effectiveUserId)
      );
      const snap = await getDocs(childQuery);
      snap.docs.forEach((docSnap) => {
        const data = docSnap.data();
        const existing = combinedMap.get(docSnap.id) || {};
        combinedMap.set(docSnap.id, {
          ...existing,
          id: docSnap.id,
          ...data,
          content: parseConceptContentForPdf(data.content ?? existing.content),
        });
        if (!visitedQueries.has(docSnap.id)) {
          queue.push(docSnap.id);
        }
      });
    } catch (err) {
      logError('FetchMissingNestedConceptsForPdf', err, { parentId: currentParentId });
    }

    combinedMap.forEach((item) => {
      if (item.parentType === 'concept' && item.parentId === currentParentId && !visitedQueries.has(item.id)) {
        queue.push(item.id);
      }
    });
  }

  return Array.from(combinedMap.values());
};

const loadImageForPdf = async (url) => {
  if (!url || typeof url !== 'string' || typeof document === 'undefined') return null;

  const convertImgElementToJpeg = (img) => {
    const naturalW = img.naturalWidth || img.width || 600;
    const naturalH = img.naturalHeight || img.height || 400;
    const maxDim = 1400;
    const scale = Math.min(1, maxDim / Math.max(naturalW, naturalH));
    const targetW = Math.max(1, Math.round(naturalW * scale));
    const targetH = Math.max(1, Math.round(naturalH * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, targetW, targetH);
    ctx.drawImage(img, 0, 0, targetW, targetH);

    return {
      dataUrl: canvas.toDataURL('image/jpeg', 0.88),
      width: targetW,
      height: targetH,
    };
  };

  const loadFromSrc = (src) =>
    new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        try {
          resolve(convertImgElementToJpeg(img));
        } catch (err) {
          reject(err);
        }
      };
      img.onerror = reject;
      img.src = src;
    });

  try {
    if (url.startsWith('data:image/')) {
      return await loadFromSrc(url);
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    let objectUrl = null;
    try {
      const response = await fetch(url, { mode: 'cors', signal: controller.signal });
      if (!response.ok) return null;
      const blob = await response.blob();
      objectUrl = URL.createObjectURL(blob);
      return await loadFromSrc(objectUrl);
    } finally {
      clearTimeout(timer);
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    }
  } catch {
    return null;
  }
};

const renderUnicodeBlockImage = (text, options = {}) => {
  if (typeof document === 'undefined' || !text) return null;
  const {
    maxWidthMm = 160,
    fontSizePt = 10,
    fontWeight = 'normal',
    colorRgb = [31, 41, 55],
  } = options;

  const pxPerMm = 3.78;
  const scale = 3;
  const maxWidthPx = Math.max(80, Math.round(maxWidthMm * pxPerMm));
  const fontSizePx = Math.round(fontSizePt * 1.33);
  const lineHeightPx = Math.round(fontSizePx * 1.48);

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  const fontSpec = `${fontWeight === 'bold' ? '700' : '500'} ${fontSizePx}px Inter, system-ui, -apple-system, sans-serif`;
  ctx.font = fontSpec;

  const paragraphs = String(text).split('\n');
  const wrappedLines = [];

  paragraphs.forEach((para) => {
    const words = para.split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      wrappedLines.push('');
      return;
    }
    let currentLine = words[0];
    for (let i = 1; i < words.length; i++) {
      const candidate = `${currentLine} ${words[i]}`;
      if (ctx.measureText(candidate).width <= maxWidthPx - 4) {
        currentLine = candidate;
      } else {
        wrappedLines.push(currentLine);
        currentLine = words[i];
      }
    }
    wrappedLines.push(currentLine);
  });

  if (wrappedLines.length === 0) return null;

  const totalHeightPx = Math.max(lineHeightPx, wrappedLines.length * lineHeightPx + 4);
  canvas.width = maxWidthPx * scale;
  canvas.height = totalHeightPx * scale;
  ctx.scale(scale, scale);
  ctx.font = fontSpec;
  ctx.fillStyle = `rgb(${colorRgb[0]}, ${colorRgb[1]}, ${colorRgb[2]})`;
  ctx.textBaseline = 'top';

  wrappedLines.forEach((line, idx) => {
    ctx.fillText(line, 0, idx * lineHeightPx + 2);
  });

  return {
    dataUrl: canvas.toDataURL('image/png'),
    widthMm: maxWidthMm,
    heightMm: totalHeightPx / pxPerMm,
  };
};

export const downloadConceptRoadmapPdf = async ({
  subject = null,
  topic = null,
  rootConcept,
  allConcepts = [],
  userId = null,
}) => {
  if (!rootConcept || !rootConcept.id) {
    throw new Error('Concept data is missing');
  }

  const effectiveUserId = userId || auth?.currentUser?.uid || rootConcept.userId || null;
  const fullPool = await fetchMissingNestedConcepts(rootConcept.id, allConcepts, effectiveUserId);
  const { flatNodes, maxDepth, nestedCount } = buildConceptRoadmapTree(rootConcept, fullPool);

  const imageUrlMap = new Map();
  const uniqueImageUrls = new Set();
  flatNodes.forEach((node) => {
    (node.content?.images || []).forEach((img) => {
      if (img?.url) uniqueImageUrls.add(img.url);
    });
  });

  await Promise.all(
    Array.from(uniqueImageUrls).map(async (url) => {
      const asset = await loadImageForPdf(url);
      if (asset) {
        imageUrlMap.set(url, asset);
      }
    })
  );

  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

  const PAGE_W = 210;
  const PAGE_H = 297;
  const MARGIN_X = 14;
  const CONTENT_W = PAGE_W - MARGIN_X * 2;
  const BOTTOM_LIMIT = 280;

  const subjectTitle = normalizePdfText(subject?.title) || 'Subject Workspace';
  const subjectDescription = normalizePdfText(subject?.description || '');
  const subjectRgb = parseHexToRgb(subject?.color, [30, 41, 59]);

  const topicTitle = normalizePdfText(topic?.title) || 'Topic Notes';
  const topicDescription = normalizePdfText(topic?.description || '');
  const topicStatusRaw = (topic?.status || 'not-started').toLowerCase();
  const topicStatusMeta =
    topicStatusRaw === 'completed'
      ? { label: 'COMPLETED', bg: [16, 185, 129], text: [255, 255, 255] }
      : topicStatusRaw === 'in-progress'
      ? { label: 'IN PROGRESS', bg: [37, 99, 235], text: [255, 255, 255] }
      : { label: 'NOT STARTED', bg: [100, 116, 139], text: [255, 255, 255] };

  let cursorY = 14;

  const addPageWithRunningHeader = () => {
    doc.addPage();
    doc.setFillColor(248, 250, 252);
    doc.rect(0, 0, PAGE_W, 13, 'F');
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.3);
    doc.line(MARGIN_X, 13, PAGE_W - MARGIN_X, 13);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(71, 85, 105);
    const headerCrumb = `${subjectTitle}  >  ${topicTitle}`;
    const trimmedCrumb = headerCrumb.length > 90 ? `${headerCrumb.slice(0, 87)}...` : headerCrumb;
    doc.text(trimmedCrumb, MARGIN_X, 8.5);

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(79, 70, 229);
    doc.text('CONCEPT ROADMAP PDF', PAGE_W - MARGIN_X, 8.5, { align: 'right' });

    cursorY = 18;
  };

  const ensureSpace = (neededMm) => {
    if (cursorY + neededMm > BOTTOM_LIMIT) {
      addPageWithRunningHeader();
      return true;
    }
    return false;
  };

  const drawWrappedText = (rawStr, x, y, maxW, opts = {}) => {
    const {
      fontSize = 9.5,
      fontStyle = 'normal',
      fontName = 'helvetica',
      color = [31, 41, 55],
      lineHeight = fontSize * 0.46,
    } = opts;

    const cleaned = normalizePdfText(rawStr);
    if (!cleaned) return y;

    if (fontName !== 'courier' && hasComplexUnicode(rawStr)) {
      const unicodeImg = renderUnicodeBlockImage(rawStr, {
        maxWidthMm: maxW,
        fontSizePt: fontSize,
        fontWeight: fontStyle === 'bold' ? 'bold' : 'normal',
        colorRgb: color,
      });
      if (unicodeImg && unicodeImg.heightMm <= 120) {
        if (y + unicodeImg.heightMm > BOTTOM_LIMIT) {
          addPageWithRunningHeader();
          y = cursorY;
        }
        doc.addImage(unicodeImg.dataUrl, 'PNG', x, y, unicodeImg.widthMm, unicodeImg.heightMm);
        return y + unicodeImg.heightMm + 1;
      }
    }

    doc.setFont(fontName, fontStyle);
    doc.setFontSize(fontSize);
    doc.setTextColor(color[0], color[1], color[2]);
    const lines = doc.splitTextToSize(cleaned, maxW);
    let currentY = y;

    lines.forEach((line) => {
      if (currentY + lineHeight > BOTTOM_LIMIT) {
        addPageWithRunningHeader();
        currentY = cursorY;
        doc.setFont(fontName, fontStyle);
        doc.setFontSize(fontSize);
        doc.setTextColor(color[0], color[1], color[2]);
      }
      doc.text(line, x, currentY + fontSize * 0.32);
      currentY += lineHeight;
    });

    return currentY;
  };

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  const subjTitleLines = doc.splitTextToSize(subjectTitle, CONTENT_W - 16);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  const subjDescLines = subjectDescription
    ? doc.splitTextToSize(subjectDescription, CONTENT_W - 16)
    : [];

  const subjBannerH = 15 + subjTitleLines.length * 6.2 + (subjDescLines.length > 0 ? subjDescLines.length * 4.4 + 3 : 0);
  doc.setFillColor(subjectRgb[0], subjectRgb[1], subjectRgb[2]);
  doc.roundedRect(MARGIN_X, cursorY, CONTENT_W, subjBannerH, 3.5, 3.5, 'F');

  doc.setFillColor(255, 255, 255);
  doc.roundedRect(MARGIN_X + 6, cursorY + 4.5, 22, 5.2, 1.5, 1.5, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7);
  doc.setTextColor(subjectRgb[0], subjectRgb[1], subjectRgb[2]);
  doc.text('SUBJECT', MARGIN_X + 17, cursorY + 8.1, { align: 'center' });

  const exportDateStr = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(241, 245, 249);
  doc.text(`Exported: ${exportDateStr}`, PAGE_W - MARGIN_X - 6, cursorY + 8.1, { align: 'right' });

  let bannerInnerY = cursorY + 15.5;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.setTextColor(255, 255, 255);
  subjTitleLines.forEach((line) => {
    doc.text(line, MARGIN_X + 6, bannerInnerY);
    bannerInnerY += 6.2;
  });

  if (subjDescLines.length > 0) {
    bannerInnerY += 0.8;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(226, 232, 240);
    subjDescLines.forEach((line) => {
      doc.text(line, MARGIN_X + 6, bannerInnerY);
      bannerInnerY += 4.4;
    });
  }

  cursorY += subjBannerH + 3.5;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12.5);
  const topicTitleLines = doc.splitTextToSize(topicTitle, CONTENT_W - 44);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  const topicDescLines = topicDescription
    ? doc.splitTextToSize(topicDescription, CONTENT_W - 16)
    : [];

  const topicCardH =
    17 +
    topicTitleLines.length * 5.4 +
    (topicDescLines.length > 0 ? topicDescLines.length * 4.2 + 2 : 0) +
    7;

  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(191, 219, 254);
  doc.setLineWidth(0.4);
  doc.roundedRect(MARGIN_X, cursorY, CONTENT_W, topicCardH, 3, 3, 'FD');

  doc.setFillColor(37, 99, 235);
  doc.roundedRect(MARGIN_X, cursorY, 2.5, topicCardH, 1.2, 1.2, 'F');

  doc.setFillColor(219, 234, 254);
  doc.roundedRect(MARGIN_X + 6, cursorY + 4, 17, 5, 1.3, 1.3, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6.8);
  doc.setTextColor(29, 78, 216);
  doc.text('TOPIC', MARGIN_X + 14.5, cursorY + 7.5, { align: 'center' });

  const statusBadgeW = 28;
  doc.setFillColor(topicStatusMeta.bg[0], topicStatusMeta.bg[1], topicStatusMeta.bg[2]);
  doc.roundedRect(PAGE_W - MARGIN_X - statusBadgeW - 5, cursorY + 4, statusBadgeW, 5.4, 1.5, 1.5, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6.8);
  doc.setTextColor(topicStatusMeta.text[0], topicStatusMeta.text[1], topicStatusMeta.text[2]);
  doc.text(topicStatusMeta.label, PAGE_W - MARGIN_X - statusBadgeW / 2 - 5, cursorY + 7.6, { align: 'center' });

  let topicInnerY = cursorY + 14.2;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12.5);
  doc.setTextColor(15, 23, 42);
  topicTitleLines.forEach((line) => {
    doc.text(line, MARGIN_X + 6, topicInnerY);
    topicInnerY += 5.4;
  });

  if (topicDescLines.length > 0) {
    topicInnerY += 0.5;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(71, 85, 105);
    topicDescLines.forEach((line) => {
      doc.text(line, MARGIN_X + 6, topicInnerY);
      topicInnerY += 4.2;
    });
  }

  const summaryStripY = cursorY + topicCardH - 7.5;
  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.25);
  doc.line(MARGIN_X + 6, summaryStripY, PAGE_W - MARGIN_X - 6, summaryStripY);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.6);
  doc.setTextColor(51, 65, 85);
  const summaryStatsText = `Main Concept: 1   |   Nested Sub-Concepts: ${nestedCount}   |   Total Concepts in PDF: ${flatNodes.length}   |   Hierarchy Depth: ${maxDepth + 1} Level${maxDepth === 0 ? '' : 's'}`;
  doc.text(summaryStatsText, MARGIN_X + 6, summaryStripY + 4.8);

  cursorY += topicCardH + 6;

  ensureSpace(34);
  doc.setFillColor(15, 23, 42);
  doc.roundedRect(MARGIN_X, cursorY, CONTENT_W, 11, 2.5, 2.5, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(255, 255, 255);
  doc.text('CONCEPT HIERARCHY ROADMAP (PARENT -> NESTED CHILD MAP)', MARGIN_X + 5, cursorY + 5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.2);
  doc.setTextColor(203, 213, 225);
  doc.text(
    'Color-coded map showing exact parent-child ownership across all nested concepts',
    MARGIN_X + 5,
    cursorY + 9.2
  );
  cursorY += 12.5;

  ensureSpace(9);
  doc.setFillColor(241, 245, 249);
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(MARGIN_X, cursorY, CONTENT_W, 7.5, 1.8, 1.8, 'FD');
  const legendItems = [
    { label: 'Main [1]', color: LEVEL_THEMES[0].accent },
    { label: 'Level 1 [1.x]', color: LEVEL_THEMES[1].primary },
    { label: 'Level 2 [1.x.y]', color: LEVEL_THEMES[2].primary },
    { label: 'Level 3+ Deep', color: LEVEL_THEMES[3].primary },
  ];
  let legendX = MARGIN_X + 4;
  legendItems.forEach((leg) => {
    doc.setFillColor(leg.color[0], leg.color[1], leg.color[2]);
    doc.circle(legendX + 1.5, cursorY + 3.8, 1.4, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.2);
    doc.setTextColor(51, 65, 85);
    doc.text(leg.label, legendX + 4.2, cursorY + 4.7);
    legendX += 43;
  });
  cursorY += 9.5;

  flatNodes.forEach((node) => {
    ensureSpace(9.5);
    const theme = getLevelTheme(node.depth);
    const indentMm = Math.min(node.depth, 6) * 7;
    const rowX = MARGIN_X + indentMm;
    const rowW = CONTENT_W - indentMm;
    const rowH = 7.8;

    if (node.depth > 0) {
      const branchX = rowX - 4;
      doc.setDrawColor(theme.primary[0], theme.primary[1], theme.primary[2]);
      doc.setLineWidth(0.5);
      doc.line(branchX, cursorY - 1.2, branchX, cursorY + rowH / 2);
      doc.line(branchX, cursorY + rowH / 2, rowX - 0.8, cursorY + rowH / 2);
      doc.setFillColor(theme.primary[0], theme.primary[1], theme.primary[2]);
      doc.circle(rowX - 0.8, cursorY + rowH / 2, 0.7, 'F');
    }

    doc.setFillColor(theme.softBg[0], theme.softBg[1], theme.softBg[2]);
    doc.setDrawColor(theme.border[0], theme.border[1], theme.border[2]);
    doc.setLineWidth(0.3);
    doc.roundedRect(rowX, cursorY, rowW, rowH, 1.6, 1.6, 'FD');

    const numText = `[${node.numberLabel}]`;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.3);
    const numPillW = Math.max(10, doc.getTextWidth(numText) + 4);
    doc.setFillColor(theme.primary[0], theme.primary[1], theme.primary[2]);
    doc.roundedRect(rowX + 2, cursorY + 1.3, numPillW, 5.2, 1.2, 1.2, 'F');
    doc.setTextColor(255, 255, 255);
    doc.text(numText, rowX + 2 + numPillW / 2, cursorY + 4.8, { align: 'center' });

    const parentRelation =
      node.depth === 0
        ? 'ROOT CONCEPT'
        : `Child of [${node.parentNumber}]`;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.8);
    const relW = doc.getTextWidth(parentRelation) + 4;
    doc.setFillColor(255, 255, 255);
    doc.roundedRect(rowX + rowW - relW - 2.2, cursorY + 1.5, relW, 4.8, 1.1, 1.1, 'F');
    doc.setTextColor(theme.primary[0], theme.primary[1], theme.primary[2]);
    doc.text(parentRelation, rowX + rowW - relW / 2 - 2.2, cursorY + 4.7, { align: 'center' });

    const cParts = [];
    if (extractPlainTextFromNote(node.content.content)) cParts.push('Notes');
    if (node.content.images?.length) cParts.push(`${node.content.images.length} Img`);
    if (node.content.codeSnippets?.length) cParts.push(`${node.content.codeSnippets.length} Code`);
    if (node.content.files?.length) cParts.push(`${node.content.files.length} File`);
    if (node.content.links?.length) cParts.push(`${node.content.links.length} Link`);
    const metaSuffix = cParts.length > 0 ? `  (${cParts.join(', ')})` : '';

    const availTitleW = Math.max(25, rowW - numPillW - relW - 9);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.2);
    doc.setTextColor(15, 23, 42);
    const fullRowTitle = `${node.title}${metaSuffix}`;
    const singleLineTitle = doc.splitTextToSize(fullRowTitle, availTitleW)[0] || node.title;
    doc.text(singleLineTitle, rowX + numPillW + 4, cursorY + 5);

    cursorY += rowH + 1.6;
  });

  cursorY += 5;

  const drawSubSectionPill = (label, bgRgb, textRgb, x, width) => {
    ensureSpace(12);
    doc.setFillColor(bgRgb[0], bgRgb[1], bgRgb[2]);
    doc.roundedRect(x, cursorY, width, 6.4, 1.4, 1.4, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.6);
    doc.setTextColor(textRgb[0], textRgb[1], textRgb[2]);
    doc.text(label, x + 3, cursorY + 4.4);
    cursorY += 8;
  };

  flatNodes.forEach((node, nodeIdx) => {
    const theme = getLevelTheme(node.depth);
    const cardIndent = Math.min(node.depth, 4) * 3.5;
    const cardX = MARGIN_X + cardIndent;
    const cardW = CONTENT_W - cardIndent;

    ensureSpace(node.depth > 0 ? 34 : 26);

    if (nodeIdx > 0) {
      doc.setDrawColor(226, 232, 240);
      doc.setLineWidth(0.3);
      doc.line(cardX, cursorY - 2, PAGE_W - MARGIN_X, cursorY - 2);
    }

    if (node.depth > 0) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.5);
      const parentLine = `NESTED INSIDE PARENT: [${node.parentNumber}] ${node.parentTitle}`;
      const pathLines = doc.splitTextToSize(`Full Path: ${node.lineageText}`, cardW - 8);
      const ribbonH = 9 + pathLines.length * 3.6;

      ensureSpace(ribbonH + 18);
      doc.setFillColor(theme.softBg[0], theme.softBg[1], theme.softBg[2]);
      doc.setDrawColor(theme.border[0], theme.border[1], theme.border[2]);
      doc.setLineWidth(0.35);
      doc.roundedRect(cardX, cursorY, cardW, ribbonH, 2, 2, 'FD');

      doc.setFillColor(theme.primary[0], theme.primary[1], theme.primary[2]);
      doc.roundedRect(cardX, cursorY, 2.4, ribbonH, 1, 1, 'F');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.6);
      doc.setTextColor(theme.primary[0], theme.primary[1], theme.primary[2]);
      const clippedParent = doc.splitTextToSize(parentLine, cardW - 8)[0] || parentLine;
      doc.text(clippedParent, cardX + 4.5, cursorY + 4.8);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.1);
      doc.setTextColor(71, 85, 105);
      let py = cursorY + 8.6;
      pathLines.forEach((pl) => {
        doc.text(pl, cardX + 4.5, py);
        py += 3.6;
      });

      cursorY += ribbonH + 2;
    }

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12.5);
    const cTitleLines = doc.splitTextToSize(`${node.numberLabel}. ${node.title}`, cardW - 38);
    const titleBannerH = Math.max(12, 6.5 + cTitleLines.length * 5.4);

    ensureSpace(titleBannerH + 8);
    doc.setFillColor(theme.primary[0], theme.primary[1], theme.primary[2]);
    doc.roundedRect(cardX, cursorY, cardW, titleBannerH, 2.4, 2.4, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.6);
    const badgeW = doc.getTextWidth(theme.badgeText) + 5;
    doc.setFillColor(255, 255, 255);
    doc.roundedRect(cardX + cardW - badgeW - 3.5, cursorY + 3.2, badgeW, 5, 1.3, 1.3, 'F');
    doc.setTextColor(theme.primary[0], theme.primary[1], theme.primary[2]);
    doc.text(theme.badgeText, cardX + cardW - badgeW / 2 - 3.5, cursorY + 6.6, { align: 'center' });

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12.5);
    doc.setTextColor(255, 255, 255);
    let ty = cursorY + 7.8;
    cTitleLines.forEach((line) => {
      doc.text(line, cardX + 4.5, ty);
      ty += 5.4;
    });

    cursorY += titleBannerH + 3;

    if (node.rawDescription && node.rawDescription.trim()) {
      ensureSpace(12);
      doc.setFillColor(248, 250, 252);
      doc.setDrawColor(theme.border[0], theme.border[1], theme.border[2]);
      doc.setLineWidth(0.3);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.2);
      doc.setTextColor(theme.primary[0], theme.primary[1], theme.primary[2]);
      doc.text('CONCEPT DESCRIPTION', cardX + 2, cursorY + 3.2);
      cursorY += 4.8;

      cursorY = drawWrappedText(node.rawDescription, cardX + 2, cursorY, cardW - 4, {
        fontSize: 9.5,
        color: [51, 65, 85],
        lineHeight: 4.5,
      });
      cursorY += 3;
    }

    const { content: noteText, images, files, links, codeSnippets } = node.content;
    const structuredNoteBlocks = parseStructuredNoteBlocks(noteText);
    const hasAnyNodeContent =
      structuredNoteBlocks.length > 0 ||
      images.length > 0 ||
      files.length > 0 ||
      links.length > 0 ||
      codeSnippets.length > 0;

    if (!hasAnyNodeContent) {
      ensureSpace(9);
      doc.setFillColor(248, 250, 252);
      doc.setDrawColor(226, 232, 240);
      doc.roundedRect(cardX, cursorY, cardW, 7.5, 1.5, 1.5, 'FD');
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(8.2);
      doc.setTextColor(100, 116, 139);
      const emptyLabel =
        node.childCount > 0
          ? `Overview concept with ${node.childCount} nested sub-concept${node.childCount === 1 ? '' : 's'} detailed below.`
          : 'No additional editor notes, images, files, links, or code snippets attached.';
      doc.text(emptyLabel, cardX + 3.5, cursorY + 4.9);
      cursorY += 11;
      return;
    }

    if (structuredNoteBlocks.length > 0) {
      drawSubSectionPill('EDITOR NOTES', [224, 231, 255], [55, 48, 163], cardX, cardW);

      structuredNoteBlocks.forEach((block, bIdx) => {
        if (block.type === 'spacer') {
          // Intentional blank line from the editor — keep the gap in the PDF.
          ensureSpace(4);
          cursorY += 3.5;
          return;
        }

        if (block.type === 'hr') {
          ensureSpace(3.5);
          doc.setDrawColor(203, 213, 225);
          doc.setLineWidth(0.25);
          doc.line(cardX + 2, cursorY + 1.2, cardX + cardW - 2, cursorY + 1.2);
          cursorY += 2.8;
          return;
        }

        if (block.type === 'codeblock') {
          const codeLines = (block.code || '').replace(/\r\n/g, '\n').split('\n');
          if (bIdx > 0) cursorY += 0.8;
          codeLines.forEach((rawCodeLine) => {
            const codeLine = normalizePdfText(rawCodeLine) || ' ';
            doc.setFont('courier', 'normal');
            doc.setFontSize(8.3);
            const splitCode = doc.splitTextToSize(codeLine, cardW - 10);
            splitCode.forEach((cl) => {
              ensureSpace(4.8);
              doc.setFillColor(241, 245, 249);
              doc.rect(cardX + 2, cursorY - 0.4, cardW - 4, 4.4, 'F');
              doc.setFont('courier', 'normal');
              doc.setFontSize(8.3);
              doc.setTextColor(15, 23, 42);
              doc.text(cl, cardX + 4, cursorY + 2.8);
              cursorY += 4.4;
            });
          });
          cursorY += 1.2;
          return;
        }

        if (block.type === 'h1') {
          if (bIdx > 0) cursorY += 1.4;
          ensureSpace(8.5);
          cursorY = drawWrappedText(block.plainText, cardX + 2, cursorY, cardW - 4, {
            fontSize: 11.8,
            fontStyle: 'bold',
            color: [15, 23, 42],
            lineHeight: 5.1,
          });
          doc.setDrawColor(theme.accent[0], theme.accent[1], theme.accent[2]);
          doc.setLineWidth(0.35);
          doc.line(cardX + 2, cursorY - 0.2, cardX + Math.min(cardW - 4, 65), cursorY - 0.2);
          cursorY += 1.5;
          return;
        }

        if (block.type === 'h2') {
          if (bIdx > 0) cursorY += 1.1;
          ensureSpace(7.5);
          const h2StartY = cursorY;
          cursorY = drawWrappedText(block.plainText, cardX + 4.8, cursorY, cardW - 7, {
            fontSize: 10.6,
            fontStyle: 'bold',
            color: theme.primary,
            lineHeight: 4.7,
          });
          doc.setFillColor(theme.accent[0], theme.accent[1], theme.accent[2]);
          doc.roundedRect(cardX + 2, h2StartY + 0.3, 1.2, Math.max(3.8, cursorY - h2StartY - 1.1), 0.5, 0.5, 'F');
          cursorY += 1.0;
          return;
        }

        if (block.type === 'h3') {
          if (bIdx > 0) cursorY += 0.9;
          ensureSpace(6.8);
          doc.setFillColor(theme.primary[0], theme.primary[1], theme.primary[2]);
          doc.roundedRect(cardX + 2, cursorY + 1.3, 1.6, 1.6, 0.4, 0.4, 'F');
          cursorY = drawWrappedText(block.plainText, cardX + 5, cursorY, cardW - 7, {
            fontSize: 9.8,
            fontStyle: 'bold',
            color: [15, 23, 42],
            lineHeight: 4.3,
          });
          cursorY += 0.7;
          return;
        }

        if (block.type === 'ul' || block.type === 'ol') {
          if (bIdx > 0) cursorY += 0.4;
          (block.items || []).forEach((item, itemIdx) => {
            ensureSpace(5.5);
            if (block.type === 'ul') {
              doc.setFillColor(theme.accent[0], theme.accent[1], theme.accent[2]);
              doc.circle(cardX + 4.2, cursorY + 2.1, 0.8, 'F');
              cursorY = drawWrappedText(item.plainText, cardX + 7, cursorY, cardW - 9, {
                fontSize: 9.2,
                color: [51, 65, 85],
                lineHeight: 4.0,
              });
            } else {
              doc.setFont('helvetica', 'bold');
              doc.setFontSize(9.0);
              doc.setTextColor(theme.primary[0], theme.primary[1], theme.primary[2]);
              doc.text(`${itemIdx + 1}.`, cardX + 2.5, cursorY + 2.9);
              cursorY = drawWrappedText(item.plainText, cardX + 8.5, cursorY, cardW - 10.5, {
                fontSize: 9.2,
                color: [51, 65, 85],
                lineHeight: 4.0,
              });
            }
            cursorY += 0.5;
          });
          cursorY += 0.6;
          return;
        }

        if (block.type === 'callout') {
          if (bIdx > 0) cursorY += 0.8;
          const cleanCallout = normalizePdfText(block.plainText);
          if (cleanCallout) {
            doc.setFont('helvetica', 'normal');
            doc.setFontSize(9.1);
            const estLines = doc.splitTextToSize(cleanCallout, cardW - 11);
            const boxH = Math.max(6.8, estLines.length * 4.0 + 2.8);
            if (boxH <= 70) {
              ensureSpace(boxH + 1);
              doc.setFillColor(255, 251, 235);
              doc.setDrawColor(253, 230, 138);
              doc.setLineWidth(0.25);
              doc.roundedRect(cardX + 2, cursorY, cardW - 4, boxH, 1.2, 1.2, 'FD');
              doc.setFillColor(245, 158, 11);
              doc.roundedRect(cardX + 2, cursorY, 1.3, boxH, 0.6, 0.6, 'F');
              drawWrappedText(block.plainText, cardX + 5.5, cursorY + 1.5, cardW - 10, {
                fontSize: 9.1,
                fontStyle: 'bold',
                color: [120, 53, 15],
                lineHeight: 4.0,
              });
              cursorY += boxH + 1.2;
              return;
            }
          }
          const startQuoteY = cursorY;
          cursorY = drawWrappedText(block.plainText, cardX + 6, cursorY, cardW - 8, {
            fontSize: 9.1,
            fontStyle: 'italic',
            color: [71, 85, 105],
            lineHeight: 4.0,
          });
          doc.setDrawColor(245, 158, 11);
          doc.setLineWidth(0.9);
          doc.line(cardX + 3, startQuoteY, cardX + 3, cursorY - 0.5);
          cursorY += 1.0;
          return;
        }

        const nonBreakRuns = (block.runs || []).filter((r) => !r.br && r.text && r.text.trim());
        const allBold = nonBreakRuns.length > 0 && nonBreakRuns.every((r) => r.bold);
        const hasHighlight = nonBreakRuns.some((r) => r.highlight);

        if (hasHighlight && !hasComplexUnicode(block.plainText)) {
          const cleanP = normalizePdfText(block.plainText);
          doc.setFont('helvetica', allBold ? 'bold' : 'normal');
          doc.setFontSize(9.2);
          const pLines = doc.splitTextToSize(cleanP, cardW - 8);
          const hlH = pLines.length * 4.0 + 1.8;
          if (hlH <= 50) {
            ensureSpace(hlH + 1);
            doc.setFillColor(254, 249, 195);
            doc.roundedRect(cardX + 2, cursorY - 0.2, cardW - 4, hlH, 1.0, 1.0, 'F');
            drawWrappedText(block.plainText, cardX + 4, cursorY + 0.8, cardW - 8, {
              fontSize: 9.2,
              fontStyle: allBold ? 'bold' : 'normal',
              color: [30, 41, 59],
              lineHeight: 4.0,
            });
            cursorY += hlH + 1.0;
            return;
          }
        }

        cursorY = drawWrappedText(block.plainText, cardX + 2, cursorY, cardW - 4, {
          fontSize: 9.2,
          fontStyle: allBold ? 'bold' : 'normal',
          color: allBold ? [15, 23, 42] : [51, 65, 85],
          lineHeight: 4.0,
        });
        cursorY += 1.0;
      });

      cursorY += 1.8;
    }

    if (images.length > 0) {
      drawSubSectionPill(`IMAGES (${images.length})`, [250, 232, 255], [134, 25, 143], cardX, cardW);

      images.forEach((imgItem, imgIdx) => {
        const asset = imgItem?.url ? imageUrlMap.get(imgItem.url) : null;
        const captionStr = normalizePdfText(imgItem?.caption) || `Image ${imgIdx + 1}`;
        const safeImgUrl = normalizeExternalUrl(imgItem?.url);

        if (asset) {
          const maxImgW = cardW - 8;
          const maxImgH = 78;
          const ratio = Math.min(maxImgW / asset.width, maxImgH / asset.height);
          const drawW = Math.max(20, asset.width * ratio);
          const drawH = Math.max(16, asset.height * ratio);
          const frameH = drawH + 11;

          ensureSpace(frameH + 3);
          doc.setFillColor(248, 250, 252);
          doc.setDrawColor(216, 180, 254);
          doc.setLineWidth(0.35);
          doc.roundedRect(cardX, cursorY, cardW, frameH, 2, 2, 'FD');

          const imgX = cardX + (cardW - drawW) / 2;
          doc.addImage(asset.dataUrl, 'JPEG', imgX, cursorY + 2.5, drawW, drawH);

          doc.setFont('helvetica', 'bold');
          doc.setFontSize(7.8);
          doc.setTextColor(88, 28, 135);
          const capLine = doc.splitTextToSize(`Image ${imgIdx + 1}: ${captionStr}`, cardW - 34)[0] || captionStr;
          doc.text(capLine, cardX + 3.5, cursorY + drawH + 7.8);

          if (safeImgUrl.startsWith('http')) {
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(7.4);
            doc.setTextColor(37, 99, 235);
            doc.text('Open Original', cardX + cardW - 3.5, cursorY + drawH + 7.8, { align: 'right' });
            doc.link(cardX + cardW - 26, cursorY + drawH + 4, 23, 5.5, { url: safeImgUrl });
          }

          cursorY += frameH + 3;
        } else if (safeImgUrl) {
          ensureSpace(14);
          doc.setFillColor(250, 245, 255);
          doc.setDrawColor(216, 180, 254);
          doc.roundedRect(cardX, cursorY, cardW, 12, 1.8, 1.8, 'FD');
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(8.5);
          doc.setTextColor(107, 33, 168);
          const fallbackTitle = doc.splitTextToSize(`Image ${imgIdx + 1}: ${captionStr}`, cardW - 34)[0];
          doc.text(fallbackTitle, cardX + 3.5, cursorY + 5);
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(7.4);
          doc.setTextColor(37, 99, 235);
          const shortUrl = doc.splitTextToSize(safeImgUrl, cardW - 34)[0];
          doc.text(shortUrl, cardX + 3.5, cursorY + 9.4);
          doc.setFont('helvetica', 'bold');
          doc.text('[Open Image]', cardX + cardW - 3.5, cursorY + 7.2, { align: 'right' });
          doc.link(cardX, cursorY, cardW, 12, { url: safeImgUrl });
          cursorY += 14;
        }
      });

      cursorY += 1.5;
    }

    if (codeSnippets.length > 0) {
      drawSubSectionPill(`CODE SNIPPETS (${codeSnippets.length})`, [226, 232, 240], [15, 23, 42], cardX, cardW);

      codeSnippets.forEach((snippet, sIdx) => {
        const snipTitle = normalizePdfText(snippet?.title) || `Code Snippet ${sIdx + 1}`;
        const snipLang = (normalizePdfText(snippet?.language) || 'CODE').toUpperCase();
        const snipDesc = normalizePdfText(snippet?.description || '');
        const rawCode = String(snippet?.code || '').replace(/\r\n/g, '\n');

        ensureSpace(22);

        doc.setFillColor(15, 23, 42);
        doc.roundedRect(cardX, cursorY, cardW, 8.2, 1.8, 1.8, 'F');

        doc.setFillColor(239, 68, 68);
        doc.circle(cardX + 4, cursorY + 4.1, 1, 'F');
        doc.setFillColor(245, 158, 11);
        doc.circle(cardX + 7.2, cursorY + 4.1, 1, 'F');
        doc.setFillColor(16, 185, 129);
        doc.circle(cardX + 10.4, cursorY + 4.1, 1, 'F');

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8.3);
        doc.setTextColor(248, 250, 252);
        const clippedSnipTitle = doc.splitTextToSize(snipTitle, cardW - 44)[0] || snipTitle;
        doc.text(clippedSnipTitle, cardX + 14, cursorY + 5.3);

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(6.8);
        const langW = doc.getTextWidth(snipLang) + 5;
        doc.setFillColor(79, 70, 229);
        doc.roundedRect(cardX + cardW - langW - 3, cursorY + 1.7, langW, 4.8, 1.1, 1.1, 'F');
        doc.setTextColor(255, 255, 255);
        doc.text(snipLang, cardX + cardW - langW / 2 - 3, cursorY + 4.9, { align: 'center' });

        cursorY += 8.5;

        if (snipDesc) {
          doc.setFont('helvetica', 'italic');
          doc.setFontSize(8);
          const descLines = doc.splitTextToSize(snipDesc, cardW - 6);
          const descBoxH = descLines.length * 3.8 + 2.5;
          ensureSpace(descBoxH + 6);
          doc.setFillColor(241, 245, 249);
          doc.rect(cardX, cursorY, cardW, descBoxH, 'F');
          doc.setTextColor(71, 85, 105);
          let dy = cursorY + 3.6;
          descLines.forEach((dl) => {
            doc.text(dl, cardX + 3, dy);
            dy += 3.8;
          });
          cursorY += descBoxH;
        }

        const codeLines = rawCode.split('\n');
        codeLines.forEach((cLine, lineIdx) => {
          const linePrefix = `${String(lineIdx + 1).padStart(2, '0')} | `;
          const safeCodeLine = (normalizePdfText(cLine) || ' ').replace(/\t/g, '  ');
          doc.setFont('courier', 'normal');
          doc.setFontSize(7.9);
          const wrappedCode = doc.splitTextToSize(`${linePrefix}${safeCodeLine}`, cardW - 6);

          wrappedCode.forEach((wc) => {
            if (cursorY + 4.4 > BOTTOM_LIMIT) {
              addPageWithRunningHeader();
              doc.setFillColor(30, 41, 59);
              doc.rect(cardX, cursorY, cardW, 5.5, 'F');
              doc.setFont('helvetica', 'bold');
              doc.setFontSize(7);
              doc.setTextColor(203, 213, 225);
              doc.text(`${snipTitle} (${snipLang} - continued)`, cardX + 3, cursorY + 3.8);
              cursorY += 5.8;
            }
            doc.setFillColor(30, 41, 59);
            doc.rect(cardX, cursorY, cardW, 4.3, 'F');
            doc.setFont('courier', 'normal');
            doc.setFontSize(7.9);
            doc.setTextColor(226, 232, 240);
            doc.text(wc, cardX + 3, cursorY + 3.1);
            cursorY += 4.3;
          });
        });

        cursorY += 3.5;
      });
    }

    if (files.length > 0) {
      drawSubSectionPill(`ATTACHED FILES (${files.length})`, [254, 243, 199], [146, 64, 14], cardX, cardW);

      files.forEach((fileItem, fIdx) => {
        const fName = normalizePdfText(fileItem?.name) || `Attachment ${fIdx + 1}`;
        const fExt = (normalizePdfText(fileItem?.format) || getFileExtension(fName) || 'FILE').toUpperCase();
        const fSize = fileItem?.size ? formatFileSize(Number(fileItem.size)) : '';
        const safeFileUrl = normalizeExternalUrl(fileItem?.url);
        const fMeta = [fExt, fSize].filter(Boolean).join('  |  ');

        ensureSpace(14);
        doc.setFillColor(255, 251, 235);
        doc.setDrawColor(252, 211, 77);
        doc.setLineWidth(0.35);
        doc.roundedRect(cardX, cursorY, cardW, 12.2, 1.8, 1.8, 'FD');

        doc.setFillColor(217, 119, 6);
        doc.roundedRect(cardX + 2.5, cursorY + 2.5, 13, 7.2, 1.2, 1.2, 'F');
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(6.6);
        doc.setTextColor(255, 255, 255);
        doc.text(fExt.slice(0, 5), cardX + 9, cursorY + 7, { align: 'center' });

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8.6);
        doc.setTextColor(15, 23, 42);
        const shortFileName = doc.splitTextToSize(fName, cardW - 50)[0] || fName;
        doc.text(shortFileName, cardX + 18, cursorY + 5.2);

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7.3);
        doc.setTextColor(120, 53, 15);
        doc.text(fMeta || 'Attached resource', cardX + 18, cursorY + 9.6);

        if (safeFileUrl) {
          doc.setFillColor(180, 83, 9);
          doc.roundedRect(cardX + cardW - 29, cursorY + 3, 26, 6.2, 1.3, 1.3, 'F');
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(7);
          doc.setTextColor(255, 255, 255);
          doc.text('Open / Download', cardX + cardW - 16, cursorY + 7, { align: 'center' });
          doc.link(cardX, cursorY, cardW, 12.2, { url: safeFileUrl });
        }

        cursorY += 14;
      });
    }

    if (links.length > 0) {
      drawSubSectionPill(`SAVED LINKS (${links.length})`, [224, 242, 254], [3, 105, 161], cardX, cardW);

      links.forEach((linkItem, lIdx) => {
        const lTitle = normalizePdfText(linkItem?.title) || normalizePdfText(linkItem?.url) || `Link ${lIdx + 1}`;
        const lDesc = normalizePdfText(linkItem?.description || '');
        const safeLinkUrl = normalizeExternalUrl(linkItem?.url);

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7.6);
        const lDescLines = lDesc ? doc.splitTextToSize(lDesc, cardW - 36) : [];
        const linkCardH = 12.5 + (lDescLines.length > 0 ? lDescLines.length * 3.6 + 1 : 0);

        ensureSpace(linkCardH + 2);
        doc.setFillColor(240, 249, 255);
        doc.setDrawColor(125, 211, 252);
        doc.setLineWidth(0.35);
        doc.roundedRect(cardX, cursorY, cardW, linkCardH, 1.8, 1.8, 'FD');

        doc.setFillColor(2, 132, 199);
        doc.roundedRect(cardX, cursorY, 2.2, linkCardH, 1, 1, 'F');

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8.6);
        doc.setTextColor(12, 74, 110);
        const clippedLinkTitle = doc.splitTextToSize(lTitle, cardW - 34)[0] || lTitle;
        doc.text(clippedLinkTitle, cardX + 4.5, cursorY + 5);

        let ly = cursorY + 8.8;
        if (lDescLines.length > 0) {
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(7.6);
          doc.setTextColor(51, 65, 85);
          lDescLines.forEach((dl) => {
            doc.text(dl, cardX + 4.5, ly);
            ly += 3.6;
          });
        }

        if (safeLinkUrl) {
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(7.1);
          doc.setTextColor(37, 99, 235);
          const clippedUrl = doc.splitTextToSize(safeLinkUrl, cardW - 34)[0] || safeLinkUrl;
          doc.text(clippedUrl, cardX + 4.5, ly);

          doc.setFillColor(2, 132, 199);
          doc.roundedRect(cardX + cardW - 24, cursorY + 3.2, 21, 6, 1.3, 1.3, 'F');
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(7);
          doc.setTextColor(255, 255, 255);
          doc.text('Visit Link', cardX + cardW - 13.5, cursorY + 7.1, { align: 'center' });
          doc.link(cardX, cursorY, cardW, linkCardH, { url: safeLinkUrl });
        }

        cursorY += linkCardH + 2.2;
      });
    }

    cursorY += 4;
  });

  const totalPages = doc.getNumberOfPages();
  for (let pageNum = 1; pageNum <= totalPages; pageNum++) {
    doc.setPage(pageNum);
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.3);
    doc.line(MARGIN_X, PAGE_H - 12, PAGE_W - MARGIN_X, PAGE_H - 12);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    const footerLeft = `${subjectTitle}  |  ${topicTitle}  |  ${normalizePdfText(rootConcept.title) || 'Concept Roadmap'}`;
    const shortFooterLeft = footerLeft.length > 95 ? `${footerLeft.slice(0, 92)}...` : footerLeft;
    doc.text(shortFooterLeft, MARGIN_X, PAGE_H - 7.5);

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(51, 65, 85);
    doc.text(`Page ${pageNum} of ${totalPages}`, PAGE_W - MARGIN_X, PAGE_H - 7.5, { align: 'right' });
  }

  const safeFileBase = [
    subject?.title,
    topic?.title,
    rootConcept?.title || 'Concept_Roadmap',
  ]
    .filter(Boolean)
    .map((part) => sanitizeFilename(part))
    .join('_')
    .replace(/_{2,}/g, '_')
    .slice(0, 110);

  const outputFileName = `${safeFileBase || 'Concept_Roadmap'}.pdf`;
  doc.save(outputFileName);

  return {
    fileName: outputFileName,
    totalConcepts: flatNodes.length,
    nestedConcepts: nestedCount,
    totalPages,
  };
};