import { BookOpen } from 'lucide-react';

interface EditorialCoverProps {
  title?: string;
  variant?: number;
  compact?: boolean;
  className?: string;
}

const PALETTES = [
  'from-[#F4FFF8] via-[#F5F5F7] to-[#E9F2ED]',
  'from-[#F5F5F7] via-[#FBFBFD] to-[#EFEFF4]',
  'from-[#FBF9F4] via-[#F5F5F7] to-[#ECEEEB]',
  'from-[#EEF5F1] via-[#FBFBFD] to-[#F4F5F7]',
];

/**
 * Refined typographic/architectural placeholder cover used when a publication has no custom image,
 * preventing repetitive fallback thumbnails across cards.
 */
export default function EditorialCover({
  title,
  variant = 0,
  compact = false,
  className = '',
}: EditorialCoverProps) {
  const palette = PALETTES[Math.abs(variant) % PALETTES.length];

  if (compact) {
    return (
      <div
        className={`bg-gradient-to-br ${palette} border border-outline-subtle flex items-center justify-center text-primary ${className}`}
      >
        <BookOpen className="w-5 h-5" strokeWidth={1.5} aria-hidden="true" />
      </div>
    );
  }

  return (
    <div
      className={`relative w-full h-full bg-gradient-to-br ${palette} flex flex-col items-center justify-center overflow-hidden select-none ${className}`}
    >
      {/* Subtle architectural concentric linework */}
      <svg
        aria-hidden="true"
        viewBox="0 0 200 120"
        className="absolute inset-0 w-full h-full opacity-[0.16] pointer-events-none"
        preserveAspectRatio="xMidYMid slice"
      >
        <circle cx="155" cy="25" r="56" fill="none" stroke="var(--color-primary)" strokeWidth="0.75" />
        <circle cx="155" cy="25" r="38" fill="none" stroke="#C5A047" strokeWidth="0.75" />
        <line x1="0" y1="96" x2="200" y2="96" stroke="var(--color-primary)" strokeWidth="0.5" />
      </svg>

      <div className="relative z-10 w-11 h-11 rounded-full bg-surface/90 border border-outline-subtle shadow-xs flex items-center justify-center text-primary">
        <BookOpen className="w-5 h-5" strokeWidth={1.5} aria-hidden="true" />
      </div>
      {title && (
        <span className="relative z-10 mt-2 px-6 text-center font-label text-[11px] font-medium text-on-surface-muted line-clamp-1 max-w-[85%]">
          {title}
        </span>
      )}
    </div>
  );
}
