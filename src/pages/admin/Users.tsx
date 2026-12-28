import { Search, UserPlus, Shield, Trash2, Edit3, LogOut } from 'lucide-react';
import Skeleton from '../../components/ui/Skeleton';
import TablePagination from '../../components/ui/TablePagination';
import { Link, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../lib/api';
import { useAuthStore } from '../../store/authStore';
import type { User, PaginatedResponse } from '../../types';

interface ApiValidationError {
  response?: {
    data?: {
      message?: string;
    };
  };
}

export default function Users() {
  const [searchTerm, setSearchTerm] = useState('');
  const [triggerSearch, setTriggerSearch] = useState('');
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const logout = useAuthStore((state) => state.logout);
  const currentUser = useAuthStore((state) => state.user);
  const { isAdmin, canWrite } = useAuthStore();
  const isSuperAdmin = isAdmin();

  const { data, isLoading } = useQuery<PaginatedResponse<User>>({
    queryKey: ['admin-users', page, perPage, triggerSearch],
    queryFn: async () => {
      const response = await api.get('/users', {
        params: { search: triggerSearch, page, per_page: perPage },
      });
      const resData = response.data;
      if (resData.meta) {
        return { ...resData.meta, data: resData.data, links: resData.links };
      }
      return resData;
    },
    enabled: isSuperAdmin,
  });

  useEffect(() => {
    if (!isSuperAdmin) {
      navigate('/admin/dashboard');
    }
  }, [isSuperAdmin, navigate]);

  const deleteMutation = useMutation({
    mutationFn: (id: number) => api.delete(`/users/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-users'] }),
    onError: (err: ApiValidationError) => {
      alert('Gagal menghapus pengguna. ' + (err.response?.data?.message || ''));
    },
  });

  const handleDelete = (targetUser: User) => {
    if (targetUser.id === currentUser?.id) {
      alert('Anda tidak bisa menghapus akun sendiri.');
      return;
    }

    if (window.confirm(`Apakah Anda yakin ingin menghapus akun ${targetUser.name}?`)) {
      deleteMutation.mutate(targetUser.id);
    }
  };

  const handleLogout = async () => {
    try {
      await api.post('/logout');
    } catch (e) {
      console.error('Logout error:', e);
    } finally {
      logout();
      navigate('/login');
    }
  };

  const hasWriteAccess = canWrite('users');
  const users = data?.data || [];
  const meta = data?.meta ?? data;

  return (
    <div className="max-w-7xl space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-outline-subtle pb-6">
        <div>
          <h1 className="font-headline text-2xl font-semibold text-on-surface tracking-tight">
            Manajemen Pengguna
          </h1>
          <p className="text-sm text-on-surface-muted mt-1">
            Kelola administrator, editor, dan hak akses staf pesantren
          </p>
        </div>

        {hasWriteAccess && (
          <Link
            to="/admin/users/create"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary hover:bg-primary-hover text-on-primary rounded-full text-xs font-semibold transition-colors"
          >
            <UserPlus className="w-4 h-4" /> Tambah Pengguna
          </Link>
        )}
      </div>

      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <form
          className="w-full sm:w-96 relative"
          onSubmit={(e) => {
            e.preventDefault();
            setTriggerSearch(searchTerm);
            setPage(1);
          }}
        >
          <input
            type="text"
            placeholder="Cari nama atau email..."
            className="w-full pl-10 pr-4 py-2.5 bg-surface border border-outline-subtle rounded-full text-sm text-on-surface focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <Search className="w-4 h-4 text-on-surface-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
        </form>
      </div>

      <div className="bg-surface border border-outline-subtle shadow-[0_8px_30px_-12px_rgba(29,29,31,0.05)] rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-surface-subtle/60 border-b border-outline-subtle">
              <tr>
                <th className="px-6 py-4 text-[11px] font-semibold text-on-surface-muted uppercase tracking-wider">
                  Informasi Personel
                </th>
                <th className="px-6 py-4 text-[11px] font-semibold text-on-surface-muted uppercase tracking-wider">
                  Hak Akses
                </th>
                <th className="px-6 py-4 text-[11px] font-semibold text-on-surface-muted uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-4 text-right text-[11px] font-semibold text-on-surface-muted uppercase tracking-wider">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-subtle">
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i}>
                    <td className="px-6 py-4">
                      <Skeleton variant="text" width="60%" />
                    </td>
                    <td className="px-6 py-4">
                      <Skeleton variant="text" width="40%" />
                    </td>
                    <td className="px-6 py-4">
                      <Skeleton variant="text" width="30%" />
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Skeleton variant="rectangular" width={80} height={32} className="rounded-lg inline-block" />
                    </td>
                  </tr>
                ))
              ) : users.length > 0 ? (
                users.map((userItem) => (
                  <tr key={userItem.id} className="group hover:bg-surface-subtle/40 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3.5">
                        <div className="w-10 h-10 rounded-full bg-primary-tint border border-primary-border flex items-center justify-center text-primary font-semibold">
                          {userItem.name.charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-on-surface truncate group-hover:text-primary transition-colors">
                            {userItem.name}
                          </p>
                          <p className="text-xs text-on-surface-muted mt-0.5 truncate">{userItem.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex px-3 py-1 rounded-full text-[11px] font-medium capitalize border ${
                          userItem.role === 'admin'
                            ? 'bg-primary-tint text-primary border-primary-border'
                            : userItem.role === 'editor'
                            ? 'bg-champagne-gold/20 text-on-surface border-champagne-gold/40'
                            : 'bg-surface-subtle text-on-surface-muted border-outline-subtle'
                        }`}
                      >
                        {userItem.role}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {userItem.status === 'active' ? (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-tint text-primary text-[11px] font-medium border border-primary-border">
                          <span className="w-1.5 h-1.5 rounded-full bg-primary" /> Aktif
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-3 py-1 rounded-full bg-surface-subtle text-on-surface-muted text-[11px] font-medium border border-outline-subtle">
                          Nonaktif
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-1.5">
                        {isSuperAdmin && (
                          <>
                            <Link
                              to={`/admin/users/edit/${userItem.id}`}
                              className="p-2 text-primary bg-primary-tint border border-primary-border rounded-full hover:bg-primary hover:text-on-primary transition-colors"
                              title="Edit Pengguna"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </Link>
                            <button
                              type="button"
                              disabled={userItem.id === currentUser?.id}
                              onClick={() => handleDelete(userItem)}
                              className="p-2 text-red-600 bg-red-50 rounded-full hover:bg-red-100 transition-colors disabled:opacity-30"
                              title="Hapus Pengguna"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} className="px-6 py-20 text-center">
                    <div className="flex flex-col items-center gap-3 text-on-surface-muted">
                      <Shield className="w-10 h-10 opacity-30" />
                      <p className="text-sm font-medium">Belum ada personel terdaftar</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Quick Profile Banner */}
      <div className="bg-primary rounded-2xl p-6 sm:p-8 text-white shadow-[0_14px_36px_-12px_rgba(11,79,60,0.35)]">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-white/12 border border-white/20 flex items-center justify-center text-champagne-gold text-xl font-semibold">
              {currentUser?.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <h2 className="font-title text-lg font-semibold">Pusat Kendali Profil</h2>
              <p className="text-white/75 text-xs mt-0.5">
                Masuk sebagai <span className="text-champagne-gold font-medium">{currentUser?.name}</span> •{' '}
                <span className="uppercase">{currentUser?.role}</span>
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link
              to="/admin/profile"
              className="bg-white/15 hover:bg-white/25 px-5 py-2.5 rounded-full text-xs font-medium transition-colors border border-white/15 inline-flex items-center gap-2"
            >
              <Edit3 className="w-3.5 h-3.5 text-champagne-gold" /> Perbarui Profil
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="bg-red-500/20 hover:bg-red-500/35 px-5 py-2.5 rounded-full text-xs font-medium transition-colors border border-red-400/25 inline-flex items-center gap-2"
            >
              <LogOut className="w-3.5 h-3.5 text-red-200" /> Akhiri Sesi
            </button>
          </div>
        </div>
      </div>

      {meta && (
        <TablePagination
          currentPage={meta.current_page ?? 1}
          lastPage={meta.last_page ?? 1}
          total={meta.total ?? 0}
          perPage={perPage}
          onPageChange={(p) => {
            setPage(p);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onPerPageChange={setPerPage}
        />
      )}
    </div>
  );
}
