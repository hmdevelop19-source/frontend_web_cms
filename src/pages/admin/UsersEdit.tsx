import { ArrowLeft, Save, User as UserIcon, Mail, Shield, Key, RefreshCw } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api from '../../lib/api';
import type { User } from '../../types';

interface UserEditFormValues {
  name: string;
  email: string;
  password: string;
  password_confirmation: string;
  role: string;
  status: string;
}

interface ApiValidationError {
  response?: {
    data?: {
      message?: string;
    };
  };
}

export default function UsersEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [edits, setEdits] = useState<Partial<UserEditFormValues>>({});

  const { data: user, isLoading } = useQuery<User>({
    queryKey: ['admin-user', id],
    queryFn: async () => {
      const response = await api.get(`/users/${id}`);
      return response.data.data || response.data;
    },
    enabled: !!id,
  });

  const formData: UserEditFormValues = {
    name: edits.name ?? user?.name ?? '',
    email: edits.email ?? user?.email ?? '',
    password: edits.password ?? '',
    password_confirmation: edits.password_confirmation ?? '',
    role: edits.role ?? user?.role ?? 'editor',
    status: edits.status ?? user?.status ?? 'active',
  };

  const mutation = useMutation({
    mutationFn: (payload: Partial<UserEditFormValues>) => api.put(`/users/${id}`, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      queryClient.invalidateQueries({ queryKey: ['admin-user', id] });
      navigate('/admin/users');
    },
    onError: (error: ApiValidationError) => {
      alert('Gagal memperbarui pengguna: ' + (error.response?.data?.message || 'Terjadi kesalahan'));
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const dataToSend: Partial<UserEditFormValues> = { ...formData };
    if (!dataToSend.password) {
      delete dataToSend.password;
      delete dataToSend.password_confirmation;
    }
    mutation.mutate(dataToSend);
  };

  const loading = mutation.isPending;

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[360px] gap-3">
        <RefreshCw className="w-7 h-7 text-primary animate-spin" />
        <p className="text-on-surface-muted font-medium text-xs">Memuat Data...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-outline-subtle pb-6 text-left">
        <div className="flex items-center gap-3.5">
          <Link
            to="/admin/users"
            className="p-2.5 bg-surface border border-outline-subtle rounded-full text-on-surface-muted hover:text-primary hover:border-primary-border transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="font-headline text-2xl font-semibold text-on-surface tracking-tight">Edit Pengguna</h1>
            <p className="text-sm text-on-surface-muted mt-0.5">Perbarui informasi akun dan hak akses personel</p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleSubmit}
          disabled={loading}
          className="inline-flex items-center gap-2 px-6 py-2.5 bg-primary hover:bg-primary-hover text-on-primary rounded-full text-xs font-semibold transition-colors disabled:opacity-50"
        >
          {loading ? (
            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          Simpan Perubahan
        </button>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
        <div className="md:col-span-2 space-y-6">
          <div className="bg-surface p-6 rounded-2xl border border-outline-subtle shadow-[0_8px_30px_-12px_rgba(29,29,31,0.05)] space-y-5">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-on-surface-muted flex items-center gap-1.5">
                <UserIcon className="w-3.5 h-3.5 text-primary" /> Nama Lengkap
              </label>
              <input
                required
                type="text"
                className="w-full px-4 py-2.5 bg-surface-subtle/40 border border-outline rounded-xl text-sm font-medium focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
                value={formData.name}
                onChange={(e) => setEdits({ ...edits, name: e.target.value })}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-on-surface-muted flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-primary" /> Alamat Email
              </label>
              <input
                required
                type="email"
                className="w-full px-4 py-2.5 bg-surface-subtle/40 border border-outline rounded-xl text-sm font-medium focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
                value={formData.email}
                onChange={(e) => setEdits({ ...edits, email: e.target.value })}
              />
            </div>
          </div>

          <div className="bg-surface p-6 rounded-2xl border border-outline-subtle shadow-[0_8px_30px_-12px_rgba(29,29,31,0.05)] space-y-4">
            <div className="flex items-center gap-2">
              <Key className="w-4 h-4 text-primary" />
              <h2 className="text-xs font-semibold text-on-surface uppercase tracking-wider">Ganti Kata Sandi</h2>
            </div>
            <p className="text-xs text-on-surface-muted">Kosongkan jika tidak ingin mengubah kata sandi.</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-on-surface-muted">Kata Sandi Baru</label>
                <input
                  type="password"
                  className="w-full px-4 py-2.5 bg-surface-subtle/40 border border-outline rounded-xl text-sm font-medium outline-none focus:ring-2 focus:ring-primary/20"
                  value={formData.password}
                  onChange={(e) => setEdits({ ...edits, password: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-on-surface-muted">Konfirmasi</label>
                <input
                  type="password"
                  className="w-full px-4 py-2.5 bg-surface-subtle/40 border border-outline rounded-xl text-sm font-medium outline-none focus:ring-2 focus:ring-primary/20"
                  value={formData.password_confirmation}
                  onChange={(e) => setEdits({ ...edits, password_confirmation: e.target.value })}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-surface p-6 rounded-2xl border border-outline-subtle shadow-[0_8px_30px_-12px_rgba(29,29,31,0.05)] space-y-4">
            <label className="text-xs font-semibold text-on-surface flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5 text-primary" /> Hak Akses &amp; Status
            </label>

            <div className="space-y-1.5">
              <span className="text-xs font-medium text-on-surface-muted block">Peranan (Role)</span>
              <select
                className="w-full px-3.5 py-2.5 bg-surface-subtle/40 border border-outline rounded-xl text-sm font-medium outline-none focus:ring-2 focus:ring-primary/20"
                value={formData.role}
                onChange={(e) => setEdits({ ...edits, role: e.target.value })}
              >
                <option value="admin">Administrator</option>
                <option value="editor">Editor Konten</option>
                <option value="author">Penulis</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <span className="text-xs font-medium text-on-surface-muted block">Status Akun</span>
              <select
                className="w-full px-3.5 py-2.5 bg-surface-subtle/40 border border-outline rounded-xl text-sm font-medium outline-none focus:ring-2 focus:ring-primary/20"
                value={formData.status}
                onChange={(e) => setEdits({ ...edits, status: e.target.value })}
              >
                <option value="active">Aktif</option>
                <option value="inactive">Nonaktif</option>
              </select>
            </div>
          </div>

          <div className="bg-primary-tint p-5 rounded-2xl border border-primary-border">
            <div className="flex gap-3">
              <UserIcon className="w-6 h-6 text-primary shrink-0" />
              <p className="text-xs text-on-surface-muted leading-relaxed">
                Pastikan email unik dan peranan sesuai dengan tanggung jawab personel tersebut.
              </p>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
