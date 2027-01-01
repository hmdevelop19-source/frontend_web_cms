import { Search } from 'lucide-react';
import type { FormEvent } from 'react';
import { SplitTextReveal, TextMaskReveal } from '../motion/ScrollEffects';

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
    <div className="px-3 sm:px-6 pt-3 sm:pt-5 bg-surface">
      <section className="relative rounded-[24px] sm:rounded-[34px] bg-primary text-white pt-24 sm:pt-28 pb-16 sm:pb-20 px-md sm:px-xl overflow-hidden shadow-[0_24px_60px_-24px_rgba(11,79,60,0.35)]">
        <img
          src="/hero-panyeppen.jpg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-20 mix-blend-luminosity"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-primary-night/75 via-primary/85 to-primary-night/95"
        />
        <div className="relative z-10 max-w-[780px] mx-auto flex flex-col items-center text-center gap-md">
          <TextMaskReveal immediate delay={0}>
            <span className="inline-flex items-center gap-xs font-label text-[12px] sm:text-[13px] font-bold tracking-[0.14em] uppercase text-champagne-gold">
              {eyebrow}
            </span>
          </TextMaskReveal>

          <SplitTextReveal
            as="h1"
            text={title}
            immediate
            delay={40}
            className="font-display text-[32px] leading-[38px] sm:text-[46px] sm:leading-[52px] tracking-[-0.03em] font-extrabold text-white text-balance"
          />

          <TextMaskReveal immediate delay={100}>
            <p className="font-body text-[14px] sm:text-[16px] leading-[22px] sm:leading-[26px] text-white/80 max-w-xl text-pretty">
              {subtitle}
            </p>
          </TextMaskReveal>
        </div>
      </section>

      <div className="max-w-[780px] w-full mx-auto px-md sm:px-xl -mt-7 relative z-20">
        <form
          onSubmit={onSearchSubmit}
          className="bg-surface p-1.5 sm:p-2 rounded-2xl border border-outline-subtle shadow-[0_16px_40px_-12px_rgba(11,79,60,0.18)] flex flex-col sm:flex-row items-stretch sm:items-center gap-xs"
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
            className="btn-thursina rounded-xl bg-champagne-gold text-primary-deep px-xl py-2.5 sm:py-3 font-label text-[12px] sm:text-[13px] font-bold tracking-wide uppercase shrink-0"
          >
            {searchButtonLabel}
          </button>
        </form>
      </div>
    </div>
  );
}
