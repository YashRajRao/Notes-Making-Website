import { useEffect, useState } from 'react';

export const WORKSPACE_PAGE_SIZE = 10;

// Clamp immediately on render and persist the clamped page after live deletions,
// so later additions do not unexpectedly jump back to an old page.
export function useListPagination(items, pageSize = WORKSPACE_PAGE_SIZE) {
  const [requestedPage, setPage] = useState(1);
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  const currentPage = Math.min(Math.max(1, requestedPage), totalPages);
  useEffect(() => { setPage((page) => Math.min(Math.max(1, page), totalPages)); }, [totalPages]);
  const start = (currentPage - 1) * pageSize;
  return { currentPage, totalPages, totalItems: items.length, itemsPerPage: pageSize, pageItems: items.slice(start, start + pageSize), setPage };
}
