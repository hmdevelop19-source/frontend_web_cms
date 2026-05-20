import { useState, useRef, useEffect } from 'react';
import { Eye, EyeOff, Lock, User, Quote, Loader2 } from 'lucide-react';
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
    if (settings) {
      // Title
      if (settings.site_name) {
        document.title = `Login - ${settings.site_name}`;
      }

      // Favicon
      if (settings.site_favicon) {
        let link = document.querySelector("link[rel*='icon']") as HTMLLinkElement;
        if (!link) {
          link = document.createElement('link');
          link.rel = 'icon';
          document.getElementsByTagName('head')[0].appendChild(link);
        }
        link.href = getImageUrl(settings.site_favicon);
      }

      // Colors
      if (settings.primary_color) {
        document.documentElement.style.setProperty('--color-primary', settings.primary_color);
      }
      if (settings.secondary_color) {
        document.documentElement.style.setProperty('--color-secondary', settings.secondary_color);
      }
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
        captcha_token: captchaToken 
      });
      const { access_token, user } = response.data;
      
      setAuth(user, access_token);
      navigate('/admin');
    } catch (err: any) {
      const message = err.response?.data?.message || err.response?.data?.errors?.email?.[0] || 'Gagal masuk. Periksa kembali email dan kata sandi Anda.';
      setError(message);
      // Reset recaptcha on failure
      recaptchaRef.current?.reset();
      setCaptchaToken(null);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-screen w-full flex font-sans bg-white overflow-hidden">
      
      {/* Left Area - Branding & Welcome (Hide on Mobile) */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-primary-dark overflow-hidden flex-col justify-between p-12">
         {/* Background Image & Overlay */}
         <div className="absolute inset-0 bg-primary/20 z-10 mix-blend-multiply"></div>
         <img 
            src={settings?.login_bg_image ? getImageUrl(settings.login_bg_image) : "https://images.unsplash.com/photo-1584551246679-0daf3d275d0f?auto=format&fit=crop&q=80&w=1000"} 
            alt="Pesantren" 
            className="absolute inset-0 w-full h-full object-cover opacity-30 grayscale hover:grayscale-0 hover:scale-105 transition-all duration-1000"
         />
         
         {/* Top Logo */}
         <div className="relative z-20 flex items-center gap-3">
            <div className="w-10 h-10 bg-secondary rounded flex items-center justify-center shadow-lg">
               <span className="text-black font-black text-sm">CMS</span>
            </div>
            <span className="text-white font-bold tracking-widest uppercase text-sm">Pesantren</span>
         </div>

         {/* Bottom Hero Text */}
         <div className="relative z-20 max-w-lg">
            <Quote className="w-10 h-10 text-secondary mb-4 opacity-80" />
            <h1 className="text-3xl text-white font-bold leading-tight mb-3">
               Arsitektur Informasi Digital yang Terintegrasi.
            </h1>
            <p className="text-gray-300 text-base leading-relaxed">
               Kelola konten berita dan pustaka dokumen lembaga dalam satu pintu dengan mudah dan aman.
            </p>
         </div>
      </div>

      {/* Right Area - Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 lg:p-16 bg-white relative overflow-y-auto lg:overflow-y-hidden">
         
         {/* Mobile Only Header inside the Right Area */}
         <Link to="/" className="absolute top-6 left-6 text-sm font-semibold text-gray-500 hover:text-primary lg:hidden flex items-center gap-2">
            &larr; Beranda
         </Link>

         <div className="w-full max-w-sm">
            <div className="mb-8 text-center lg:text-left">
               <h2 className="text-2xl font-bold text-gray-900 mb-1">Masuk ke Dasbor</h2>
               <p className="text-gray-500 text-xs">Masukkan kredensial yang diberikan oleh administrator.</p>
            </div>

             <form className="space-y-4" onSubmit={handleLogin}>
               
               {error && (
                 <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl text-sm font-medium animate-shake">
                   {error}
                 </div>
               )}

               {/* Input Group: Username */}
               <div className="space-y-1">
                  <label htmlFor="email" className="block text-sm font-bold text-gray-700">
                     Alamat Email
                  </label>
                  <div className="relative group">
                     <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <User className="w-5 h-5 text-gray-400 group-focus-within:text-primary transition-colors" />
                     </div>
                     <input
                        id="email"
                        name="email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="admin@pesantren.ac.id"
                        className="appearance-none block w-full pl-10 px-4 py-3 border-2 border-gray-200 rounded-xl bg-gray-50 text-gray-900 placeholder-gray-400 focus:bg-white focus:outline-none focus:ring-0 focus:border-primary transition-colors sm:text-sm"
                     />
                  </div>
               </div>

               {/* Input Group: Password */}
               <div className="space-y-1">
                  <div className="flex items-center justify-between">
                     <label htmlFor="password" className="block text-sm font-bold text-gray-700">
                        Kata Sandi
                     </label>
                     <a href="#" className="font-bold text-xs text-primary hover:text-primary-light transition-colors">
                        Lupa Sandi?
                     </a>
                  </div>
                  <div className="relative group">
                     <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Lock className="w-5 h-5 text-gray-400 group-focus-within:text-primary transition-colors" />
                     </div>
                     <input
                        id="password"
                        name="password"
                        type={showPassword ? "text" : "password"}
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="appearance-none block w-full pl-10 pr-12 px-4 py-3 border-2 border-gray-200 rounded-xl bg-gray-50 text-gray-900 placeholder-gray-400 focus:bg-white focus:outline-none focus:ring-0 focus:border-primary transition-colors sm:text-sm"
                     />
                     <button 
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 hover:text-gray-600 focus:outline-none"
                     >
                        {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                     </button>
                  </div>
               </div>

               {/* Remember Me */}
               <div className="flex items-center">
                  <input
                     id="remember-me"
                     name="remember-me"
                     type="checkbox"
                     className="h-4 w-4 bg-gray-100 text-primary border-gray-300 rounded focus:ring-primary"
                  />
                  <label htmlFor="remember-me" className="ml-2 block text-sm font-medium text-gray-600">
                     Ingat sesi saya
                  </label>
               </div>

                {/* reCAPTCHA Component */}
                <div className="flex justify-center py-2 scale-[0.85] origin-center sm:scale-100 transition-transform">
                   <ReCAPTCHA
                      ref={recaptchaRef}
                      sitekey={import.meta.env.VITE_RECAPTCHA_SITE_KEY || '6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI'}
                      onChange={(token) => setCaptchaToken(token)}
                   />
                </div>

                {/* Submit Button */}
                <div>
                   <button
                      type="submit"
                      disabled={isLoading}
                      className="group relative w-full flex justify-center py-3.5 px-4 border border-transparent rounded-xl text-sm font-bold text-gray-900 bg-secondary hover:bg-yellow-400 focus:outline-none shadow-md shadow-secondary/30 hover:shadow-lg hover:shadow-secondary/40 hover:-translate-y-0.5 transition-all duration-200 disabled:opacity-70 disabled:cursor-not-allowed disabled:hover:translate-y-0"
                   >
                      {isLoading ? (
                        <Loader2 className="w-5 h-5 animate-spin text-gray-900" />
                      ) : (
                        "Log Masuk \u2192"
                      )}
                   </button>
                </div>

             </form>

            {/* Desktop Only Back Button below the form */}
            <div className="mt-6 text-center lg:text-left hidden lg:block">
                <Link to="/" className="text-gray-400 text-xs font-medium hover:text-primary transition-colors border-b border-transparent hover:border-primary pb-0.5">
                   &larr; Kembali ke Situs Utama
                </Link>
            </div>
         </div>
      </div>
      
    </div>
  );
}
