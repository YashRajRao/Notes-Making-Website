import { FiChevronLeft, FiChevronRight, FiChevronsLeft, FiChevronsRight } from 'react-icons/fi';

const Pagination = ({
  currentPage,
  totalPages,
  onPageChange,
  itemsPerPage,
  totalItems,
  itemLabel = 'topics',
  disabled = false,
}) => {
  if (totalPages <= 1) return null;

  const startItem = (currentPage - 1) * itemsPerPage + 1;
  const endItem = Math.min(currentPage * itemsPerPage, totalItems);

  const getPageNumbers = () => {
    const pages = [];
    const maxPagesToShow = 5;

    if (totalPages <= maxPagesToShow) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      pages.push(1);

      let start = Math.max(2, currentPage - 1);
      let end = Math.min(totalPages - 1, currentPage + 1);

      if (currentPage <= 3) {
        end = 4;
      } else if (currentPage >= totalPages - 2) {
        start = totalPages - 3;
      }

      if (start > 2) {
        pages.push('...');
      }

      for (let i = start; i <= end; i++) {
        pages.push(i);
      }

      if (end < totalPages - 1) {
        pages.push('...');
      }

      pages.push(totalPages);
    }

    return pages;
  };

  const pageNumbers = getPageNumbers();

  const handlePageClick = (page) => {
    if (page !== '...' && page !== currentPage && !disabled) {
      onPageChange(page);
    }
  };

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-slate-200/80">
      <div className="text-xs sm:text-sm text-slate-500 order-2 sm:order-1">
        Showing <span className="font-semibold text-slate-900 tabular-nums">{startItem}</span> to{' '}
        <span className="font-semibold text-slate-900 tabular-nums">{endItem}</span> of{' '}
        <span className="font-semibold text-slate-900 tabular-nums">{totalItems}</span> {itemLabel}
      </div>

      <nav aria-label={`Pagination for ${itemLabel}`} className="flex max-w-full flex-wrap items-center justify-center gap-1 order-1 sm:order-2">
        <button
          onClick={() => handlePageClick(1)}
          disabled={currentPage === 1 || disabled}
          className="hidden sm:flex items-center justify-center w-8 h-8 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
          title="First page"
          aria-label="First page"
        >
          <FiChevronsLeft size={15} />
        </button>

        <button
          onClick={() => handlePageClick(currentPage - 1)}
          disabled={currentPage === 1 || disabled}
          className="flex items-center justify-center gap-1 h-8 px-2.5 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-900 disabled:opacity-40 disabled:cursor-not-allowed transition-colors text-xs font-medium cursor-pointer"
          title="Previous page"
          aria-label="Previous page"
        >
          <FiChevronLeft size={14} />
          <span className="hidden md:inline">Prev</span>
        </button>

        <div className="flex max-w-full flex-wrap items-center justify-center gap-1">
          {pageNumbers.map((page, index) =>
            page === '...' ? (
              <span key={`ellipsis-${index}`} className="px-2 text-slate-400 text-xs select-none">
                ...
              </span>
            ) : (
              <button
                key={page}
                onClick={() => handlePageClick(page)}
                disabled={disabled}
                className={`w-8 h-8 flex items-center justify-center rounded-lg text-xs font-medium tabular-nums transition-colors cursor-pointer ${
                  page === currentPage
                    ? 'bg-slate-900 text-white border border-slate-900 shadow-2xs'
                    : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-900'
                } disabled:opacity-40 disabled:cursor-not-allowed`}
                aria-label={`Page ${page}`}
                aria-current={page === currentPage ? 'page' : undefined}
              >
                {page}
              </button>
            )
          )}
        </div>

        <button
          onClick={() => handlePageClick(currentPage + 1)}
          disabled={currentPage === totalPages || disabled}
          className="flex items-center justify-center gap-1 h-8 px-2.5 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-900 disabled:opacity-40 disabled:cursor-not-allowed transition-colors text-xs font-medium cursor-pointer"
          title="Next page"
          aria-label="Next page"
        >
          <span className="hidden md:inline">Next</span>
          <FiChevronRight size={14} />
        </button>

        <button
          onClick={() => handlePageClick(totalPages)}
          disabled={currentPage === totalPages || disabled}
          className="hidden sm:flex items-center justify-center w-8 h-8 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
          title="Last page"
          aria-label="Last page"
        >
          <FiChevronsRight size={15} />
        </button>
      </nav>
    </div>
  );
};

export default Pagination;
