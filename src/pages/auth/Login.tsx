import { useState, useRef, useEffect } from 'react';
import { ArrowLeft, ArrowRight, Eye, EyeOff, Loader2, Lock, User } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import ReCAPTCHA from 'react-google-recaptcha';
import api from '../../lib/api';
import { useAuthStore } from '../../store/authStore';
import { useSettingsStore } from '../../store/settingsStore';
import { getImageUrl } from '../../lib/utils';

export default function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const recaptchaRef = useRef<ReCAPTCHA>(null);

  const navigate = useNavigate();
  const { setAuth } = useAuthStore();
  const { settings, fetchSettings } = useSettingsStore();

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  useEffect(() => {
    document.title = `Masuk Portal — PP. Miftahul Ulum Panyeppen`;
    if (settings?.site_favicon) {
      let link = document.querySelector("link[rel*='icon']") as HTMLLinkElement;
      if (!link) {
        link = document.createElement('link');
        link.rel = 'icon';
        document.getElementsByTagName('head')[0].appendChild(link);
      }
      link.href = getImageUrl(settings.site_favicon);
    }
  }, [settings]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!captchaToken) {
      setError('Silakan centang reCAPTCHA terlebih dahulu.');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await api.post('/login', {
        email,
        password,
        captcha_token: captchaToken,
      });
      const { access_token, user } = response.data;
      setAuth(user, access_token);
      navigate('/admin');
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string; errors?: { email?: string[] } } } };
      const message =
        axiosErr.response?.data?.message ||
        axiosErr.response?.data?.errors?.email?.[0] ||
        'Gagal masuk. Periksa kembali email dan kata sandi Anda.';
      setError(message);
      recaptchaRef.current?.reset();
      setCaptchaToken(null);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-surface-canvas flex flex-col lg:flex-row font-body">
      {/* Left Editorial Brand Panel (Desktop) */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-surface-subtle border-r border-outline-subtle flex-col justify-between p-2xl overflow-hidden">
        <Link to="/" className="relative z-10 inline-flex items-center gap-sm w-fit">
          <svg width="36" height="36" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <path d="M18 3L5.5 7.5V16.8C5.5 24.6 10.8 31.4 18 33.5C25.2 31.4 30.5 24.6 30.5 16.8V7.5L18 3Z" fill="#0B4F3C" />
            <path d="M18 6.2L8.2 9.7V16.8C8.2 23.1 12.4 28.6 18 30.4C23.6 28.6 27.8 23.1 27.8 16.8V9.7L18 6.2Z" stroke="#C5A047" strokeWidth="1" />
            <path d="M18 11.2C16.2 13 14.2 14.2 13 14.6V22.4C14.8 21.8 16.6 22.3 18 23.4C19.4 22.3 21.2 21.8 23 22.4V14.6C21.8 14.2 19.8 13 18 11.2Z" stroke="#FFFFFF" strokeWidth="1.3" strokeLinejoin="round" />
            <line x1="18" y1="12.5" x2="18" y2="23.2" stroke="#C5A047" strokeWidth="1.2" />
          </svg>
          <div>
            <span className="font-title text-[16px] font-semibold text-on-surface block leading-tight">
              PP. Miftahul Ulum Panyeppen
            </span>
            <span className="font-label text-[12px] text-on-surface-muted block">Otak Amerika Berhati Ka’bah</span>
          </div>
        </Link>

        <div className="relative z-10 max-w-md space-y-md">
          <span className="inline-flex items-center gap-xs rounded-full bg-primary-tint border border-primary-border text-primary px-md py-xs font-label text-[12px] font-medium">
            Portal Pengelola Konten
          </span>
          <h1 className="font-display text-[36px] leading-[42px] tracking-[-0.025em] font-semibold text-on-surface">
            Arsitektur Informasi Digital yang Terintegrasi.
          </h1>
          <p className="font-body text-[15px] leading-[24px] text-on-surface-muted">
            Kelola berita pesantren, jadwal agenda, pengumuman, serta dokumentasi lembaga secara terpadu dan aman.
          </p>
        </div>

        <p className="relative z-10 font-label text-[12px] text-on-surface-muted">
          &copy; {new Date().getFullYear()} PP. Miftahul Ulum Panyeppen
        </p>
      </div>

      {/* Right Login Form */}
      <div className="flex-1 flex flex-col justify-center items-center p-lg sm:p-2xl relative">
        <Link
          to="/"
          className="self-start lg:absolute lg:top-8 lg:left-8 inline-flex items-center gap-xs font-label text-[13px] font-medium text-on-surface-muted hover:text-primary transition-colors mb-xl lg:mb-0"
        >
          <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
          <span>Kembali ke Beranda</span>
        </Link>

        <div className="w-full max-w-sm rounded-2xl bg-surface border border-outline-subtle p-lg sm:p-xl shadow-[0_20px_50px_-15px_rgba(29,29,31,0.08)]">
          <div className="mb-lg text-center lg:text-left">
            <h2 className="font-headline text-[24px] font-semibold text-on-surface tracking-[-0.02em]">
              Masuk ke Dasbor
            </h2>
            <p className="font-body text-[13px] text-on-surface-muted mt-1">
              Masukkan kredensial resmi pengelola portal.
            </p>
          </div>

          <form className="space-y-md" onSubmit={handleLogin}>
            {error && (
              <div className="rounded-xl bg-error/5 border border-error/20 text-error px-md py-sm font-body text-[13px]">
                {error}
              </div>
            )}

            <div className="space-y-xs">
              <label htmlFor="email" className="block font-label text-[12px] font-medium text-on-surface">
                Alamat Email
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-on-surface-muted absolute left-3.5 top-1/2 -translate-y-1/2" strokeWidth={1.5} />
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@pesantren.ac.id"
                  className="w-full pl-10 pr-md py-2.5 rounded-xl bg-surface-canvas border border-outline text-[14px] text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/15 transition-colors"
                />
              </div>
            </div>

            <div className="space-y-xs">
              <label htmlFor="password" className="block font-label text-[12px] font-medium text-on-surface">
                Kata Sandi
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-on-surface-muted absolute left-3.5 top-1/2 -translate-y-1/2" strokeWidth={1.5} />
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-11 py-2.5 rounded-xl bg-surface-canvas border border-outline text-[14px] text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/15 transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Sembunyikan sandi' : 'Tampilkan sandi'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-muted hover:text-on-surface"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" strokeWidth={1.5} /> : <Eye className="w-4 h-4" strokeWidth={1.5} />}
                </button>
              </div>
            </div>

            <div className="flex justify-center py-xs scale-[0.88] origin-center sm:scale-95">
              <ReCAPTCHA
                ref={recaptchaRef}
                sitekey={import.meta.env.VITE_RECAPTCHA_SITE_KEY || '6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI'}
                onChange={(token) => setCaptchaToken(token)}
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full inline-flex items-center justify-center gap-xs rounded-full bg-primary text-on-primary py-3 font-label text-[14px] font-medium hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 transition-all disabled:opacity-60 active:scale-[0.98]"
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <span>Masuk</span>
                  <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
