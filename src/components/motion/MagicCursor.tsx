import { useEffect, useRef, useState } from 'react';
import { Play } from 'lucide-react';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';

type CursorMode = 'default' | 'interactive' | 'play' | 'view' | 'drag';

/**
 * Lightweight GPU-accelerated custom cursor inspired by Thursina IIBS.
 * Runs only on fine-pointer desktop devices, uses translate3d, and pauses rAF when idle.
 */
export default function MagicCursor() {
  const reducedMotion = usePrefersReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [mode, setMode] = useState<CursorMode>('default');

  const dotRef = useRef<HTMLDivElement>(null);
  const badgeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reducedMotion || typeof window === 'undefined') return;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    const syncPointer = () => setEnabled(finePointer.matches);
    syncPointer();
    finePointer.addEventListener('change', syncPointer);
    return () => finePointer.removeEventListener('change', syncPointer);
  }, [reducedMotion]);

  useEffect(() => {
    if (!enabled) return;

    let mouseX = -100;
    let mouseY = -100;
    let dotX = -100;
    let dotY = -100;
    let badgeX = -100;
    let badgeY = -100;
    let rafId: number | null = null;
    let lastMode: CursorMode = 'default';

    const updateModeFromTarget = (target: EventTarget | null) => {
      if (!(target instanceof Element)) return;
      const customEl = target.closest<HTMLElement>('[data-cursor]');
      let nextMode: CursorMode = 'default';

      if (customEl) {
        const attr = customEl.getAttribute('data-cursor');
        if (attr === 'play' || attr === 'view' || attr === 'drag') {
          nextMode = attr;
        }
      } else if (target.closest('a, button, [role="button"], input, textarea, select')) {
        nextMode = 'interactive';
      }

      if (nextMode !== lastMode) {
        lastMode = nextMode;
        setMode(nextMode);
      }
    };

    const tick = () => {
      dotX += (mouseX - dotX) * 0.35;
      dotY += (mouseY - dotY) * 0.35;
      badgeX += (mouseX - badgeX) * 0.18;
      badgeY += (mouseY - badgeY) * 0.18;

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${dotX}px, ${dotY}px, 0)`;
      }
      if (badgeRef.current) {
        badgeRef.current.style.transform = `translate3d(${badgeX}px, ${badgeY}px, 0)`;
      }

      const settled =
        Math.abs(mouseX - badgeX) < 0.15 &&
        Math.abs(mouseY - badgeY) < 0.15 &&
        Math.abs(mouseX - dotX) < 0.15 &&
        Math.abs(mouseY - dotY) < 0.15;

      if (!settled) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    };

    const startTick = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const handleMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      setVisible((prev) => (prev ? prev : true));
      updateModeFromTarget(e.target);
      startTick();
    };

    const handleMouseLeave = () => {
      setVisible(false);
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [enabled]);

  if (!enabled) return null;

  const isPlay = mode === 'play';
  const isPill = mode === 'view' || mode === 'drag';
  const isInteractive = mode === 'interactive';

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[9999] overflow-hidden">
      {/* Outer ring / frosted contextual badge */}
      <div
        ref={badgeRef}
        className={`fixed top-0 left-0 -ml-7 -mt-7 w-14 h-14 flex items-center justify-center transition-opacity duration-200 will-change-transform ${
          visible ? 'opacity-100' : 'opacity-0'
        }`}
      >
        {isPlay ? (
          <div className="w-14 h-14 rounded-full bg-white/85 backdrop-blur-md border border-white/60 shadow-[0_12px_32px_rgba(7,58,44,0.28)] flex items-center justify-center text-[#073A2C] scale-100 transition-transform duration-200">
            <Play className="w-5 h-5 ml-0.5 fill-current" strokeWidth={1.75} />
          </div>
        ) : isPill ? (
          <div className="px-3.5 py-1.5 rounded-full bg-[#073A2C]/85 backdrop-blur-md border border-white/25 text-white font-display text-[11px] font-bold tracking-wide uppercase shadow-lg">
            {mode === 'drag' ? 'Geser' : 'Lihat'}
          </div>
        ) : (
          <div
            className={`rounded-full border transition-all duration-200 ${
              isInteractive
                ? 'w-10 h-10 border-champagne-gold/70 bg-champagne-gold/12'
                : 'w-7 h-7 border-champagne-gold/45 bg-transparent'
            }`}
          />
        )}
      </div>

      {/* Primary crisp Champagne Gold dot follower (hidden inside Play badge) */}
      <div
        ref={dotRef}
        className={`fixed top-0 left-0 -ml-1 -mt-1 w-2 h-2 rounded-full bg-champagne-gold shadow-[0_0_8px_rgba(197,160,71,0.55)] transition-opacity duration-150 will-change-transform ${
          visible && !isPlay && !isPill ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
}
