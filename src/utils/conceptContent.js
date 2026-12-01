// Keep the Firestore payload compatible with existing concepts and enforce the
// same size and attachment validation for a one-step concept save.
export function createConceptContent({ html, plainText, images, files, links, codeSnippets, metadata = {} }) {
  if (images.some((image) => typeof image.url !== 'string' || !image.url.trim())) throw new Error('Some images have invalid URLs');
  if (files.some((file) => !file.url || !file.name)) throw new Error('Some files are invalid');
  if (links.some((link) => typeof link.url !== 'string' || !link.url.trim())) throw new Error('Some links have invalid URLs');
  if (codeSnippets.some((snippet) => !snippet.title || !snippet.code)) throw new Error('Some code snippets are incomplete');
  if (!plainText && !images.length && !files.length && !links.length && !codeSnippets.length) return null;

  const note = {
    content: plainText ? html : '', images, files, links, codeSnippets,
    metadata: {
      ...metadata,
      wordCount: plainText ? plainText.split(/\s+/).filter(Boolean).length : 0,
      characterCount: plainText.length,
      imagesCount: images.length, filesCount: files.length, linksCount: links.length,
      codeSnippetsCount: codeSnippets.length, lastModified: new Date().toISOString(),
    },
  };
  const size = new Blob([JSON.stringify(note)]).size;
  if (size > 900000) throw new Error(`Content too large (${Math.round(size / 1024)}KB). Maximum is 900KB. Please reduce images, files, or code snippets.`);
  return note;
}
