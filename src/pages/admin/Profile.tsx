import { useState } from 'react';
import { User, Mail, Lock, ShieldCheck, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import api from '../../lib/api';

interface ProfileApiError {
  response?: {
    data?: {
      message?: string;
    };
  };
}

export default function Profile() {
  const { user, setUser } = useAuthStore();
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    password: '',
    password_confirmation: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage(null);

    try {
      const response = await api.put('/profile', formData);
      setMessage({ type: 'success', text: response.data.message });
      setUser(response.data.user);
      setFormData((prev) => ({ ...prev, password: '', password_confirmation: '' }));
    } catch (error) {
      const apiErr = error as ProfileApiError;
      setMessage({
        type: 'error',
        text: apiErr.response?.data?.message || 'Gagal memperbarui profil. Pastikan data valid.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div className="border-b border-outline-subtle pb-6">
        <h1 className="font-headline text-2xl font-semibold text-on-surface tracking-tight">Pengaturan Profil</h1>
        <p className="text-sm text-on-surface-muted mt-1">
          Perbarui informasi pribadi dan amankan akun Anda secara berkala
        </p>
      </div>

      <div className="bg-surface border border-outline-subtle shadow-[0_8px_30px_-12px_rgba(29,29,31,0.05)] rounded-2xl overflow-hidden">
        <div className="p-6 sm:p-8 border-b border-outline-subtle bg-surface-subtle/40">
          <div className="flex items-center gap-5">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-primary flex items-center justify-center text-on-primary text-2xl sm:text-3xl font-semibold shrink-0">
              {user?.name?.charAt(0).toUpperCase() || 'A'}
            </div>
            <div className="space-y-1 min-w-0">
              <h2 className="font-headline text-xl font-semibold text-on-surface truncate">{user?.name}</h2>
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-0.5 bg-primary-tint text-primary text-xs font-medium rounded-full border border-primary-border">
                  {user?.role}
                </span>
                <span className="text-xs text-on-surface-muted truncate">{user?.email}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="p-6 sm:p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {message && (
              <div
                className={`p-4 rounded-xl flex items-center gap-3 text-sm font-medium ${
                  message.type === 'success'
                    ? 'bg-primary-tint text-primary border border-primary-border'
                    : 'bg-red-50 text-red-700 border border-red-200'
                }`}
              >
                {message.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0" />
                )}
                <p>{message.text}</p>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-5">
                <h3 className="text-sm font-semibold text-on-surface pb-2 border-b border-outline-subtle">
                  Informasi Pribadi
                </h3>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-on-surface-muted">Nama Lengkap</label>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full pl-10 pr-4 py-2.5 bg-surface-subtle/40 border border-outline rounded-xl text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
                      placeholder="Masukkan nama lengkap..."
                    />
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-on-surface-muted" />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-on-surface-muted">Alamat Email</label>
                  <div className="relative">
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full pl-10 pr-4 py-2.5 bg-surface-subtle/40 border border-outline rounded-xl text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
                      placeholder="email@panyeppen.com"
                    />
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-on-surface-muted" />
                  </div>
                </div>
              </div>

              <div className="space-y-5">
                <h3 className="text-sm font-semibold text-on-surface pb-2 border-b border-outline-subtle">
                  Ubah Kata Sandi
                </h3>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-on-surface-muted">Password Baru</label>
                  <div className="relative">
                    <input
                      type="password"
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      className="w-full pl-10 pr-4 py-2.5 bg-surface-subtle/40 border border-outline rounded-xl text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
                      placeholder="Kosongkan jika tidak diubah"
                    />
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-on-surface-muted" />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-on-surface-muted">Konfirmasi Password</label>
                  <div className="relative">
                    <input
                      type="password"
                      value={formData.password_confirmation}
                      onChange={(e) =>
                        setFormData({ ...formData, password_confirmation: e.target.value })
                      }
                      className="w-full pl-10 pr-4 py-2.5 bg-surface-subtle/40 border border-outline rounded-xl text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
                      placeholder="Masukkan ulang password baru"
                    />
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-on-surface-muted" />
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-outline-subtle flex justify-end">
              <button
                type="submit"
                disabled={isLoading}
                className="inline-flex items-center gap-2 px-8 py-2.5 bg-primary hover:bg-primary-hover text-on-primary rounded-full text-xs font-semibold transition-colors disabled:opacity-50"
              >
                {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4" />}
                {isLoading ? 'Menyimpan...' : 'Perbarui Profil'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
