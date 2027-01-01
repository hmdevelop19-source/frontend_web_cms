import { Search, FileText, Trash2, Edit3, Globe, Navigation, Plus, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../lib/api';
import { useAuthStore } from '../../store/authStore';
import type { Page, PaginatedResponse } from '../../types';
import Skeleton from '../../components/ui/Skeleton';
import TablePagination from '../../components/ui/TablePagination';

interface ApiValidationError {
  response?: {
    data?: {
      message?: string;
    };
  };
}

export default function Pages() {
  const [searchTerm, setSearchTerm] = useState('');
  const [triggerSearch, setTriggerSearch] = useState('');
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [isTrashView, setIsTrashView] = useState(false);
  const queryClient = useQueryClient();

  const { canWrite } = useAuthStore();
  const hasWriteAccess = canWrite('pages');

  const { data, isLoading } = useQuery<PaginatedResponse<Page>>({
    queryKey: ['admin-pages', page, perPage, triggerSearch, isTrashView],
    queryFn: async () => {
      const response = await api.get('/pages', {
        params: {
          search: triggerSearch,
          page,
          per_page: perPage,
          trashed: isTrashView ? 'true' : undefined,
        },
      });
      return response.data;
    },
  });

  const refreshPages = () => {
    for (const key of ['admin-pages', 'admin-menus', 'public-menus', 'public-page']) {
      queryClient.invalidateQueries({ queryKey: [key] });
    }
  };

  const deleteMutation = useMutation({
    mutationFn: (id: number) => api.delete(`/pages/${id}`),
    onSuccess: refreshPages,
    onError: (err: ApiValidationError) => {
      alert('Gagal menghapus laman. ' + (err.response?.data?.message || ''));
    },
  });

  const restoreMutation = useMutation({
    mutationFn: (id: number) => api.post(`/pages/${id}/restore`),
    onSuccess: refreshPages,
    onError: () => alert('Gagal mengembalikan laman.'),
  });

  const forceDeleteMutation = useMutation({
    mutationFn: (id: number) => api.delete(`/pages/${id}/force`),
    onSuccess: refreshPages,
    onError: () => alert('Gagal menghapus permanen laman.'),
  });

  const handleDelete = (id: number) => {
    if (isTrashView) {
      if (window.confirm('Hapus laman ini secara permanen? Tindakan ini tidak dapat dibatalkan.')) {
        forceDeleteMutation.mutate(id);
      }
    } else if (window.confirm('Pindahkan laman ini ke tong sampah? Menunya ikut disembunyikan dari situs.')) {
      deleteMutation.mutate(id);
    }
  };

  const handleRestore = (id: number) => {
    if (window.confirm('Kembalikan laman ini dari tong sampah?')) {
      restoreMutation.mutate(id);
    }
  };

  const pages = data?.data || [];
  const meta = data?.meta ?? data;

  return (
    <div className="max-w-7xl space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-outline-subtle pb-6">
        <div>
          <h1 className="font-headline text-2xl font-semibold text-on-surface tracking-tight">Laman Statis</h1>
          <p className="text-sm text-on-surface-muted mt-1">
            Kelola konten halaman utama seperti Profil, Sejarah, dan Visi Misi
          </p>
        </div>

        {hasWriteAccess && (
          <Link
            to="/admin/pages/create"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary hover:bg-primary-hover text-on-primary rounded-full text-xs font-semibold transition-colors"
          >
            <Plus className="w-4 h-4" /> Buat Laman Baru
          </Link>
        )}
      </div>

      <div className="flex flex-col gap-4">
        <div className="flex border-b border-outline-subtle">
          <button
            type="button"
            onClick={() => {
              setIsTrashView(false);
              setPage(1);
            }}
            className={`px-5 py-2.5 text-sm font-medium border-b-2 transition-colors ${
              !isTrashView
                ? 'border-primary text-primary'
                : 'border-transparent text-on-surface-muted hover:text-on-surface'
            }`}
          >
            Semua
          </button>
          <button
            type="button"
            onClick={() => {
              setIsTrashView(true);
              setPage(1);
            }}
            className={`px-5 py-2.5 text-sm font-medium border-b-2 transition-colors ${
              isTrashView
                ? 'border-red-500 text-red-600'
                : 'border-transparent text-on-surface-muted hover:text-on-surface'
            }`}
          >
            Tong Sampah
          </button>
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
              placeholder="Cari laman statis..."
              className="w-full pl-10 pr-4 py-2.5 bg-surface border border-outline-subtle rounded-full text-sm text-on-surface focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors outline-none"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <Search className="w-4 h-4 text-on-surface-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
          </form>

          <button
            type="button"
            onClick={() => queryClient.invalidateQueries({ queryKey: ['admin-pages'] })}
            className="self-end sm:self-auto p-2.5 text-on-surface-muted hover:text-primary rounded-full transition-colors border border-outline-subtle bg-surface"
            title="Refresh Data"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      <div className="bg-surface border border-outline-subtle shadow-[0_8px_30px_-12px_rgba(29,29,31,0.05)] rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-surface-subtle/60 border-b border-outline-subtle">
              <tr>
                <th className="px-6 py-4 text-[11px] font-semibold text-on-surface-muted uppercase tracking-wider">
                  Judul Laman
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
                      <Skeleton variant="text" width="60%" height={20} />
                    </td>
                    <td className="px-6 py-4">
                      <Skeleton variant="text" width="30%" />
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Skeleton variant="rectangular" width={80} height={32} className="rounded-lg inline-block" />
                    </td>
                  </tr>
                ))
              ) : pages.length > 0 ? (
                pages.map((row) => (
                  <tr key={row.id} className="group hover:bg-surface-subtle/40 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3.5">
                        <div className="w-10 h-10 rounded-xl bg-primary-tint border border-primary-border flex items-center justify-center text-primary shrink-0">
                          <FileText className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-on-surface truncate group-hover:text-primary transition-colors">
                            {row.title}
                          </p>
                          <code className="text-xs text-primary/70 font-mono block mt-0.5">/profil/{row.slug}</code>
                          {row.menu?.is_active && (
                            <span className="inline-flex items-center gap-1 text-[11px] text-on-surface-muted mt-1">
                              <Navigation className="w-3 h-3" /> Menu:{' '}
                              {row.menu.parent ? `${row.menu.parent.label} › ${row.menu.label}` : row.menu.label}
                            </span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col gap-1">
                        {row.status === 'published' ? (
                          <span className="inline-flex items-center gap-1.5 text-primary text-xs font-medium">
                            <span className="w-1.5 h-1.5 rounded-full bg-primary" /> Terbit
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 text-on-surface-muted text-xs font-medium">
                            Draf
                          </span>
                        )}
                        <span className="text-[11px] text-on-surface-muted">
                          {new Date(row.updated_at).toLocaleDateString('id-ID', {
                            day: '2-digit',
                            month: 'long',
                            year: 'numeric',
                          })}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-1.5">
                        {isTrashView ? (
                          <>
                            <button
                              type="button"
                              onClick={() => handleRestore(row.id)}
                              className="p-2 text-primary bg-primary-tint border border-primary-border rounded-full hover:bg-primary hover:text-on-primary transition-colors"
                              title="Kembalikan"
                            >
                              <RefreshCw className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(row.id)}
                              className="p-2 text-red-600 bg-red-50 rounded-full hover:bg-red-100 transition-colors"
                              title="Hapus Permanen"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </>
                        ) : (
                          <>
                            <Link
                              to={`/admin/pages/edit/${row.id}`}
                              className="p-2 text-primary bg-primary-tint border border-primary-border rounded-full hover:bg-primary hover:text-on-primary transition-colors"
                              title="Edit Laman"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </Link>
                            <a
                              href={`/profil/${row.slug}`}
                              target="_blank"
                              rel="noreferrer"
                              className="p-2 text-on-surface-muted bg-surface-subtle border border-outline-subtle rounded-full hover:text-primary transition-colors"
                              title="Lihat Publik"
                            >
                              <Globe className="w-3.5 h-3.5" />
                            </a>
                            <button
                              type="button"
                              onClick={() => handleDelete(row.id)}
                              className="p-2 text-red-600 bg-red-50 rounded-full hover:bg-red-100 transition-colors"
                              title="Pindah ke Tong Sampah"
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
                  <td colSpan={3} className="px-6 py-20 text-center">
                    <div className="flex flex-col items-center gap-3 text-on-surface-muted">
                      <FileText className="w-10 h-10 opacity-30" />
                      <p className="text-sm font-medium">Belum ada laman ditemukan</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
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
