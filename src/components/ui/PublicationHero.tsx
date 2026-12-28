import { Search } from 'lucide-react';
import type { FormEvent } from 'react';
import { TextMaskReveal } from '../motion/ScrollEffects';

interface PublicationHeroProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  searchTerm: string;
  onSearchChange: (value: string) => void;
  onSearchSubmit: (e: FormEvent) => void;
  searchPlaceholder?: string;
  searchButtonLabel?: string;
}

/**
 * Full-bleed emerald publication hero with a floating search bar straddling the lower edge.
 */
export default function PublicationHero({
  eyebrow,
  title,
  subtitle,
  searchTerm,
  onSearchChange,
  onSearchSubmit,
  searchPlaceholder = 'Cari kata kunci berita...',
  searchButtonLabel = 'Cari Berita',
}: PublicationHeroProps) {
  return (
    <>
      <section className="relative bg-primary text-white pt-xl sm:pt-2xl pb-16 sm:pb-20 px-md sm:px-xl overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-30 bg-[radial-gradient(circle_at_50%_0%,rgba(197,160,71,0.22),transparent_65%)]"
        />
        <div className="relative max-w-[780px] mx-auto flex flex-col items-center text-center gap-md">
          <TextMaskReveal immediate delay={0}>
            <span className="inline-flex items-center gap-xs rounded-full bg-white/10 border border-white/15 text-champagne-gold px-md py-1 font-label text-[11px] sm:text-[12px] font-semibold tracking-wider uppercase">
              {eyebrow}
            </span>
          </TextMaskReveal>

          <TextMaskReveal immediate delay={50}>
            <h1 className="font-display text-[30px] leading-[36px] sm:text-[42px] sm:leading-[48px] tracking-[-0.025em] font-semibold text-white uppercase text-balance">
              {title}
            </h1>
          </TextMaskReveal>

          <TextMaskReveal immediate delay={100}>
            <p className="font-body text-[14px] sm:text-[16px] leading-[22px] sm:leading-[24px] text-white/80 max-w-xl text-pretty">
              {subtitle}
            </p>
          </TextMaskReveal>
        </div>
      </section>

      <div className="max-w-[780px] w-full mx-auto px-md sm:px-xl -mt-8 relative z-10">
        <form
          onSubmit={onSearchSubmit}
          className="bg-surface p-1.5 sm:p-2 rounded-2xl sm:rounded-full border border-outline-subtle shadow-[0_16px_40px_-12px_rgba(11,79,60,0.16)] flex flex-col sm:flex-row items-stretch sm:items-center gap-xs"
        >
          <div className="flex-1 relative flex items-center">
            <Search className="w-4 h-4 text-on-surface-muted absolute left-4" strokeWidth={1.5} aria-hidden="true" />
            <input
              type="text"
              placeholder={searchPlaceholder}
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full bg-transparent pl-11 pr-3 py-2.5 border-none focus:ring-0 focus:outline-none text-[14px] text-on-surface placeholder:text-on-surface-muted/70"
            />
          </div>
          <button
            type="submit"
            className="rounded-xl sm:rounded-full bg-primary text-on-primary px-xl py-2.5 sm:py-3 font-label text-[12px] sm:text-[13px] font-semibold tracking-wide uppercase hover:bg-primary-hover transition-colors duration-150 shrink-0 active:scale-[0.99]"
          >
            {searchButtonLabel}
          </button>
        </form>
      </div>
    </>
  );
}
