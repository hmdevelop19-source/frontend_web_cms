import { useEffect, useState } from 'react';
import { useIsFetching } from '@tanstack/react-query';
import { useSettingsStore } from '../../store/settingsStore';
import { getImageUrl } from '../../lib/utils';

const SEEDED_NAMES = ['CMS Pesantren Modern', 'Pesantren Modern Digital', 'Portal Pesantren'];
const SEEDED_TAGLINES = ['Membangun Generasi Madani', 'Mencetak Generasi Qurani di Era Digital'];

function PreloaderEmblem({ logoUrl, brandName }: { logoUrl?: string; brandName: string }) {
  if (logoUrl) {
    return (
      <img
        src={logoUrl}
        alt={brandName}
        className="w-12 h-12 object-contain brightness-0 invert"
      />
    );
  }

  return (
    <svg
      width={44}
      height={44}
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M18 3L5.5 7.5V16.8C5.5 24.6 10.8 31.4 18 33.5C25.2 31.4 30.5 24.6 30.5 16.8V7.5L18 3Z"
        fill="#073A2C"
      />
      <path
        d="M18 6.2L8.2 9.7V16.8C8.2 23.1 12.4 28.6 18 30.4C23.6 28.6 27.8 23.1 27.8 16.8V9.7L18 6.2Z"
        stroke="#C5A047"
        strokeWidth="1.2"
      />
      <path
        d="M18 11.2C16.2 13 14.2 14.2 13 14.6V22.4C14.8 21.8 16.6 22.3 18 23.4C19.4 22.3 21.2 21.8 23 22.4V14.6C21.8 14.2 19.8 13 18 11.2Z"
        stroke="#FFFFFF"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      <line x1="18" y1="12.5" x2="18" y2="23.2" stroke="#C5A047" strokeWidth="1.2" />
    </svg>
  );
}

/**
 * Branded Panyeppen Preloader (Thursina-inspired spinning gold ring around emblem).
 * Used both as Suspense fallback and adaptive initial portal preloader.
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
  const logoUrl = settings?.site_logo ? getImageUrl(settings.site_logo) : undefined;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Memuat portal pesantren"
      className={`fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#073A2C] text-white transition-all duration-300 ease-out ${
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
          <div className="w-16 h-16 rounded-2xl bg-white/8 backdrop-blur-md border border-white/15 flex items-center justify-center shadow-[0_12px_32px_rgba(0,0,0,0.28)]">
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
 * Stays visible while initial API queries or hero assets are still loading,
 * dismisses immediately once ready (no artificial delay), and guarantees exit within 3.2s.
 */
export function AdaptiveInitialPreloader() {
  const isFetching = useIsFetching();
  const [minGracePassed, setMinGracePassed] = useState(false);
  const [heroImageReady, setHeroImageReady] = useState(false);
  const [forceReady, setForceReady] = useState(false);
  const [fadingOut, setFadingOut] = useState(false);
  const [unmounted, setUnmounted] = useState(false);

  // Allow React Query hooks in child route to register + minimum 160ms visual smoothness
  useEffect(() => {
    const graceTimer = window.setTimeout(() => setMinGracePassed(true), 160);
    const safetyTimer = window.setTimeout(() => setForceReady(true), 3200);
    return () => {
      window.clearTimeout(graceTimer);
      window.clearTimeout(safetyTimer);
    };
  }, []);

  // Preload aerial hero poster + warm up ambient video header so video starts immediately
  useEffect(() => {
    let cancelled = false;
    const img = new Image();
    img.src = '/hero-poster.jpg';
    if (img.complete) {
      setHeroImageReady(true);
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
      vid.src = '';
    };
  }, []);

  const isReady = forceReady || (minGracePassed && heroImageReady && isFetching === 0);

  useEffect(() => {
    if (!isReady || fadingOut) return;
    setFadingOut(true);
    const unmountTimer = window.setTimeout(() => setUnmounted(true), 320);
    return () => window.clearTimeout(unmountTimer);
  }, [isReady, fadingOut]);

  if (unmounted) return null;

  const statusText = !heroImageReady
    ? 'Memuat Visual Kampus...'
    : isFetching > 0
    ? 'Menyelaraskan Data Portal...'
    : 'Siap Digunakan';

  return <PageLoader fadingOut={fadingOut} statusText={statusText} />;
}
