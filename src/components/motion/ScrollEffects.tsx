import { useEffect, useRef, useState, type ReactNode } from 'react';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';

export function ScrollProgressBar() {
  return null;
}

/**
 * Thursina-inspired SplitText character-by-character ripple (.text-anime-style-3),
 * accelerated with Back.easeOut overshoot settle (~360ms per char, tight 9ms stagger).
 */
export function SplitTextReveal({
  text,
  as: Tag = 'h2',
  delay = 0,
  immediate = false,
  className = '',
}: {
  text: string;
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span' | 'div';
  delay?: number;
  immediate?: boolean;
  className?: string;
}) {
  const reducedMotion = usePrefersReducedMotion();
  const [visible, setVisible] = useState(immediate && delay === 0);
  const ref = useRef<HTMLElement>(null);
  const hasArabic = /[\u0600-\u06FF]/.test(text);

  useEffect(() => {
    if (reducedMotion) return;
    if (immediate) {
      if (delay === 0) {
        setVisible(true);
        return;
      }
      const timer = setTimeout(() => setVisible(true), Math.min(delay, 90));
      return () => clearTimeout(timer);
    }

    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          if (delay > 0) {
            setTimeout(() => setVisible(true), Math.min(delay, 90));
          } else {
            setVisible(true);
          }
          observer.unobserve(el);
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -12px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [delay, immediate, reducedMotion]);

  const isShown = reducedMotion || visible;

  if (reducedMotion || hasArabic) {
    return (
      <Tag
        ref={ref as React.RefObject<never>}
        className={`${className} transition-all duration-300`}
        style={{
          transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
          opacity: isShown ? 1 : 0,
          transform: isShown ? 'translate3d(0, 0, 0)' : 'translate3d(0, 18px, 0)',
        }}
      >
        {text}
      </Tag>
    );
  }

  const words = text.trim().split(/\s+/);
  let runningCharIndex = 0;

  return (
    <Tag
      ref={ref as React.RefObject<never>}
      aria-label={text}
      className={className}
      style={{ perspective: '400px' }}
    >
      {words.map((word, wIdx) => {
        const chars = Array.from(word);
        return (
          <span key={`${wIdx}-${word}`} aria-hidden="true" className="inline-block whitespace-nowrap">
            {chars.map((char, cIdx) => {
              const charDelay = Math.min(runningCharIndex * 9, 260);
              runningCharIndex += 1;
              return (
                <span
                  key={`${wIdx}-${cIdx}`}
                  className="inline-block will-change-transform"
                  style={{
                    transitionProperty: 'transform, opacity',
                    transitionDuration: '360ms',
                    transitionTimingFunction: 'cubic-bezier(0.34, 1.45, 0.64, 1)',
                    transitionDelay: isShown ? `${charDelay}ms` : '0ms',
                    opacity: isShown ? 1 : 0,
                    transform: isShown ? 'translate3d(0, 0, 0)' : 'translate3d(24px, 0, 0)',
                  }}
                >
                  {char}
                </span>
              );
            })}
            {wIdx < words.length - 1 && <span className="inline-block">&nbsp;</span>}
          </span>
        );
      })}
    </Tag>
  );
}

/**
 * Editorial entrance reveal for paragraphs, eyebrows, and CTA button groups.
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
  const cappedDelay = Math.min(Math.round(delay * 0.5), 90);
  const [visible, setVisible] = useState(immediate && cappedDelay === 0);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reducedMotion) return;
    if (immediate) {
      if (cappedDelay === 0) {
        setVisible(true);
        return;
      }
      const timer = setTimeout(() => setVisible(true), cappedDelay);
      return () => clearTimeout(timer);
    }

    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          if (cappedDelay > 0) {
            setTimeout(() => setVisible(true), cappedDelay);
          } else {
            setVisible(true);
          }
          observer.unobserve(el);
        }
      },
      { threshold: 0.05, rootMargin: '0px 0px -8px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [cappedDelay, immediate, reducedMotion]);

  const isShown = reducedMotion || visible;

  return (
    <div ref={ref} className={`overflow-hidden ${className}`}>
      <div
        className="transition-all duration-[260ms] will-change-transform"
        style={{
          transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
          transform: isShown ? 'translate3d(0, 0, 0)' : 'translate3d(0, 20px, 0)',
          opacity: isShown ? 1 : 0,
        }}
      >
        {children}
      </div>
    </div>
  );
}

/**
 * Thursina-exact two-layer counter-sliding curtain reveal (.reveal: outer -100% -> 0, inner +100% -> 0),
 * accelerated to 450ms Power2.out.
 */
export function CurtainReveal({
  children,
  delay = 0,
  className = '',
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const reducedMotion = usePrefersReducedMotion();
  const [visible, setVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const cappedDelay = Math.min(Math.round(delay * 0.5), 90);

  useEffect(() => {
    if (reducedMotion) return;

    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          if (cappedDelay > 0) {
            setTimeout(() => setVisible(true), cappedDelay);
          } else {
            setVisible(true);
          }
          observer.unobserve(el);
        }
      },
      { threshold: 0.06, rootMargin: '0px 0px -10px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [cappedDelay, reducedMotion]);

  const isShown = reducedMotion || visible;

  return (
    <div ref={ref} className={`overflow-hidden ${className}`}>
      <div
        className="w-full h-full overflow-hidden transition-transform duration-[450ms] will-change-transform"
        style={{
          transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
          transform: isShown ? 'translate3d(0%, 0, 0)' : 'translate3d(-101%, 0, 0)',
        }}
      >
        <div
          className="w-full h-full transition-transform duration-[450ms] will-change-transform"
          style={{
            transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
            transform: isShown ? 'translate3d(0%, 0, 0) scale(1)' : 'translate3d(101%, 0, 0) scale(1.12)',
          }}
        >
          {children}
        </div>
      </div>
    </div>
  );
}

/**
 * Clean editorial statement.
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
 * Lightweight GPU-only scroll parallax frame (no React re-renders during scroll).
 */
export function ParallaxFrame({
  children,
  speed = 0.08,
  scaleRange = 0.03,
  className = '',
}: {
  children: ReactNode;
  speed?: number;
  scaleRange?: number;
  className?: string;
}) {
  const reducedMotion = usePrefersReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reducedMotion || typeof window === 'undefined') return;
    if (window.innerWidth < 768) return;

    let rafId: number | null = null;

    const update = () => {
      rafId = null;
      const el = containerRef.current;
      const inner = innerRef.current;
      if (!el || !inner) return;

      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      if (rect.bottom < 0 || rect.top > vh) return;

      const centerProgress = (rect.top + rect.height * 0.5 - vh * 0.5) / vh;
      const offsetY = Math.max(-24, Math.min(24, centerProgress * speed * 220));
      const scale = 1 + scaleRange;

      inner.style.transform = `translate3d(0, ${offsetY.toFixed(1)}px, 0) scale(${scale})`;
    };

    const onScroll = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [reducedMotion, speed, scaleRange]);

  return (
    <div ref={containerRef} className={`overflow-hidden ${className}`}>
      <div ref={innerRef} className="w-full h-full will-change-transform transition-transform duration-100 ease-out">
        {children}
      </div>
    </div>
  );
}

/**
 * Snappy Bento fade-up reveal (240ms expo-out with tight 90ms stagger cap).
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
  const cappedDelay = Math.min(Math.round(delay * 0.5), 90);

  useEffect(() => {
    if (reducedMotion) return;

    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          if (cappedDelay > 0) {
            setTimeout(() => setVisible(true), cappedDelay);
          } else {
            setVisible(true);
          }
          observer.unobserve(el);
        }
      },
      { threshold: 0.04, rootMargin: '0px 0px -8px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [cappedDelay, reducedMotion]);

  const isShown = reducedMotion || visible;

  return (
    <div
      ref={ref}
      className={`transition-all duration-[240ms] will-change-transform ${className}`}
      style={{
        transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
        opacity: isShown ? 1 : 0,
        transform: isShown ? 'translate3d(0, 0, 0) scale(1)' : 'translate3d(0, 18px, 0) scale(0.98)',
      }}
    >
      {children}
    </div>
  );
}

/**
 * Bento Card with snappy 150ms hover elevation and subtle pointer-tracked gold sheen.
 */
export function BentoSpotlightCard({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  const cardRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--spot-x', `${e.clientX - rect.left}px`);
    el.style.setProperty('--spot-y', `${e.clientY - rect.top}px`);
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      className={`group/spot relative overflow-hidden transition-all duration-150 ${className}`}
      style={{ transitionTimingFunction: 'cubic-bezier(0.25, 0.1, 0.25, 1)' }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 group-hover/spot:opacity-100 transition-opacity duration-150"
        style={{
          background:
            'radial-gradient(280px circle at var(--spot-x, 50%) var(--spot-y, 50%), rgba(197, 160, 71, 0.10), transparent 70%)',
        }}
      />
      {children}
    </div>
  );
}

function parseCounterParts(raw: string): {
  prefix: string;
  target: number;
  decimals: number;
  useIndonesianDots: boolean;
  suffix: string;
} | null {
  const trimmed = raw.trim();
  const idDotThousands = /^([^\d]*)(\d{1,3}(?:\.\d{3})+)(.*)$/.exec(trimmed);
  if (idDotThousands) {
    const numeric = Number(idDotThousands[2].replace(/\./g, ''));
    if (!Number.isNaN(numeric)) {
      return {
        prefix: idDotThousands[1],
        target: numeric,
        decimals: 0,
        useIndonesianDots: true,
        suffix: idDotThousands[3],
      };
    }
  }

  const standard = /^([^\d]*)(\d+(?:\.\d+)?)(.*)$/.exec(trimmed);
  if (!standard) return null;

  const target = Number(standard[2]);
  if (Number.isNaN(target)) return null;
  const decimalPart = standard[2].split('.')[1];

  return {
    prefix: standard[1],
    target,
    decimals: decimalPart ? decimalPart.length : 0,
    useIndonesianDots: false,
    suffix: standard[3],
  };
}

/**
 * Snappy Thursina-style CounterUp (520ms expo-out) triggered once on viewport entry.
 */
export function AnimatedCounter({ value }: { value: string }) {
  const reducedMotion = usePrefersReducedMotion();
  const [display, setDisplay] = useState(value);
  const ref = useRef<HTMLSpanElement>(null);
  const hasAnimatedRef = useRef(false);

  useEffect(() => {
    setDisplay(value);
    hasAnimatedRef.current = false;
  }, [value]);

  useEffect(() => {
    if (reducedMotion || typeof window === 'undefined') return;
    const parsed = parseCounterParts(value);
    if (!parsed || parsed.target <= 0) return;

    const el = ref.current;
    if (!el) return;

    let rafId: number | null = null;
    const duration = 520;

    const runCountUp = () => {
      if (hasAnimatedRef.current) return;
      hasAnimatedRef.current = true;
      const start = performance.now();

      const step = (now: number) => {
        const elapsed = now - start;
        const progress = Math.min(elapsed / duration, 1);
        const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
        const current = parsed.target * eased;

        let formatted: string;
        if (parsed.useIndonesianDots) {
          formatted = Math.round(current).toLocaleString('id-ID');
        } else if (parsed.decimals > 0) {
          formatted = current.toFixed(parsed.decimals);
        } else {
          formatted = String(Math.round(current));
        }

        setDisplay(`${parsed.prefix}${formatted}${parsed.suffix}`);

        if (progress < 1) {
          rafId = window.requestAnimationFrame(step);
        } else {
          setDisplay(value);
        }
      };

      rafId = window.requestAnimationFrame(step);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          runCountUp();
          observer.unobserve(el);
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [value, reducedMotion]);

  return (
    <span ref={ref} className="tabular-nums">
      {display}
    </span>
  );
}
