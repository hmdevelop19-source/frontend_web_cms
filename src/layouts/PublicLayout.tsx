import { useState, useEffect } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { useSettingsStore } from '../store/settingsStore';
import { getImageUrl } from '../lib/utils';
import { useSeoMeta } from '../hooks/useSeoMeta';
import {
  Globe, Send, Mail, Phone, MapPin,
  ArrowRight, Menu as MenuIcon, Search, X as CloseIcon, Calendar, Megaphone, Newspaper, AlertCircle, ChevronDown
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import api from '../lib/api';
import type { Menu } from '../types';
import ErrorBoundary from '../components/ErrorBoundary';
import MagicCursor from '../components/motion/MagicCursor';
import { AdaptiveInitialPreloader } from '../components/ui/PageLoader';

const DEFAULT_PUBLIC_MENUS: Menu[] = [
  {
    id: -1,
    label: 'Tentang Kami',
    url: '/profil',
    order: 1,
    is_active: true,
    children: [
      { id: -11, label: 'Profil Lembaga', url: '/profil', order: 1, is_active: true },
      { id: -12, label: 'Silsilah Pengasuh', url: '/silsilah-pengasuh', order: 2, is_active: true },
      { id: -13, label: 'Fasilitas Pesantren', url: '/fasilitas', order: 3, is_active: true },
    ],
  },
  {
    id: -2,
    label: 'Publikasi',
    url: '/publikasi',
    order: 2,
    is_active: true,
    children: [
      { id: -21, label: 'Warta & Berita', url: '/berita', order: 1, is_active: true },
      { id: -22, label: 'Pengumuman', url: '/pengumuman', order: 2, is_active: true },
      { id: -23, label: 'Kalender Agenda', url: '/agenda', order: 3, is_active: true },
    ],
  },
  { id: -3, label: 'Galeri', url: '/galeri', order: 3, is_active: true },
  { id: -4, label: 'Kontak', url: '/kontak', order: 4, is_active: true },
];

const SEEDED_PLACEHOLDER_NAMES = ['CMS Pesantren Modern', 'Pesantren Modern Digital', 'Portal Pesantren'];
const SEEDED_PLACEHOLDER_TAGLINES = ['Membangun Generasi Madani', 'Mencetak Generasi Qurani di Era Digital'];
const SEEDED_PLACEHOLDER_EMAILS = ['info@pesantren.ac.id', 'info@lembaga.ac.id'];
const SEEDED_PLACEHOLDER_PHONES = ['+62 812 3456 789', '0812-3456-7890', '081234567890'];
const SEEDED_PLACEHOLDER_ADDRESSES = ['Jl. Pendidikan No. 123, Pamekasan, Jawa Timur', 'Jl. PP. Miftahul Ulum Bettet Pamekasan, Jawa Timur'];

function PanyeppenEmblem({ size = 36 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0"
    >
      <path
        d="M18 3L5.5 7.5V16.8C5.5 24.6 10.8 31.4 18 33.5C25.2 31.4 30.5 24.6 30.5 16.8V7.5L18 3Z"
        fill="#0B4F3C"
      />
      <path
        d="M18 6.2L8.2 9.7V16.8C8.2 23.1 12.4 28.6 18 30.4C23.6 28.6 27.8 23.1 27.8 16.8V9.7L18 6.2Z"
        stroke="#C5A047"
        strokeWidth="1"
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

function InstagramIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

function YoutubeIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
      <path d="m10 15 5-3-5-3v6z" />
    </svg>
  );
}

interface SearchItem {
  id: number;
  title: string;
  slug: string;
  content?: string;
}

interface SearchResults {
  posts: SearchItem[];
  agendas: SearchItem[];
  announcements: SearchItem[];
}

export default function PublicLayout() {
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResults | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const { settings, fetchSettings } = useSettingsStore();
  const [activeDropdown, setActiveDropdown] = useState<number | null>(null);

  const { data: fetchedMenus = [] } = useQuery<Menu[]>({
    queryKey: ['public-menus'],
    queryFn: async () => {
      const response = await api.get('/public/menus');
      return response.data;
    },
  });

  const menus = fetchedMenus.length > 0 ? fetchedMenus : DEFAULT_PUBLIC_MENUS;

  const brandName =
    settings?.site_name && !SEEDED_PLACEHOLDER_NAMES.includes(settings.site_name)
      ? settings.site_name
      : 'PP. Miftahul Ulum Panyeppen';
  const brandTagline =
    settings?.site_tagline && !SEEDED_PLACEHOLDER_TAGLINES.includes(settings.site_tagline)
      ? settings.site_tagline
      : "Otak Amerika Berhati Ka'bah";
  const brandDescription =
    settings?.site_description ||
    'Pusat keunggulan pendidikan Islam yang mengintegrasikan nilai-nilai kepesantrenan dengan kemajuan teknologi modern untuk masa depan yang lebih baik.';
  const contactAddress =
    settings?.site_address && !SEEDED_PLACEHOLDER_ADDRESSES.includes(settings.site_address)
      ? settings.site_address
      : 'Jl. Raya Palengaan KM. 11';
  const contactEmail =
    settings?.contact_email && !SEEDED_PLACEHOLDER_EMAILS.includes(settings.contact_email)
      ? settings.contact_email
      : 'mediapanyeppen@gmail.com';
  const contactPhone =
    settings?.contact_phone && !SEEDED_PLACEHOLDER_PHONES.includes(settings.contact_phone)
      ? settings.contact_phone
      : '+6281232060353';

  useSeoMeta({
    title: brandName,
    description: brandDescription,
    image: settings?.site_logo,
    keywords: 'pesantren, panyeppen, miftahul ulum, pendidikan islam, portal santri',
    siteName: brandName,
  });

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 12);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  useEffect(() => {
    setIsMobileMenuOpen(false);
    setActiveDropdown(null);
  }, [location.pathname]);

  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults(null);
      return;
    }

    const delayDebounceFn = setTimeout(async () => {
      setIsSearching(true);
      try {
        const response = await fetch(
          `${import.meta.env.VITE_API_BASE_URL}/api/public/search?q=${encodeURIComponent(searchQuery)}`
        );
        const data = await response.json();
        setSearchResults(data);
      } catch (error) {
        console.error('Search error:', error);
      } finally {
        setIsSearching(false);
      }
    }, 400);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery]);

  useEffect(() => {
    if (isSearchOpen || isMobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
      if (!isSearchOpen) setSearchQuery('');
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isSearchOpen, isMobileMenuOpen]);

  useEffect(() => {
    if (location.pathname === '/') {
      document.title = `${brandName} — Beranda`;
    }
    if (settings?.site_favicon) {
      let link = document.querySelector("link[rel*='icon']") as HTMLLinkElement;
      if (!link) {
        link = document.createElement('link');
        link.rel = 'icon';
        document.getElementsByTagName('head')[0].appendChild(link);
      }
      link.href = getImageUrl(settings.site_favicon);
    }
  }, [brandName, settings?.site_favicon, location.pathname]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
      if (e.key === 'Escape') {
        setIsSearchOpen(false);
        setIsMobileMenuOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const HERO_BANNER_PATHS = new Set([
    '/',
    '/profil',
    '/silsilah-pengasuh',
    '/fasilitas',
    '/galeri',
    '/agenda',
    '/pengumuman',
    '/kontak',
    '/publikasi',
    '/news-pesantren',
    '/berita',
    '/artikel',
    '/kajian',
  ]);
  const hasHeroBanner =
    HERO_BANNER_PATHS.has(location.pathname) ||
    location.pathname.startsWith('/berita/') ||
    location.pathname.startsWith('/news-pesantren/') ||
    location.pathname.startsWith('/artikel/') ||
    location.pathname.startsWith('/profil/');
  const isTransparentHeroNav = hasHeroBanner && !isScrolled;

  const isRouteActive = (path: string, hasChildren = false) => {
    if (path === '/') {
      return !hasChildren && location.pathname === '/';
    }
    if (path !== '#' && path !== '') {
      return location.pathname.startsWith(path);
    }
    return false;
  };

  const ctaLabel =
    settings?.header_button_label && settings.header_button_label !== 'Portal Admin'
      ? settings.header_button_label
      : 'Daftar';
  const ctaUrl = settings?.header_button_url || '/kontak';

  return (
    <div className="flex flex-col min-h-screen font-body bg-surface text-on-surface">
      <AdaptiveInitialPreloader />
      <MagicCursor />
      {/* 1. Unified Transparent-Over-Hero -> Solid Deep Emerald Sticky Navbar */}
      <header
        className={`z-50 transition-all duration-200 ${
          isTransparentHeroNav
            ? 'fixed top-3 sm:top-5 inset-x-0 px-5 sm:px-10'
            : hasHeroBanner
            ? 'header-sticky-enter fixed top-0 inset-x-0 bg-[#0B4F3C]/95 backdrop-blur-xl border-b border-white/10 shadow-[0_10px_30px_-10px_rgba(7,58,44,0.4)]'
            : 'sticky top-0 inset-x-0 bg-[#0B4F3C]/95 backdrop-blur-xl border-b border-white/10 shadow-[0_10px_30px_-10px_rgba(7,58,44,0.35)]'
        }`}
      >
        <div
          className={`max-w-[1260px] mx-auto flex items-center justify-between gap-md lg:gap-lg transition-all duration-200 ${
            isTransparentHeroNav
              ? 'px-3 sm:px-6 h-16 sm:h-[74px] border-b border-white/20'
              : 'px-md sm:px-xl h-16 sm:h-[70px]'
          }`}
        >
          {/* Brand Identity */}
          <Link
            to="/"
            className="flex items-center gap-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne-gold/40 rounded-sm group min-w-0"
          >
            {settings?.header_logo_style === 'landscape' && settings?.site_logo_landscape ? (
              <img
                src={getImageUrl(settings.site_logo_landscape)}
                alt={brandName}
                className="h-9 sm:h-10 w-auto object-contain transition-transform duration-300 group-hover:scale-[1.02] brightness-0 invert"
              />
            ) : (
              <>
                {settings?.site_logo ? (
                  <img
                    src={getImageUrl(settings.site_logo)}
                    alt={brandName}
                    className="w-9 h-9 object-contain shrink-0 rounded-lg bg-white/10 p-0.5"
                  />
                ) : (
                  <PanyeppenEmblem size={36} />
                )}
                <div className="flex flex-col min-w-0">
                  <span className="font-display text-[14px] sm:text-[16px] font-bold tracking-[-0.01em] text-white leading-tight truncate">
                    {brandName}
                  </span>
                  <span className="font-label text-[11px] font-medium text-champagne-gold leading-tight truncate">
                    {brandTagline}
                  </span>
                </div>
              </>
            )}
          </Link>

          {/* Center Single-Line Desktop Navigation */}
          <nav aria-label="Navigasi Utama" className="hidden lg:flex items-center gap-lg xl:gap-xl">
            <Link
              to="/"
              className={`relative py-sm font-label text-[13px] font-semibold transition-colors duration-150 flex flex-col items-center ${
                isRouteActive('/') ? 'text-champagne-gold' : 'text-white/90 hover:text-champagne-gold'
              }`}
            >
              <span>Beranda</span>
              {isRouteActive('/') && (
                <span className="absolute bottom-0 w-1.5 h-1.5 rounded-full bg-champagne-gold" aria-hidden="true" />
              )}
            </Link>

            {menus.map((item) => {
              const hasChildren = Boolean(item.children && item.children.length > 0);
              const active = isRouteActive(item.url, hasChildren);

              return (
                <div
                  key={item.id}
                  className="relative"
                  onMouseEnter={() => hasChildren && setActiveDropdown(item.id)}
                  onMouseLeave={() => setActiveDropdown(null)}
                >
                  <Link
                    to={item.url}
                    className={`relative inline-flex items-center gap-1 py-sm font-label text-[13px] font-semibold transition-colors duration-150 ${
                      active ? 'text-champagne-gold' : 'text-white/90 hover:text-champagne-gold'
                    }`}
                  >
                    <span>{item.label}</span>
                    {hasChildren && (
                      <ChevronDown
                        className={`w-3.5 h-3.5 transition-transform duration-200 ${
                          activeDropdown === item.id ? 'rotate-180' : ''
                        }`}
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                    )}
                    {active && (
                      <span
                        className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-champagne-gold"
                        aria-hidden="true"
                      />
                    )}
                  </Link>

                  {hasChildren && (
                    <div
                      className={`absolute top-full left-1/2 -translate-x-1/2 pt-3 transition-all duration-150 origin-top ${
                        activeDropdown === item.id
                          ? 'opacity-100 scale-100 translate-y-0 pointer-events-auto'
                          : 'opacity-0 scale-95 -translate-y-1 pointer-events-none'
                      }`}
                    >
                      <div className="bg-[#E6C770] rounded-2xl shadow-[0_24px_50px_-12px_rgba(7,58,44,0.32)] border border-[#C5A047] p-2 min-w-[230px]">
                        {item.children!.map((child) => (
                          <Link
                            key={child.id}
                            to={child.url}
                            className="flex items-center justify-between px-3.5 py-2.5 rounded-xl text-[13px] font-semibold text-[#073A2C] hover:bg-[#073A2C]/10 transition-colors duration-150 group/item"
                          >
                            <span>{child.label}</span>
                            <ArrowRight
                              className="w-3.5 h-3.5 text-[#073A2C] opacity-0 -translate-x-1 group-hover/item:opacity-100 group-hover/item:translate-x-0 transition-all duration-150"
                              strokeWidth={2}
                            />
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-xs sm:gap-sm shrink-0">
            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              aria-label="Cari informasi"
              className="inline-flex items-center justify-center w-9 h-9 rounded-full text-white hover:bg-white/12 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne-gold/40 transition-colors duration-150 active:scale-95"
            >
              <Search className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
            </button>

            {ctaUrl.startsWith('http') ? (
              <a
                href={ctaUrl}
                target="_blank"
                rel="noreferrer"
                className="btn-thursina hidden sm:inline-flex items-center justify-center gap-1.5 rounded-xl bg-champagne-gold text-[#073A2C] px-lg py-2 font-label text-[13px] font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne-gold/40"
              >
                <span>{ctaLabel}</span>
                <ArrowRight className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />
              </a>
            ) : (
              <Link
                to={ctaUrl}
                className="btn-thursina hidden sm:inline-flex items-center justify-center gap-1.5 rounded-xl bg-champagne-gold text-[#073A2C] px-lg py-2 font-label text-[13px] font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne-gold/40"
              >
                <span>{ctaLabel}</span>
                <ArrowRight className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />
              </Link>
            )}

            {/* Mobile Hamburger Trigger */}
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-label={isMobileMenuOpen ? 'Tutup menu' : 'Buka menu'}
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-xl bg-champagne-gold text-[#073A2C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne-gold/40 transition-transform duration-150 active:scale-95"
            >
              {isMobileMenuOpen ? (
                <CloseIcon className="w-4.5 h-4.5" strokeWidth={2} />
              ) : (
                <MenuIcon className="w-4.5 h-4.5" strokeWidth={2} />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer Menu (Thursina Gold-Accented Accordion Drawer) */}
      <div
        className={`fixed inset-0 z-[60] lg:hidden transition-opacity duration-200 ${
          isMobileMenuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        <div
          className="absolute inset-0 bg-[#041F17]/55 backdrop-blur-sm"
          onClick={() => setIsMobileMenuOpen(false)}
        />
        <div
          className={`absolute top-0 right-0 w-[86%] max-w-sm h-full bg-[#0B4F3C] text-white border-l border-white/10 shadow-2xl transition-transform duration-200 ease-out flex flex-col ${
            isMobileMenuOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
        >
          <div className="px-lg h-16 flex items-center justify-between border-b border-white/15 bg-[#073A2C]">
            <div className="flex items-center gap-sm">
              <PanyeppenEmblem size={28} />
              <span className="font-display text-[15px] font-bold text-white">Navigasi Portal</span>
            </div>
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(false)}
              aria-label="Tutup menu"
              className="w-9 h-9 rounded-xl bg-champagne-gold text-[#073A2C] flex items-center justify-center"
            >
              <CloseIcon className="w-4 h-4" strokeWidth={2} />
            </button>
          </div>

          <div className="p-md flex flex-col gap-xs flex-grow overflow-y-auto">
            <Link
              to="/"
              onClick={() => setIsMobileMenuOpen(false)}
              className={`px-md py-3 rounded-xl font-label text-[14px] font-semibold transition-colors ${
                location.pathname === '/'
                  ? 'bg-champagne-gold text-[#073A2C]'
                  : 'text-white/90 hover:bg-white/10'
              }`}
            >
              Beranda
            </Link>

            {menus.map((item) => {
              const hasChildren = Boolean(item.children && item.children.length > 0);
              const isOpen = activeDropdown === item.id;
              return (
                <div key={item.id} className="flex flex-col gap-xs">
                  <div className="flex items-center gap-xs">
                    <Link
                      to={item.url}
                      onClick={() => !hasChildren && setIsMobileMenuOpen(false)}
                      className={`flex-1 px-md py-3 rounded-xl font-label text-[14px] font-semibold transition-colors ${
                        location.pathname === item.url
                          ? 'bg-champagne-gold text-[#073A2C]'
                          : 'text-white/90 hover:bg-white/10'
                      }`}
                    >
                      {item.label}
                    </Link>
                    {hasChildren && (
                      <button
                        type="button"
                        onClick={() => setActiveDropdown(isOpen ? null : item.id)}
                        aria-label={`Submenu ${item.label}`}
                        className="w-11 h-11 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center text-champagne-gold"
                      >
                        <ChevronDown
                          className={`w-4 h-4 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                          strokeWidth={2}
                        />
                      </button>
                    )}
                  </div>

                  {hasChildren && isOpen && (
                    <div className="flex flex-col gap-xs pl-md pb-xs">
                      {item.children!.map((child) => (
                        <Link
                          key={child.id}
                          to={child.url}
                          onClick={() => setIsMobileMenuOpen(false)}
                          className={`flex items-center gap-sm px-md py-2.5 rounded-lg font-label text-[13px] font-medium transition-colors ${
                            location.pathname === child.url
                              ? 'bg-white/15 text-champagne-gold'
                              : 'text-white/80 hover:text-white hover:bg-white/8'
                          }`}
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-champagne-gold" aria-hidden="true" />
                          {child.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="p-md border-t border-white/15 bg-[#073A2C]">
            <Link
              to={ctaUrl.startsWith('http') ? '/kontak' : ctaUrl}
              onClick={() => setIsMobileMenuOpen(false)}
              className="w-full inline-flex items-center justify-center gap-xs rounded-xl bg-champagne-gold text-[#073A2C] px-xl py-3 font-label text-[14px] font-bold"
            >
              <span>{ctaLabel}</span>
              <ArrowRight className="w-4 h-4" strokeWidth={2} />
            </Link>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-grow bg-surface">
        <ErrorBoundary topDarkBar={isTransparentHeroNav}>
          <Outlet />
        </ErrorBoundary>
      </main>

      {/* 8. Deep Emerald 4-Column Institutional Footer (Thursina-Inspired Architecture) */}
      <footer className="bg-[#0B4F3C] text-white">
        <div className="max-w-[1260px] mx-auto px-md sm:px-xl pt-2xl sm:pt-3xl pb-xl">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-xl pb-2xl border-b border-white/15">
            {/* Brand Column */}
            <div className="md:col-span-4 flex flex-col gap-md">
              <div className="flex items-center gap-sm">
                <PanyeppenEmblem size={38} />
                <div className="flex flex-col">
                  <span className="font-display text-[17px] font-bold text-white leading-tight">
                    {brandName}
                  </span>
                  <span className="font-label text-[12px] font-medium text-champagne-gold leading-tight">
                    {brandTagline}
                  </span>
                </div>
              </div>
              <p className="font-body text-[13px] leading-[21px] text-white/75 max-w-[340px]">
                {brandDescription}
              </p>
            </div>

            {/* Dynamic Menus Column */}
            <div className="md:col-span-3 flex flex-col gap-md">
              <span className="font-display text-[15px] font-bold text-white">Navigasi Utama</span>
              <nav aria-label="Footer Navigation" className="grid grid-cols-2 md:grid-cols-1 gap-sm">
                <Link
                  to="/"
                  className="inline-flex items-center gap-2 font-body text-[13px] text-white/80 hover:text-champagne-gold transition-colors duration-150"
                >
                  <ArrowRight className="w-3.5 h-3.5 text-champagne-gold shrink-0" strokeWidth={2} aria-hidden="true" />
                  <span>Beranda</span>
                </Link>
                {menus.map((item) => (
                  <Link
                    key={item.id}
                    to={item.url}
                    className="inline-flex items-center gap-2 font-body text-[13px] text-white/80 hover:text-champagne-gold transition-colors duration-150"
                  >
                    <ArrowRight className="w-3.5 h-3.5 text-champagne-gold shrink-0" strokeWidth={2} aria-hidden="true" />
                    <span>{item.label}</span>
                  </Link>
                ))}
              </nav>
            </div>

            {/* Publications & Portal Column */}
            <div className="md:col-span-2 flex flex-col gap-md">
              <span className="font-display text-[15px] font-bold text-white">Layanan Portal</span>
              <nav aria-label="Portal Links" className="flex flex-col gap-sm">
                {[
                  { label: 'News Pesantren', to: '/news-pesantren' },
                  { label: 'Kalender Agenda', to: '/agenda' },
                  { label: 'Pengumuman', to: '/pengumuman' },
                  { label: 'Fasilitas', to: '/fasilitas' },
                  { label: 'Lensa Galeri', to: '/galeri' },
                ].map((link) => (
                  <Link
                    key={link.to}
                    to={link.to}
                    className="inline-flex items-center gap-2 font-body text-[13px] text-white/80 hover:text-champagne-gold transition-colors duration-150"
                  >
                    <ArrowRight className="w-3.5 h-3.5 text-champagne-gold shrink-0" strokeWidth={2} aria-hidden="true" />
                    <span>{link.label}</span>
                  </Link>
                ))}
              </nav>
            </div>

            {/* Official Contact Column */}
            <div className="md:col-span-3 flex flex-col gap-md">
              <span className="font-display text-[15px] font-bold text-white">Kontak Resmi</span>
              <div className="flex flex-col gap-md">
                <div className="flex items-start gap-sm">
                  <Phone className="w-4 h-4 text-champagne-gold mt-0.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  <span className="font-body text-[13px] text-white/85 tabular-nums">{contactPhone}</span>
                </div>
                <div className="flex items-start gap-sm">
                  <Mail className="w-4 h-4 text-champagne-gold mt-0.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  <span className="font-body text-[13px] text-white/85 break-all">{contactEmail}</span>
                </div>
                <div className="flex items-start gap-sm">
                  <MapPin className="w-4 h-4 text-champagne-gold mt-0.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  <span className="font-body text-[13px] text-white/85 leading-relaxed">{contactAddress}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-lg flex flex-col sm:flex-row items-center justify-between gap-md text-center sm:text-left">
            <span className="font-label text-[12px] text-white/75">
              &copy; {new Date().getFullYear()} {brandName}. Hak Cipta Dilindungi.
            </span>

            <div className="flex items-center gap-sm">
              {[
                { name: 'Instagram', url: settings?.instagram_url, icon: InstagramIcon },
                { name: 'Website Resmi', url: settings?.facebook_url || '/', icon: Globe },
                { name: 'YouTube', url: settings?.youtube_url, icon: YoutubeIcon },
                { name: 'Telegram', url: settings?.twitter_url, icon: Send },
              ].map((social) => {
                const Icon = social.icon;
                return (
                  <a
                    key={social.name}
                    href={social.url || '#'}
                    target={social.url?.startsWith('http') ? '_blank' : undefined}
                    rel={social.url?.startsWith('http') ? 'noreferrer' : undefined}
                    aria-label={social.name}
                    className="w-9 h-9 rounded-full border border-champagne-gold/75 flex items-center justify-center text-champagne-gold hover:bg-champagne-gold hover:text-[#073A2C] transition-colors duration-150"
                  >
                    <Icon className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                  </a>
                );
              })}
            </div>
          </div>
        </div>
      </footer>

      {/* Spotlight Search Modal */}
      <div
        className={`fixed inset-0 z-[100] transition-all duration-300 flex items-start justify-center p-4 sm:p-16 md:p-24 ${
          isSearchOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        <div
          className="absolute inset-0 bg-on-surface/35 backdrop-blur-md"
          onClick={() => setIsSearchOpen(false)}
        />

        <div
          className={`relative w-full max-w-xl transition-all duration-300 ease-out transform ${
            isSearchOpen ? 'translate-y-0 scale-100' : '-translate-y-6 scale-95'
          }`}
        >
          <div className="bg-surface/95 backdrop-blur-2xl rounded-2xl shadow-[0_24px_64px_-12px_rgba(29,29,31,0.2)] border border-outline-subtle overflow-hidden flex flex-col max-h-[75vh]">
            <div className="relative border-b border-outline-subtle p-4 sm:p-5 flex items-center gap-3">
              <Search
                className={`w-4.5 h-4.5 shrink-0 ${isSearching ? 'text-primary animate-pulse' : 'text-on-surface-muted'}`}
                strokeWidth={1.5}
              />
              <input
                autoFocus={isSearchOpen}
                type="text"
                placeholder="Cari berita, agenda, atau informasi pesantren..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-transparent border-none focus:ring-0 focus:outline-none text-on-surface text-[15px] placeholder:text-on-surface-muted/70"
              />
              <button
                type="button"
                onClick={() => setIsSearchOpen(false)}
                aria-label="Tutup pencarian"
                className="text-on-surface-muted hover:text-on-surface transition-colors px-2 py-1 rounded-md bg-surface-subtle text-[11px] font-medium"
              >
                ESC
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 sm:p-5">
              {searchQuery.trim() === '' ? (
                <div>
                  <h4 className="font-label text-[11px] font-medium text-on-surface-muted mb-3">
                    Pintasan Cepat
                  </h4>
                  <div className="grid grid-cols-1 gap-2">
                    {[
                      { label: 'Warta Pesantren Terbaru', path: '/berita', icon: Newspaper },
                      { label: 'Kalender Agenda Santri', path: '/agenda', icon: Calendar },
                      { label: 'Pengumuman & Layanan', path: '/pengumuman', icon: Megaphone },
                    ].map((link) => {
                      const Icon = link.icon;
                      return (
                        <Link
                          key={link.path}
                          to={link.path}
                          onClick={() => setIsSearchOpen(false)}
                          className="flex items-center justify-between p-3 rounded-xl bg-surface-subtle/60 hover:bg-primary-tint border border-transparent hover:border-primary-border transition-colors group"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-surface border border-outline-subtle flex items-center justify-center text-primary">
                              <Icon className="w-4 h-4" strokeWidth={1.5} />
                            </div>
                            <span className="font-label text-[13px] font-medium text-on-surface">
                              {link.label}
                            </span>
                          </div>
                          <ArrowRight className="w-3.5 h-3.5 text-on-surface-muted group-hover:text-primary transition-colors" />
                        </Link>
                      );
                    })}
                  </div>
                </div>
              ) : isSearching ? (
                <div className="py-10 text-center flex flex-col items-center gap-3">
                  <div className="w-7 h-7 border-2 border-outline border-t-primary rounded-full animate-spin" />
                  <p className="font-label text-[12px] text-on-surface-muted">Mencari informasi...</p>
                </div>
              ) : !searchResults ||
                (searchResults.posts.length === 0 &&
                  searchResults.agendas.length === 0 &&
                  searchResults.announcements.length === 0) ? (
                <div className="py-10 text-center flex flex-col items-center gap-3">
                  <AlertCircle className="w-8 h-8 text-on-surface-muted/40" strokeWidth={1.5} />
                  <div>
                    <p className="font-title text-[15px] font-semibold text-on-surface">Tidak Ditemukan</p>
                    <p className="font-body text-[13px] text-on-surface-muted mt-0.5">
                      Hasil untuk "{searchQuery}" tidak tersedia.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="space-y-5">
                  {[
                    { title: 'Warta & Berita', data: searchResults.posts, path: '/berita', icon: Newspaper },
                    { title: 'Agenda', data: searchResults.agendas, path: '/agenda', icon: Calendar },
                    { title: 'Pengumuman', data: searchResults.announcements, path: '/pengumuman', icon: Megaphone },
                  ]
                    .filter((cat) => cat.data.length > 0)
                    .map((cat) => {
                      const Icon = cat.icon;
                      return (
                        <div key={cat.title}>
                          <h4 className="font-label text-[11px] font-medium text-on-surface-muted mb-2">
                            {cat.title} ({cat.data.length})
                          </h4>
                          <div className="grid grid-cols-1 gap-1.5">
                            {cat.data.map((item: SearchItem) => (
                              <Link
                                key={item.id}
                                to={`${cat.path}/${item.slug}`}
                                onClick={() => setIsSearchOpen(false)}
                                className="group flex items-center gap-3 p-2.5 rounded-xl hover:bg-surface-subtle transition-colors"
                              >
                                <div className="w-9 h-9 rounded-lg bg-primary-tint border border-primary-border flex items-center justify-center text-primary shrink-0">
                                  <Icon className="w-4 h-4" strokeWidth={1.5} />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <h5 className="font-title text-[14px] font-semibold text-on-surface group-hover:text-primary truncate">
                                    {item.title}
                                  </h5>
                                  <p className="font-body text-[12px] text-on-surface-muted truncate">
                                    {item.content?.replace(/<[^>]*>?/gm, '').substring(0, 80)}
                                  </p>
                                </div>
                                <ArrowRight className="w-3.5 h-3.5 text-on-surface-muted group-hover:text-primary shrink-0" />
                              </Link>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
