import { useEffect, useState } from 'react';
import { useIsFetching } from '@tanstack/react-query';
import { useSettingsStore } from '../../store/settingsStore';
import { getImageUrl } from '../../lib/utils';

const SEEDED_NAMES = ['CMS Pesantren Modern', 'Pesantren Modern Digital', 'Portal Pesantren'];
const SEEDED_TAGLINES = ['Membangun Generasi Madani', 'Mencetak Generasi Qurani di Era Digital'];

function PreloaderEmblem({ logoUrl, brandName }: { logoUrl?: string; brandName: string }) {
  return (
    <img
      src={logoUrl || '/logo.png'}
      alt={brandName}
      className="w-12 h-12 object-contain"
    />
  );
}

/**
 * Branded Panyeppen Preloader (spinning Champagne Gold ring around site/default logo).
 * Wait durations and status text can be configured from Admin Settings.
 */
export default function PageLoader({
  fadingOut = false,
  statusText = 'Menyiapkan Portal...',
}: {
  fadingOut?: boolean;
  statusText?: string;
}) {
  const settings = useSettingsStore((s) => s.settings);

  const brandName =
    settings?.site_name && !SEEDED_NAMES.includes(settings.site_name)
      ? settings.site_name
      : 'PP. Miftahul Ulum Panyeppen';
  const brandTagline =
    settings?.site_tagline && !SEEDED_TAGLINES.includes(settings.site_tagline)
      ? settings.site_tagline
      : "Otak Amerika Berhati Ka'bah";
  const logoUrl = settings?.site_logo ? getImageUrl(settings.site_logo) : '/logo.png';

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Memuat portal pesantren"
      className={`fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-primary-deep text-white transition-all duration-300 ease-out ${
        fadingOut ? 'opacity-0 scale-[1.02] pointer-events-none' : 'opacity-100 scale-100'
      }`}
      style={{
        backgroundImage:
          'radial-gradient(circle at 50% 42%, rgba(11, 79, 60, 0.95) 0%, #062E23 65%, #041F17 100%)',
      }}
    >
      {/* Subtle blueprint dot texture */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage: 'radial-gradient(rgba(197, 160, 71, 0.28) 1px, transparent 1px)',
          backgroundSize: '26px 26px',
        }}
      />

      <div className="relative z-10 flex flex-col items-center text-center px-6">
        {/* Dual rotating Champagne Gold ring around emblem */}
        <div className="relative w-24 h-24 sm:w-28 sm:h-28 flex items-center justify-center">
          <div
            aria-hidden="true"
            className="absolute inset-0 rounded-full border-2 border-white/10 border-t-champagne-gold border-r-champagne-gold/60 animate-spin"
            style={{ animationDuration: '0.95s' }}
          />
          <div
            aria-hidden="true"
            className="absolute inset-2 rounded-full border border-champagne-gold/25 border-b-white/40 animate-spin"
            style={{ animationDuration: '1.6s', animationDirection: 'reverse' }}
          />
          <div className="w-16 h-16 rounded-2xl bg-white/95 border border-white/30 flex items-center justify-center shadow-[0_12px_32px_rgba(0,0,0,0.28)] p-1.5">
            <PreloaderEmblem logoUrl={logoUrl} brandName={brandName} />
          </div>
        </div>

        <h2 className="mt-6 font-display text-[17px] sm:text-[20px] font-extrabold tracking-[-0.02em] text-white">
          {brandName}
        </h2>
        <p className="mt-1 font-label text-[11px] sm:text-[12px] font-semibold tracking-[0.16em] uppercase text-champagne-gold">
          {brandTagline}
        </p>

        {/* Adaptive slim progress indicator */}
        <div className="mt-5 flex items-center gap-2 text-white/70 font-label text-[11px] font-medium">
          <span className="w-1.5 h-1.5 rounded-full bg-champagne-gold animate-pulse" aria-hidden="true" />
          <span>{statusText}</span>
        </div>
      </div>
    </div>
  );
}

/**
 * Adaptive initial portal preloader:
 * Respects Admin Settings (`preloader_enabled`, `preloader_min_ms`, `preloader_max_ms`, `preloader_text`),
 * stays visible during initial queries/assets, and guarantees exit within max wait time.
 */
export function AdaptiveInitialPreloader() {
  const isFetching = useIsFetching();
  const settings = useSettingsStore((s) => s.settings);

  const isEnabled = settings?.preloader_enabled !== 'false';
  const parsedMin = Number(settings?.preloader_min_ms);
  const parsedMax = Number(settings?.preloader_max_ms);
  const minWaitMs = Number.isFinite(parsedMin) ? Math.min(15000, Math.max(0, parsedMin)) : 400;
  const maxWaitMs = Number.isFinite(parsedMax)
    ? Math.max(minWaitMs, Math.min(30000, Math.max(500, parsedMax)))
    : Math.max(minWaitMs, 3200);

  const [minGracePassed, setMinGracePassed] = useState(minWaitMs === 0);
  const [heroImageReady, setHeroImageReady] = useState(false);
  const [forceReady, setForceReady] = useState(false);
  const [unmounted, setUnmounted] = useState(false);

  useEffect(() => {
    if (!isEnabled) return;
    const graceTimer = window.setTimeout(() => setMinGracePassed(true), minWaitMs);
    const safetyTimer = window.setTimeout(() => setForceReady(true), maxWaitMs);
    return () => {
      window.clearTimeout(graceTimer);
      window.clearTimeout(safetyTimer);
    };
  }, [isEnabled, minWaitMs, maxWaitMs]);

  useEffect(() => {
    if (!isEnabled) return;
    let cancelled = false;
    let completeTimer: number | undefined;
    const img = new Image();
    img.src = '/hero-poster.jpg';

    if (img.complete) {
      completeTimer = window.setTimeout(() => {
        if (!cancelled) setHeroImageReady(true);
      }, 0);
    } else {
      img.onload = () => {
        if (!cancelled) setHeroImageReady(true);
      };
      img.onerror = () => {
        if (!cancelled) setHeroImageReady(true);
      };
    }

    const vid = document.createElement('video');
    vid.preload = 'auto';
    vid.muted = true;
    vid.src = '/hero-ambient.mp4';

    return () => {
      cancelled = true;
      if (completeTimer !== undefined) window.clearTimeout(completeTimer);
      vid.src = '';
    };
  }, [isEnabled]);

  const isReady = forceReady || (minGracePassed && heroImageReady && isFetching === 0);

  useEffect(() => {
    if (!isEnabled || !isReady) return;
    const unmountTimer = window.setTimeout(() => setUnmounted(true), 320);
    return () => window.clearTimeout(unmountTimer);
  }, [isEnabled, isReady]);

  if (!isEnabled || unmounted) return null;

  const customStatus = settings?.preloader_text?.trim();
  const statusText = customStatus
    ? customStatus
    : !heroImageReady
    ? 'Memuat Visual Kampus...'
    : isFetching > 0
    ? 'Menyelaraskan Data Portal...'
    : 'Siap Digunakan';

  return <PageLoader fadingOut={isReady} statusText={statusText} />;
}
