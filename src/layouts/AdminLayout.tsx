import { useState, useEffect } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Home,
  FileText,
  Settings,
  User,
  Menu,
  Image,
  Edit3,
  Bell,
  ExternalLink,
  X,
  CalendarDays,
  Megaphone,
  PlaySquare,
  Users as UsersIcon,
  ShieldCheck,
  LogOut,
  Tag,
  Mail,
  LayoutPanelTop,
  History,
  Quote,
  Building2,
  Award,
  ChevronDown,
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import api from '../lib/api';
import { useSettingsStore } from '../store/settingsStore';
import { getImageUrl } from '../lib/utils';
import ErrorBoundary from '../components/ErrorBoundary';

function AdminEmblem({ logoUrl }: { logoUrl?: string }) {
  return (
    <img
      src={logoUrl || '/logo.png'}
      alt="Logo Panyeppen"
      className="w-8 h-8 object-contain shrink-0 rounded-lg bg-white/95 p-0.5 shadow-xs"
    />
  );
}

export default function AdminLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout, canAccess } = useAuthStore();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const { settings, fetchSettings } = useSettingsStore();
  const canReadMessages = canAccess('contact-messages');
  const [unreadMsgCount, setUnreadMsgCount] = useState(0);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  useEffect(() => {
    if (!canReadMessages) return;
    const fetchUnread = async () => {
      try {
        const res = await api.get('/contact-messages/unread-count');
        setUnreadMsgCount(res.data.count || 0);
      } catch {
        // ignore unread polling errors
      }
    };
    fetchUnread();
    const interval = setInterval(fetchUnread, 60000);
    return () => clearInterval(interval);
  }, [canReadMessages]);

  useEffect(() => {
    const INACTIVITY_LIMIT = 30 * 60 * 1000;
    const LAST_ACTIVITY_KEY = 'lastActivityTime';

    const resetTimer = () => {
      localStorage.setItem(LAST_ACTIVITY_KEY, Date.now().toString());
    };

    const checkInactivity = () => {
      const lastActivity = parseInt(localStorage.getItem(LAST_ACTIVITY_KEY) || '0', 10);
      if (Date.now() - lastActivity > INACTIVITY_LIMIT) {
        logout();
        navigate('/login');
      }
    };

    const events = ['mousemove', 'keydown', 'scroll', 'click', 'touchstart'];
    events.forEach((event) => window.addEventListener(event, resetTimer));
    resetTimer();

    const inactivityInterval = setInterval(checkInactivity, 30 * 1000);

    const handleOffline = () => {
      setTimeout(() => {
        if (!navigator.onLine) {
          logout();
          navigate('/login');
        }
      }, 5000);
    };

    window.addEventListener('offline', handleOffline);

    return () => {
      clearInterval(inactivityInterval);
      events.forEach((event) => window.removeEventListener(event, resetTimer));
      window.removeEventListener('offline', handleOffline);
    };
  }, [logout, navigate]);

  useEffect(() => {
    let link = document.querySelector("link[rel*='icon']") as HTMLLinkElement;
    if (!link) {
      link = document.createElement('link');
      link.rel = 'icon';
      document.getElementsByTagName('head')[0].appendChild(link);
    }

    if (settings?.site_favicon) {
      link.href = getImageUrl(settings.site_favicon);
    } else {
      link.href = '/logo.png';
    }
  }, [settings]);

  const handleLogout = async () => {
    // Cabut token di server; sesi lokal tetap ditutup walau server tidak terjangkau
    await api.post('/logout').catch(() => undefined);
    logout();
    navigate('/login');
  };

  const isActive = (path: string) => {
    const isMatched = path === '/admin' ? location.pathname === path : location.pathname.startsWith(path);
    return isMatched
      ? 'bg-white/12 text-white border-r-2 border-champagne-gold'
      : 'text-white/70 hover:bg-white/8 hover:text-white border-r-2 border-transparent';
  };

  const closeMobileMenu = () => setIsMobileMenuOpen(false);
  const navItemClass =
    'mx-3 flex items-center gap-3 px-3.5 py-2.5 text-[13px] font-medium rounded-xl transition-colors duration-150';

  return (
    <div className="flex h-screen bg-surface-canvas w-full overflow-x-hidden overflow-y-hidden font-sans relative text-on-surface">
      {isMobileMenuOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-40 md:hidden" onClick={closeMobileMenu} />
      )}

      {/* Sidebar - Panyeppen Deep Forest Emerald Workspace */}
      <aside
        className={`w-[264px] bg-gradient-to-b from-primary-deep via-primary to-primary-deep border-r border-white/10 text-white flex-col flex-shrink-0 z-50 transition-transform duration-300 ease-out shadow-xl overflow-hidden ${
          isMobileMenuOpen ? 'fixed inset-y-0 left-0 flex translate-x-0' : 'hidden md:flex translate-x-0'
        }`}
      >
        <div className="h-16 flex items-center justify-between px-5 border-b border-white/10 shrink-0">
          <Link to="/admin" onClick={closeMobileMenu} className="flex items-center gap-3 min-w-0">
            <AdminEmblem logoUrl={settings?.site_logo ? getImageUrl(settings.site_logo) : undefined} />
            <div className="flex flex-col min-w-0">
              <span className="font-headline text-[13px] font-semibold tracking-tight text-white truncate">
                Panyeppen CMS
              </span>
              <span className="text-[11px] text-champagne-gold font-medium truncate">Panel Administrasi</span>
            </div>
          </Link>
          <button
            type="button"
            onClick={closeMobileMenu}
            aria-label="Tutup menu"
            className="md:hidden text-white/70 hover:text-white transition-colors bg-white/10 p-1.5 rounded-lg"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto py-4 custom-scrollbar">
          <nav className="space-y-1">
            <Link to="/admin" onClick={closeMobileMenu} className={`${navItemClass} ${isActive('/admin')}`}>
              <Home className={`w-[17px] h-[17px] ${location.pathname === '/admin' ? 'text-champagne-gold' : ''}`} />
              Dashboard
            </Link>

            {['posts', 'categories', 'pengumumans', 'agendas'].some(canAccess) && (
              <div className="pt-5 pb-1.5">
                <p className="px-6 text-[10px] font-semibold text-white/45 uppercase tracking-wider">
                  Publikasi &amp; Agenda
                </p>
              </div>
            )}

            {canAccess('posts') && (
                <Link
                  to="/admin/posts"
                  onClick={closeMobileMenu}
                  className={`${navItemClass} ${isActive('/admin/posts')}`}
                >
                  <Edit3
                    className={`w-[17px] h-[17px] ${
                      location.pathname.startsWith('/admin/posts') ? 'text-champagne-gold' : ''
                    }`}
                  />
                  Berita &amp; Artikel
                </Link>
            )}

            {canAccess('categories') && (
                <Link
                  to="/admin/categories"
                  onClick={closeMobileMenu}
                  className={`mx-3 ml-10 flex items-center gap-2.5 px-3.5 py-2 text-[12px] font-medium rounded-xl transition-colors duration-150 ${isActive(
                    '/admin/categories'
                  )}`}
                >
                  <Tag className="w-3.5 h-3.5" />
                  Kategori Berita
                </Link>
            )}

            {canAccess('pengumumans') && (
              <Link
                to="/admin/pengumumans"
                onClick={closeMobileMenu}
                className={`${navItemClass} ${isActive('/admin/pengumumans')}`}
              >
                <Megaphone
                  className={`w-[17px] h-[17px] ${
                    location.pathname.startsWith('/admin/pengumumans') ? 'text-champagne-gold' : ''
                  }`}
                />
                Pengumuman
              </Link>
            )}

            {canAccess('agendas') && (
              <Link
                to="/admin/agendas"
                onClick={closeMobileMenu}
                className={`${navItemClass} ${isActive('/admin/agendas')}`}
              >
                <CalendarDays
                  className={`w-[17px] h-[17px] ${
                    location.pathname.startsWith('/admin/agendas') ? 'text-champagne-gold' : ''
                  }`}
                />
                Agenda Kegiatan
              </Link>
            )}

            {['pages', 'leaders', 'testimonials', 'facilities', 'recognitions'].some(canAccess) && (
              <div className="pt-5 pb-1.5">
                <p className="px-6 text-[10px] font-semibold text-white/45 uppercase tracking-wider">Profil Lembaga</p>
              </div>
            )}

            {canAccess('pages') && (
              <Link
                to="/admin/pages"
                onClick={closeMobileMenu}
                className={`${navItemClass} ${isActive('/admin/pages')}`}
              >
                <FileText
                  className={`w-[17px] h-[17px] ${
                    location.pathname.startsWith('/admin/pages') ? 'text-champagne-gold' : ''
                  }`}
                />
                Laman Statis
              </Link>
            )}

            {canAccess('leaders') && (
              <Link
                to="/admin/leaders"
                onClick={closeMobileMenu}
                className={`${navItemClass} ${isActive('/admin/leaders')}`}
              >
                <History
                  className={`w-[17px] h-[17px] ${
                    location.pathname.startsWith('/admin/leaders') ? 'text-champagne-gold' : ''
                  }`}
                />
                Silsilah Pengasuh
              </Link>
            )}

            {canAccess('testimonials') && (
              <Link
                to="/admin/testimonials"
                onClick={closeMobileMenu}
                className={`${navItemClass} ${isActive('/admin/testimonials')}`}
              >
                <Quote
                  className={`w-[17px] h-[17px] ${
                    location.pathname.startsWith('/admin/testimonials') ? 'text-champagne-gold' : ''
                  }`}
                />
                Testimoni Alumni
              </Link>
            )}

            {canAccess('facilities') && (
              <Link
                to="/admin/facilities"
                onClick={closeMobileMenu}
                className={`${navItemClass} ${isActive('/admin/facilities')}`}
              >
                <Building2
                  className={`w-[17px] h-[17px] ${
                    location.pathname.startsWith('/admin/facilities') ? 'text-champagne-gold' : ''
                  }`}
                />
                Fasilitas Pesantren
              </Link>
            )}

            {canAccess('recognitions') && (
              <Link
                to="/admin/recognitions"
                onClick={closeMobileMenu}
                className={`${navItemClass} ${isActive('/admin/recognitions')}`}
              >
                <Award
                  className={`w-[17px] h-[17px] ${
                    location.pathname.startsWith('/admin/recognitions') ? 'text-champagne-gold' : ''
                  }`}
                />
                Recognition Pondok
              </Link>
            )}

            {['media', 'videos', 'hero'].some(canAccess) && (
              <div className="pt-5 pb-1.5">
                <p className="px-6 text-[10px] font-semibold text-white/45 uppercase tracking-wider">Media &amp; Visual</p>
              </div>
            )}

            {canAccess('media') && (
              <Link
                to="/admin/media"
                onClick={closeMobileMenu}
                className={`${navItemClass} ${isActive('/admin/media')}`}
              >
                <Image
                  className={`w-[17px] h-[17px] ${
                    location.pathname.startsWith('/admin/media') ? 'text-champagne-gold' : ''
                  }`}
                />
                Pustaka Media
              </Link>
            )}

            {canAccess('videos') && (
              <Link
                to="/admin/videos"
                onClick={closeMobileMenu}
                className={`${navItemClass} ${isActive('/admin/videos')}`}
              >
                <PlaySquare
                  className={`w-[17px] h-[17px] ${
                    location.pathname.startsWith('/admin/videos') ? 'text-champagne-gold' : ''
                  }`}
                />
                Video Dokumentasi
              </Link>
            )}

            {canAccess('hero') && (
              <Link
                to="/admin/hero"
                onClick={closeMobileMenu}
                className={`${navItemClass} ${isActive('/admin/hero')}`}
              >
                <LayoutPanelTop
                  className={`w-[17px] h-[17px] ${
                    location.pathname.startsWith('/admin/hero') ? 'text-champagne-gold' : ''
                  }`}
                />
                Slider Beranda
              </Link>
            )}

            {['contact-messages'].some(canAccess) && (
              <div className="pt-5 pb-1.5">
                <p className="px-6 text-[10px] font-semibold text-white/45 uppercase tracking-wider">
                  Interaksi &amp; Pesan
                </p>
              </div>
            )}

            {canAccess('contact-messages') && (
              <Link
                to="/admin/contact-messages"
                onClick={closeMobileMenu}
                className={`${navItemClass} ${isActive('/admin/contact-messages')}`}
              >
                <span className="relative">
                  <Mail
                    className={`w-[17px] h-[17px] ${
                      location.pathname.startsWith('/admin/contact-messages') ? 'text-champagne-gold' : ''
                    }`}
                  />
                  {unreadMsgCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-champagne-gold rounded-full text-[8px] text-on-surface font-semibold flex items-center justify-center">
                      {unreadMsgCount > 9 ? '9+' : unreadMsgCount}
                    </span>
                  )}
                </span>
                <span>Pesan Masuk</span>
                {unreadMsgCount > 0 && (
                  <span className="ml-auto bg-champagne-gold/20 text-champagne-gold text-[10px] font-semibold px-2 py-0.5 rounded-full">
                    {unreadMsgCount}
                  </span>
                )}
              </Link>
            )}

            <div className="pt-5 pb-1.5">
              <p className="px-6 text-[10px] font-semibold text-white/45 uppercase tracking-wider">
                Konfigurasi Sistem
              </p>
            </div>

            {canAccess('menus') && (
                <Link
                  to="/admin/menus"
                  onClick={closeMobileMenu}
                  className={`${navItemClass} ${isActive('/admin/menus')}`}
                >
                  <Menu
                    className={`w-[17px] h-[17px] ${
                      location.pathname.startsWith('/admin/menus') ? 'text-champagne-gold' : ''
                    }`}
                  />
                  Navigasi Utama
                </Link>
            )}

            {canAccess('settings') && (
                <Link
                  to="/admin/settings"
                  onClick={closeMobileMenu}
                  className={`${navItemClass} ${isActive('/admin/settings')}`}
                >
                  <Settings
                    className={`w-[17px] h-[17px] ${
                      location.pathname.startsWith('/admin/settings') ? 'text-champagne-gold' : ''
                    }`}
                  />
                  Pengaturan Umum
                </Link>
            )}

            {canAccess('users') && (
              <Link
                to="/admin/users"
                onClick={closeMobileMenu}
                className={`${navItemClass} ${isActive('/admin/users')}`}
              >
                <UsersIcon
                  className={`w-[17px] h-[17px] ${
                    location.pathname.startsWith('/admin/users') ? 'text-champagne-gold' : ''
                  }`}
                />
                Manajemen Admin
              </Link>
            )}

            {canAccess('permissions') && (
              <Link
                to="/admin/permissions"
                onClick={closeMobileMenu}
                className={`${navItemClass} ${isActive('/admin/permissions')}`}
              >
                <ShieldCheck
                  className={`w-[17px] h-[17px] ${
                    location.pathname.startsWith('/admin/permissions') ? 'text-champagne-gold' : ''
                  }`}
                />
                Izin &amp; Peranan
              </Link>
            )}

            <Link
              to="/admin/profile"
              onClick={closeMobileMenu}
              className={`${navItemClass} ${isActive('/admin/profile')}`}
            >
              <User
                className={`w-[17px] h-[17px] ${
                  location.pathname.startsWith('/admin/profile') ? 'text-champagne-gold' : ''
                }`}
              />
              Profil Akun
            </Link>
          </nav>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden relative bg-surface-canvas">
        <header className="h-16 bg-surface/85 backdrop-blur-xl border-b border-outline-subtle sticky top-0 z-20 shrink-0 flex items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-label="Buka menu navigasi"
              className="md:hidden text-on-surface-muted hover:text-on-surface bg-surface-subtle p-2 rounded-xl transition-colors"
            >
              <Menu className="w-5 h-5" />
            </button>
            <Link
              to="/"
              target="_blank"
              className="inline-flex items-center gap-2 text-xs font-medium text-on-surface-muted hover:text-primary transition-colors bg-surface-subtle px-3.5 py-2 rounded-full border border-outline-subtle hover:border-primary-border"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Buka Web Publik</span>
              <span className="sm:hidden">Web Publik</span>
            </Link>
          </div>

          <div className="flex items-center gap-4">
            {canReadMessages && (
            <Link
              to="/admin/contact-messages"
              aria-label="Notifikasi pesan"
              className="text-on-surface-muted hover:text-primary relative p-2 rounded-full hover:bg-surface-subtle transition-colors"
            >
              <Bell className="w-[18px] h-[18px]" />
              {unreadMsgCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-champagne-gold rounded-full" />
              )}
            </Link>
            )}

            <div className="w-px h-5 bg-outline-subtle" />

            <div className="relative">
              <button
                type="button"
                onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)}
                className="flex items-center gap-2.5 cursor-pointer hover:bg-surface-subtle p-1 pr-3 rounded-full transition-colors border border-transparent hover:border-outline-subtle"
              >
                <div className="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center text-xs font-semibold">
                  {user?.name?.charAt(0).toUpperCase() || 'A'}
                </div>
                <div className="hidden sm:flex flex-col text-left">
                  <span className="text-xs font-semibold text-on-surface leading-tight">
                    {user?.name || 'Admin'}
                  </span>
                  <span className="text-[11px] text-on-surface-muted">{user?.role || 'Administrator'}</span>
                </div>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-on-surface-muted transition-transform ${
                    isProfileDropdownOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {isProfileDropdownOpen && (
                <div className="fixed inset-0 z-[99]" onClick={() => setIsProfileDropdownOpen(false)} />
              )}
              <div
                className={`absolute top-full right-0 mt-2 w-56 transition-all duration-150 origin-top-right z-[100] ${
                  isProfileDropdownOpen ? 'opacity-100 visible scale-100' : 'opacity-0 invisible scale-95'
                }`}
              >
                <div className="bg-surface rounded-2xl shadow-[0_16px_40px_-12px_rgba(29,29,31,0.16)] border border-outline-subtle overflow-hidden p-1.5">
                  <div className="px-3.5 py-2.5 border-b border-outline-subtle mb-1">
                    <p className="text-[11px] font-medium text-on-surface-muted">Akun Terhubung</p>
                    <p className="text-xs font-semibold text-on-surface mt-0.5 truncate">{user?.email}</p>
                  </div>

                  <Link
                    to="/admin/profile"
                    onClick={() => setIsProfileDropdownOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl hover:bg-primary-tint text-on-surface-muted hover:text-primary transition-colors text-xs font-medium"
                  >
                    <User className="w-4 h-4" />
                    Profil Akun
                  </Link>

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl hover:bg-red-50 text-on-surface-muted hover:text-red-600 transition-colors text-xs font-medium"
                  >
                    <LogOut className="w-4 h-4" />
                    Keluar Sesi
                  </button>
                </div>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto overflow-x-hidden bg-surface-canvas p-4 sm:p-6 md:p-8">
          <ErrorBoundary>
            <Outlet />
          </ErrorBoundary>
        </main>
      </div>
    </div>
  );
}
