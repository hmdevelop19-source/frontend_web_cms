import { ChevronFirst, ChevronLast, ChevronLeft, ChevronRight } from 'lucide-react';

interface TablePaginationProps {
  currentPage: number;
  lastPage: number;
  total: number;
  perPage: number;
  onPageChange: (page: number) => void;
  onPerPageChange: (perPage: number) => void;
}

const PER_PAGE_OPTIONS = [10, 25, 50, 100];

export default function TablePagination({
  currentPage,
  lastPage,
  total,
  perPage,
  onPageChange,
  onPerPageChange,
}: TablePaginationProps) {
  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-6 px-1 text-sm">
      <div className="flex items-center gap-3 text-on-surface-muted">
        <select
          value={perPage}
          onChange={(e) => {
            onPerPageChange(Number(e.target.value));
            onPageChange(1);
          }}
          className="border border-outline-subtle rounded-full px-3 py-1.5 text-xs font-medium text-on-surface bg-surface focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors cursor-pointer"
        >
          {PER_PAGE_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>
              {opt} baris
            </option>
          ))}
        </select>
        <span className="text-xs text-on-surface-muted tabular-nums">
          Total: <span className="text-on-surface font-semibold">{total}</span>
        </span>
      </div>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onPageChange(1)}
          disabled={currentPage <= 1}
          className="p-2 rounded-full border border-outline-subtle bg-surface text-on-surface-muted hover:text-primary hover:border-primary-border disabled:opacity-35 disabled:cursor-not-allowed transition-colors"
          title="Halaman Pertama"
        >
          <ChevronFirst className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage <= 1}
          className="p-2 rounded-full border border-outline-subtle bg-surface text-on-surface-muted hover:text-primary hover:border-primary-border disabled:opacity-35 disabled:cursor-not-allowed transition-colors"
          title="Halaman Sebelumnya"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <span className="px-4 py-1.5 rounded-full border border-outline-subtle bg-surface text-xs font-medium text-on-surface tabular-nums whitespace-nowrap">
          Halaman {currentPage} / {lastPage}
        </span>

        <button
          type="button"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= lastPage}
          className="p-2 rounded-full border border-outline-subtle bg-surface text-on-surface-muted hover:text-primary hover:border-primary-border disabled:opacity-35 disabled:cursor-not-allowed transition-colors"
          title="Halaman Berikutnya"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => onPageChange(lastPage)}
          disabled={currentPage >= lastPage}
          className="p-2 rounded-full border border-outline-subtle bg-surface text-on-surface-muted hover:text-primary hover:border-primary-border disabled:opacity-35 disabled:cursor-not-allowed transition-colors"
          title="Halaman Terakhir"
        >
          <ChevronLast className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
