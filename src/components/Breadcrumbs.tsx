import { ChevronRight, Home } from 'lucide-react';
import { Link } from 'react-router-dom';

interface BreadcrumbItem {
  label: string;
  path?: string;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  className?: string;
}

export default function Breadcrumbs({ items, className = '' }: BreadcrumbsProps) {
  return (
    <nav
      aria-label="Breadcrumb"
      className={`flex items-center gap-1.5 font-label text-[12px] font-medium text-on-surface-muted mb-lg overflow-x-auto scrollbar-hide whitespace-nowrap ${className}`}
    >
      <Link
        to="/"
        className="hover:text-primary transition-colors duration-150 inline-flex items-center gap-1.5 shrink-0"
      >
        <Home className="w-3.5 h-3.5 text-primary" strokeWidth={1.5} aria-hidden="true" />
        <span>Beranda</span>
      </Link>

      {items.map((item, index) => (
        <div key={index} className="flex items-center gap-1.5 min-w-0">
          <ChevronRight className="w-3.5 h-3.5 text-outline shrink-0" strokeWidth={1.5} aria-hidden="true" />
          {item.path ? (
            <Link
              to={item.path}
              className="hover:text-primary transition-colors duration-150 shrink-0"
            >
              {item.label}
            </Link>
          ) : (
            <span className="text-on-surface truncate max-w-[200px] sm:max-w-[360px]">{item.label}</span>
          )}
        </div>
      ))}
    </nav>
  );
}
