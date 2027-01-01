import { useEffect, useRef, useState } from 'react';
import { Play } from 'lucide-react';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';

type CursorMode = 'default' | 'interactive' | 'play' | 'view' | 'drag';

/**
 * Thursina-style single-dot MagicCursor (.cb-cursor):
 * Crisp champagne-gold follower that smoothly trails pointer movement,
 * scales down cleanly over links/buttons, pulses on click, and expands into
 * frosted glass contextual badges on [data-cursor="play|view|drag"].
 */
export default function MagicCursor() {
  const reducedMotion = usePrefersReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [mode, setMode] = useState<CursorMode>('default');

  const cursorRef = useRef<HTMLDivElement>(null);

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
    let posX = -100;
    let posY = -100;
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
      posX += (mouseX - posX) * 0.42;
      posY += (mouseY - posY) * 0.42;

      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate3d(${posX}px, ${posY}px, 0)`;
      }

      const settled = Math.abs(mouseX - posX) < 0.15 && Math.abs(mouseY - posY) < 0.15;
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
      setPressed(false);
    };

    const handleMouseDown = () => setPressed(true);
    const handleMouseUp = () => setPressed(false);

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('mousedown', handleMouseDown, { passive: true });
    window.addEventListener('mouseup', handleMouseUp, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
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
      <div
        ref={cursorRef}
        className={`fixed top-0 left-0 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center transition-opacity duration-150 will-change-transform ${
          visible ? 'opacity-100' : 'opacity-0'
        }`}
      >
        {isPlay ? (
          <div className="w-14 h-14 rounded-full bg-white/88 backdrop-blur-md border border-white/60 shadow-[0_12px_32px_rgba(7,58,44,0.28)] flex items-center justify-center text-primary-deep scale-100 transition-transform duration-150">
            <Play className="w-5 h-5 ml-0.5 fill-current" strokeWidth={1.75} />
          </div>
        ) : isPill ? (
          <div className="px-4 py-1.5 rounded-full bg-primary-deep/90 backdrop-blur-md border border-champagne-gold/40 text-white font-display text-[11px] font-bold tracking-wider uppercase shadow-lg transition-transform duration-150">
            {mode === 'drag' ? 'Geser' : 'Lihat'}
          </div>
        ) : (
          <div
            className={`rounded-full bg-champagne-gold shadow-[0_0_12px_rgba(197,160,71,0.5)] transition-all duration-150 ${
              pressed
                ? 'w-3.5 h-3.5 scale-125 opacity-95'
                : isInteractive
                ? 'w-2.5 h-2.5 scale-0 opacity-0'
                : 'w-2.5 h-2.5 scale-100 opacity-100'
            }`}
          />
        )}
      </div>
    </div>
  );
}
