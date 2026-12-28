import { ChevronRight, Home } from 'lucide-react';
import { Link } from 'react-router-dom';

interface BreadcrumbItem {
  label: string;
  path?: string;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  className?: string;
  variant?: 'default' | 'light';
}

export default function Breadcrumbs({ items, className = '', variant = 'default' }: BreadcrumbsProps) {
  const isLight = variant === 'light';

  return (
    <nav
      aria-label="Breadcrumb"
      className={`flex items-center gap-1.5 font-label text-[13px] font-medium mb-lg overflow-x-auto scrollbar-hide whitespace-nowrap ${
        isLight ? 'text-white/75' : 'text-on-surface-muted'
      } ${className}`}
    >
      <Link
        to="/"
        className={`transition-colors duration-150 inline-flex items-center gap-1.5 shrink-0 ${
          isLight ? 'hover:text-white' : 'hover:text-primary'
        }`}
      >
        <Home
          className={`w-3.5 h-3.5 ${isLight ? 'text-champagne-gold' : 'text-primary'}`}
          strokeWidth={1.5}
          aria-hidden="true"
        />
        <span>Beranda</span>
      </Link>

      {items.map((item, index) => (
        <div key={index} className="flex items-center gap-1.5 min-w-0">
          <ChevronRight
            className={`w-3.5 h-3.5 shrink-0 ${isLight ? 'text-white/40' : 'text-outline'}`}
            strokeWidth={1.5}
            aria-hidden="true"
          />
          {item.path ? (
            <Link
              to={item.path}
              className={`transition-colors duration-150 shrink-0 ${
                isLight ? 'hover:text-white' : 'hover:text-primary'
              }`}
            >
              {item.label}
            </Link>
          ) : (
            <span
              className={`truncate max-w-[200px] sm:max-w-[360px] ${
                isLight ? 'text-champagne-gold font-semibold' : 'text-on-surface'
              }`}
            >
              {item.label}
            </span>
          )}
        </div>
      ))}
    </nav>
  );
}
