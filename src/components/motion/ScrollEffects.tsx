import { useEffect, useRef, useState, type ReactNode } from 'react';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';

export function ScrollProgressBar() {
  return null;
}

/**
 * Quiet editorial entrance reveal (12px fade-up, 350ms Apple surface-enter timing).
 */
export function TextMaskReveal({
  children,
  delay = 0,
  immediate = false,
  className = '',
}: {
  children: ReactNode;
  delay?: number;
  immediate?: boolean;
  className?: string;
}) {
  const reducedMotion = usePrefersReducedMotion();
  const [visible, setVisible] = useState(immediate && delay === 0);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reducedMotion) return;
    if (immediate) {
      const timer = setTimeout(() => setVisible(true), Math.min(delay, 120));
      return () => clearTimeout(timer);
    }

    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.unobserve(el);
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [delay, immediate, reducedMotion]);

  const isShown = reducedMotion || visible;

  return (
    <div
      ref={ref}
      className={`transition-all duration-300 ${className}`}
      style={{
        transitionTimingFunction: 'cubic-bezier(0.2, 0, 0, 1)',
        transform: isShown ? 'translate3d(0, 0, 0)' : 'translate3d(0, 10px, 0)',
        opacity: isShown ? 1 : 0,
      }}
    >
      {children}
    </div>
  );
}

/**
 * Clean editorial statement (subtle opacity reveal without heavy scroll scrubbing).
 */
export function ScrollGradientText({
  text,
  accentText,
  className = '',
}: {
  text: string;
  accentText?: string;
  className?: string;
}) {
  return (
    <div className={className}>
      <span className="text-on-surface">{text}</span>
      {accentText && (
        <>
          {' '}
          <span className="text-primary">{accentText}</span>
        </>
      )}
    </div>
  );
}

/**
 * Clean frame container without heavy parallax motion.
 */
export function ParallaxFrame({
  children,
  className = '',
}: {
  children: ReactNode;
  speed?: number;
  scaleRange?: number;
  className?: string;
}) {
  return <div className={className}>{children}</div>;
}

/**
 * Quiet Bento fade-up reveal (14px, 350ms Apple surface-enter timing).
 */
export function BentoReveal({
  children,
  delay = 0,
  className = '',
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const [visible, setVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (reducedMotion) return;

    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setTimeout(() => setVisible(true), Math.min(delay, 160));
          observer.unobserve(el);
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [delay, reducedMotion]);

  const isShown = reducedMotion || visible;

  return (
    <div
      ref={ref}
      className={`transition-all duration-300 ${className}`}
      style={{
        transitionTimingFunction: 'cubic-bezier(0.2, 0, 0, 1)',
        opacity: isShown ? 1 : 0,
        transform: isShown ? 'translate3d(0, 0, 0)' : 'translate3d(0, 14px, 0)',
      }}
    >
      {children}
    </div>
  );
}

/**
 * Clean Bento Card with subtle 150ms hover state transition (no scale bounce or cursor spotlight).
 */
export function BentoSpotlightCard({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`relative overflow-hidden transition-colors duration-150 ${className}`}
      style={{ transitionTimingFunction: 'cubic-bezier(0.25, 0.1, 0.25, 1)' }}
    >
      {children}
    </div>
  );
}

/**
 * Clean Tabular Numeral display for statistics strip (instant without count-up distraction).
 */
export function AnimatedCounter({ value }: { value: string }) {
  return <span className="tabular-nums">{value}</span>;
}
