import type { ReactNode } from 'react';
import Breadcrumbs from '../Breadcrumbs';
import { SplitTextReveal, TextMaskReveal } from '../motion/ScrollEffects';

interface BreadcrumbItem {
  label: string;
  path?: string;
}

interface EditorialPageHeaderProps {
  eyebrow: string;
  title: string;
  subtitle?: string;
  breadcrumbs?: BreadcrumbItem[];
  align?: 'center' | 'left';
  children?: ReactNode;
}

export default function EditorialPageHeader({
  eyebrow,
  title,
  subtitle,
  breadcrumbs,
  align = 'center',
  children,
}: EditorialPageHeaderProps) {
  const isCentered = align === 'center';

  return (
    <div className="px-3 sm:px-6 pt-3 sm:pt-5 bg-surface">
      <section className="relative rounded-[24px] sm:rounded-[34px] bg-primary text-white overflow-hidden pt-24 sm:pt-28 pb-12 sm:pb-16 shadow-[0_24px_60px_-24px_rgba(11,79,60,0.35)]">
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

        <div className="relative z-10 max-w-[1200px] mx-auto px-md sm:px-xl">
          <div
            className={`flex flex-col gap-md ${
              isCentered ? 'items-center text-center max-w-[780px] mx-auto' : 'items-start text-left max-w-[780px]'
            }`}
          >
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
              className="font-display text-[32px] leading-[38px] tracking-[-0.03em] sm:text-[46px] sm:leading-[52px] font-extrabold text-white text-balance"
            />

            {breadcrumbs && breadcrumbs.length > 0 && (
              <Breadcrumbs items={breadcrumbs} variant="light" className="!mb-0" />
            )}

            {subtitle && (
              <TextMaskReveal immediate delay={120}>
                <p className="font-body text-[14px] leading-[22px] sm:text-[16px] sm:leading-[26px] text-white/80 text-pretty max-w-[640px]">
                  {subtitle}
                </p>
              </TextMaskReveal>
            )}

            {children && <div className="w-full pt-sm">{children}</div>}
          </div>
        </div>
      </section>
    </div>
  );
}
