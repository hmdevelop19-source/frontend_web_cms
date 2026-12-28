import type { ReactNode } from 'react';
import Breadcrumbs from '../Breadcrumbs';
import { TextMaskReveal } from '../motion/ScrollEffects';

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
    <section className="bg-surface-canvas border-b border-outline-subtle pt-xl sm:pt-2xl pb-xl sm:pb-2xl">
      <div className="max-w-[1200px] mx-auto px-md sm:px-xl">
        {breadcrumbs && breadcrumbs.length > 0 && <Breadcrumbs items={breadcrumbs} />}

        <div
          className={`flex flex-col gap-md ${
            isCentered ? 'items-center text-center max-w-[780px] mx-auto' : 'items-start text-left max-w-[780px]'
          }`}
        >
          <TextMaskReveal immediate delay={0}>
            <span className="inline-flex items-center gap-xs rounded-full bg-primary-tint border border-primary-border text-on-primary-tint px-md py-xs font-label text-[12px] font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-primary" aria-hidden="true" />
              <span>{eyebrow}</span>
            </span>
          </TextMaskReveal>

          <TextMaskReveal immediate delay={60}>
            <h1 className="font-display text-[30px] leading-[36px] tracking-[-0.03em] sm:text-[42px] sm:leading-[48px] font-semibold text-on-surface text-balance">
              {title}
            </h1>
          </TextMaskReveal>

          {subtitle && (
            <TextMaskReveal immediate delay={120}>
              <p className="font-body text-[15px] leading-[23px] sm:text-[17px] sm:leading-[26px] text-on-surface-muted text-pretty">
                {subtitle}
              </p>
            </TextMaskReveal>
          )}

          {children && <div className="w-full pt-sm">{children}</div>}
        </div>
      </div>
    </section>
  );
}
