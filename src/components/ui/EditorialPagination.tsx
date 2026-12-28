import { ChevronLeft, ChevronRight } from 'lucide-react';

interface EditorialPaginationProps {
  currentPage: number;
  lastPage: number;
  onPageChange: (page: number) => void;
}

export default function EditorialPagination({
  currentPage,
  lastPage,
  onPageChange,
}: EditorialPaginationProps) {
  if (lastPage <= 1) return null;

  return (
    <nav aria-label="Navigasi halaman" className="mt-2xl flex items-center justify-center gap-xs flex-wrap">
      <button
        type="button"
        onClick={() => onPageChange(Math.max(1, currentPage - 1))}
        disabled={currentPage <= 1}
        aria-label="Halaman sebelumnya"
        className="w-9 h-9 rounded-full bg-surface border border-outline-subtle inline-flex items-center justify-center text-on-surface-muted hover:text-on-surface hover:bg-surface-subtle disabled:opacity-40 disabled:pointer-events-none transition-colors duration-150"
      >
        <ChevronLeft className="w-4 h-4" strokeWidth={1.5} />
      </button>

      {Array.from({ length: lastPage }).map((_, i) => {
        const pageNum = i + 1;
        const active = currentPage === pageNum;
        return (
          <button
            key={pageNum}
            type="button"
            onClick={() => onPageChange(pageNum)}
            aria-current={active ? 'page' : undefined}
            className={`w-9 h-9 rounded-full font-label text-[13px] font-medium tabular-nums transition-colors duration-150 ${
              active
                ? 'bg-primary text-on-primary'
                : 'bg-surface border border-outline-subtle text-on-surface-muted hover:text-on-surface hover:bg-surface-subtle'
            }`}
          >
            {pageNum}
          </button>
        );
      })}

      <button
        type="button"
        onClick={() => onPageChange(Math.min(lastPage, currentPage + 1))}
        disabled={currentPage >= lastPage}
        aria-label="Halaman berikutnya"
        className="w-9 h-9 rounded-full bg-surface border border-outline-subtle inline-flex items-center justify-center text-on-surface-muted hover:text-on-surface hover:bg-surface-subtle disabled:opacity-40 disabled:pointer-events-none transition-colors duration-150"
      >
        <ChevronRight className="w-4 h-4" strokeWidth={1.5} />
      </button>
    </nav>
  );
}
