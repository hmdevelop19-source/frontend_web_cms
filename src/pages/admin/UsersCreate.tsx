import { useState } from 'react';
import { UserPlus, ArrowLeft, Shield, Mail, Lock, User as UserIcon, Loader2, Save } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../lib/api';
import type { User } from '../../types';

interface UserFormValues {
  name: string;
  email: string;
  password: string;
  role: 'admin' | 'editor' | 'author';
  status: 'active' | 'inactive';
}

interface ApiValidationError {
  response?: {
    data?: {
      message?: string;
    };
  };
}

export default function UsersCreate() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const isEdit = Boolean(id);

  const [edits, setEdits] = useState<Partial<UserFormValues>>({});
  const [error, setError] = useState<string | null>(null);

  const { data: user, isLoading: isFetching } = useQuery<User>({
    queryKey: ['admin-user', id],
    queryFn: async () => {
      const response = await api.get(`/users/${id}`);
      return response.data.data || response.data;
    },
    enabled: isEdit,
  });

  const formData: UserFormValues = {
    name: edits.name ?? user?.name ?? '',
    email: edits.email ?? user?.email ?? '',
    password: edits.password ?? '',
    role: (edits.role ?? (user?.role as UserFormValues['role'])) || 'author',
    status: (edits.status ?? (user?.status as UserFormValues['status'])) || 'active',
  };

  const mutation = useMutation({
    mutationFn: (payload: UserFormValues) => {
      const body: Partial<UserFormValues> = { ...payload };
      if (isEdit && !body.password) delete body.password;
      return isEdit ? api.put(`/users/${id}`, body) : api.post('/users', body);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      if (id) queryClient.invalidateQueries({ queryKey: ['admin-user', id] });
      navigate('/admin/users');
    },
    onError: (err: ApiValidationError) => {
      setError(err.response?.data?.message || 'Gagal menyimpan data pengguna.');
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    mutation.mutate(formData);
  };

  if (isFetching) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[360px]">
        <Loader2 className="w-7 h-7 animate-spin text-primary mb-3" />
        <p className="text-on-surface-muted text-xs font-medium">Memuat data pengguna...</p>
      </div>
    );
  }

  const isLoading = mutation.isPending;

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-outline-subtle pb-6">
        <div className="flex items-center gap-3.5">
          <Link
            to="/admin/users"
            className="p-2.5 bg-surface border border-outline-subtle rounded-full text-on-surface-muted hover:text-primary hover:border-primary-border transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="font-headline text-2xl font-semibold text-on-surface tracking-tight">
              {isEdit ? 'Sunting Pengguna' : 'Tambah Pengguna Baru'}
            </h1>
            <p className="text-sm text-on-surface-muted mt-0.5">
              {isEdit
                ? 'Perbarui informasi akun dan hak akses pengguna ini.'
                : 'Buat akun baru untuk staf atau pengurus konten.'}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          {error && (
            <span className="text-red-600 text-xs font-medium bg-red-50 px-3 py-1.5 rounded-full border border-red-200">
              {error}
            </span>
          )}
          <Link
            to="/admin/users"
            className="bg-surface border border-outline-subtle text-on-surface px-5 py-2.5 rounded-full text-xs font-medium hover:bg-surface-subtle transition-colors"
          >
            Batalkan
          </Link>
          <button
            type="submit"
            form="user-form"
            disabled={isLoading}
            className="bg-primary hover:bg-primary-hover text-on-primary px-6 py-2.5 rounded-full text-xs font-semibold transition-colors inline-flex items-center gap-2 disabled:opacity-50"
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : isEdit ? (
              <Save className="w-4 h-4" />
            ) : (
              <UserPlus className="w-4 h-4" />
            )}
            {isEdit ? 'Simpan Perubahan' : 'Tambah Pengguna'}
          </button>
        </div>
      </div>

      <form id="user-form" onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-surface border border-outline-subtle shadow-[0_8px_30px_-12px_rgba(29,29,31,0.05)] rounded-2xl overflow-hidden">
          <div className="border-b border-outline-subtle px-6 py-4 bg-surface-subtle/40">
            <h2 className="text-xs font-semibold text-on-surface uppercase tracking-wider flex items-center gap-2">
              <UserIcon className="w-3.5 h-3.5 text-primary" /> Informasi Pribadi
            </h2>
          </div>
          <div className="p-6 space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-on-surface-muted block">Nama Lengkap</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setEdits({ ...edits, name: e.target.value })}
                  required
                  placeholder="Contoh: Ahmad Faisal, S.Pd"
                  className="w-full border border-outline bg-surface-subtle/40 rounded-xl px-4 py-2.5 text-sm font-medium text-on-surface focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-on-surface-muted block">Alamat Email</label>
                <div className="relative">
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setEdits({ ...edits, email: e.target.value })}
                    required
                    placeholder="email@panyeppen.com"
                    className="w-full border border-outline bg-surface-subtle/40 rounded-xl px-4 py-2.5 pl-10 text-sm font-medium text-on-surface focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
                  />
                  <Mail className="w-4 h-4 text-on-surface-muted absolute left-3.5 top-3" />
                </div>
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-on-surface-muted block">
                {isEdit ? 'Kata Sandi Baru (Kosongkan jika tidak diganti)' : 'Kata Sandi'}
              </label>
              <div className="relative">
                <input
                  type="password"
                  value={formData.password}
                  onChange={(e) => setEdits({ ...edits, password: e.target.value })}
                  required={!isEdit}
                  placeholder="••••••••"
                  className="w-full border border-outline bg-surface-subtle/40 rounded-xl px-4 py-2.5 pl-10 text-sm font-medium text-on-surface focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
                />
                <Lock className="w-4 h-4 text-on-surface-muted absolute left-3.5 top-3" />
              </div>
              <p className="text-[11px] text-on-surface-muted">Gunakan minimal 8 karakter.</p>
            </div>
          </div>
        </div>

        <div className="bg-surface border border-outline-subtle shadow-[0_8px_30px_-12px_rgba(29,29,31,0.05)] rounded-2xl overflow-hidden">
          <div className="border-b border-outline-subtle px-6 py-4 bg-surface-subtle/40">
            <h2 className="text-xs font-semibold text-on-surface uppercase tracking-wider flex items-center gap-2">
              <Shield className="w-3.5 h-3.5 text-primary" /> Hak Akses
            </h2>
          </div>
          <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2.5">
              <label className="text-xs font-medium text-on-surface-muted block">Peran / Role</label>
              {[
                { id: 'admin', label: 'Administrator', desc: 'Akses penuh ke seluruh sistem.' },
                { id: 'editor', label: 'Editor', desc: 'Kelola konten milik sendiri & orang lain.' },
                { id: 'author', label: 'Penulis', desc: 'Tulis dan kelola konten milik sendiri.' },
              ].map((role) => (
                <label
                  key={role.id}
                  className={`flex items-center gap-3 p-3.5 border rounded-xl cursor-pointer transition-colors ${
                    formData.role === role.id
                      ? 'border-primary-border bg-primary-tint'
                      : 'border-outline-subtle hover:bg-surface-subtle/50'
                  }`}
                >
                  <input
                    type="radio"
                    name="role"
                    value={role.id}
                    checked={formData.role === role.id}
                    onChange={() => setEdits({ ...edits, role: role.id as UserFormValues['role'] })}
                    className="w-4 h-4 text-primary focus:ring-primary"
                  />
                  <div>
                    <span className="text-sm font-semibold text-on-surface block">{role.label}</span>
                    <span className="text-xs text-on-surface-muted">{role.desc}</span>
                  </div>
                </label>
              ))}
            </div>

            <div className="space-y-2.5">
              <label className="text-xs font-medium text-on-surface-muted block">Status Akun</label>
              <div className="bg-surface-subtle/50 rounded-xl p-5 border border-outline-subtle space-y-3">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="radio"
                    name="status"
                    value="active"
                    checked={formData.status === 'active'}
                    onChange={() => setEdits({ ...edits, status: 'active' })}
                    className="w-4 h-4 text-primary focus:ring-primary"
                  />
                  <span
                    className={`text-xs font-medium px-3 py-1 rounded-full border ${
                      formData.status === 'active'
                        ? 'bg-primary-tint text-primary border-primary-border'
                        : 'bg-surface text-on-surface-muted border-outline-subtle'
                    }`}
                  >
                    Aktif
                  </span>
                </label>
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="radio"
                    name="status"
                    value="inactive"
                    checked={formData.status === 'inactive'}
                    onChange={() => setEdits({ ...edits, status: 'inactive' })}
                    className="w-4 h-4 text-primary focus:ring-primary"
                  />
                  <span
                    className={`text-xs font-medium px-3 py-1 rounded-full border ${
                      formData.status === 'inactive'
                        ? 'bg-red-50 text-red-600 border-red-200'
                        : 'bg-surface text-on-surface-muted border-outline-subtle'
                    }`}
                  >
                    Nonaktif
                  </span>
                </label>
                <p className="text-xs text-on-surface-muted pt-1 leading-relaxed">
                  Akun nonaktif tidak dapat masuk ke CMS.
                </p>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
