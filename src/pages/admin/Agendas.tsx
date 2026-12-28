import { Search, CalendarDays, Trash2, Edit3, ExternalLink, Plus, RefreshCw, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../lib/api';
import { useAuthStore } from '../../store/authStore';
import {
  formatGregorianFullID,
  formatHijriArabic,
  gregorianToHijri,
  type HijriCalendarApiResponse,
} from '../../lib/hijriCalendar';
import type { Agenda, PaginatedResponse } from '../../types';
import Skeleton from '../../components/ui/Skeleton';
import TablePagination from '../../components/ui/TablePagination';

export default function Agendas() {
  const [searchTerm, setSearchTerm] = useState('');
  const [triggerSearch, setTriggerSearch] = useState('');
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [isTrashView, setIsTrashView] = useState(false);
  const queryClient = useQueryClient();

  const queryKey = ['admin-agendas', page, perPage, triggerSearch, isTrashView] as const;

  const { data, isLoading } = useQuery<PaginatedResponse<Agenda>>({
    queryKey,
    queryFn: async () => {
      const response = await api.get('/agendas', {
        params: {
          search: triggerSearch,
          page,
          per_page: perPage,
          trashed: isTrashView ? 'true' : undefined,
        },
      });
      const resData = response.data;
      if (resData.meta) {
        return { ...resData.meta, data: resData.data, links: resData.links };
      }
      return resData;
    },
  });

  const { data: hijriCalendarData } = useQuery<HijriCalendarApiResponse>({
    queryKey: ['public-hijri-calendar'],
    queryFn: async () => {
      const response = await api.get('/public/hijri-calendar');
      return response.data;
    },
    staleTime: 6 * 60 * 60 * 1000,
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => api.delete(`/agendas/${id}`),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ['admin-agendas'] });
      const previousData = queryClient.getQueryData<PaginatedResponse<Agenda>>(queryKey);
      queryClient.setQueryData<PaginatedResponse<Agenda>>(queryKey, (old) => {
        if (!old) return old;
        return {
          ...old,
          data: old.data.filter((row) => row.id !== id),
          total: (old.total || 0) - 1,
        };
      });
      return { previousData };
    },
    onError: (_err, _id, context) => {
      queryClient.setQueryData(queryKey, context?.previousData);
      alert('Gagal menghapus agenda.');
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-agendas'] });
    },
  });

  const restoreMutation = useMutation({
    mutationFn: (id: number) => api.post(`/agendas/${id}/restore`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-agendas'] }),
    onError: () => alert('Gagal mengembalikan agenda.'),
  });

  const forceDeleteMutation = useMutation({
    mutationFn: (id: number) => api.delete(`/agendas/${id}/force`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-agendas'] }),
    onError: () => alert('Gagal menghapus permanen agenda.'),
  });

  const statusToggleMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: 'published' | 'draft' }) =>
      api.put(`/agendas/${id}`, { status }),
    onMutate: async ({ id, status }) => {
      await queryClient.cancelQueries({ queryKey: ['admin-agendas'] });
      const previousData = queryClient.getQueryData<PaginatedResponse<Agenda>>(queryKey);
      queryClient.setQueryData<PaginatedResponse<Agenda>>(queryKey, (old) => {
        if (!old) return old;
        return {
          ...old,
          data: old.data.map((row) => (row.id === id ? { ...row, status } : row)),
        };
      });
      return { previousData };
    },
    onError: (_err, _variables, context) => {
      queryClient.setQueryData(queryKey, context?.previousData);
      alert('Gagal memperbarui status agenda.');
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-agendas'] });
    },
  });

  const handleStatusToggle = (row: Agenda) => {
    const newStatus = row.status === 'published' ? 'draft' : 'published';
    statusToggleMutation.mutate({ id: row.id, status: newStatus });
  };

  const handleDelete = (id: number) => {
    if (isTrashView) {
      if (window.confirm('Hapus agenda ini secara permanen? Tindakan ini tidak dapat dibatalkan.')) {
        forceDeleteMutation.mutate(id);
      }
    } else if (window.confirm('Pindahkan agenda ini ke tong sampah?')) {
      deleteMutation.mutate(id);
    }
  };

  const handleRestore = (id: number) => {
    if (window.confirm('Kembalikan agenda ini dari tong sampah?')) {
      restoreMutation.mutate(id);
    }
  };

  const agendas = data?.data || [];
  const meta = data;
  const { canWrite } = useAuthStore();
  const hasWriteAccess = canWrite('agendas');

  return (
    <div className="max-w-7xl space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-outline-subtle pb-6">
        <div>
          <h1 className="font-headline text-2xl font-semibold text-on-surface tracking-tight">
            Manajemen Agenda
          </h1>
          <p className="text-sm text-on-surface-muted mt-1">
            Kelola jadwal kegiatan Masehi &amp; Hijriah pesantren
          </p>
        </div>

        {hasWriteAccess && (
          <Link
            to="/admin/agendas/create"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary hover:bg-primary-hover text-on-primary rounded-full text-xs font-semibold transition-colors shadow-xs"
          >
            <Plus className="w-4 h-4" /> Tambah Agenda
          </Link>
        )}
      </div>

      {/* Control Bar */}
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
              placeholder="Cari agenda atau acara..."
              className="w-full pl-10 pr-4 py-2.5 bg-surface border border-outline-subtle rounded-full text-sm text-on-surface focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors outline-none"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <Search className="w-4 h-4 text-on-surface-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
          </form>

          <button
            type="button"
            onClick={() => queryClient.invalidateQueries({ queryKey: ['admin-agendas'] })}
            className="self-end sm:self-auto p-2.5 text-on-surface-muted hover:text-primary rounded-full transition-colors border border-outline-subtle bg-surface"
            title="Refresh Data"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Table Section */}
      <div className="bg-surface border border-outline-subtle shadow-[0_8px_30px_-12px_rgba(29,29,31,0.05)] rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-surface-subtle/60 border-b border-outline-subtle">
              <tr>
                <th className="px-6 py-4 text-[11px] font-semibold text-on-surface-muted uppercase tracking-wider">
                  Informasi Kegiatan
                </th>
                <th className="px-6 py-4 text-[11px] font-semibold text-on-surface-muted uppercase tracking-wider">
                  Waktu (Masehi / Hijriah) &amp; Lokasi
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
                      <Skeleton variant="text" width="70%" height={20} />
                    </td>
                    <td className="px-6 py-4">
                      <Skeleton variant="text" width="60%" />
                    </td>
                    <td className="px-6 py-4">
                      <Skeleton variant="text" width="40%" />
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Skeleton variant="rectangular" width={80} height={32} className="rounded-lg inline-block" />
                    </td>
                  </tr>
                ))
              ) : agendas.length > 0 ? (
                agendas.map((row) => {
                  const iso = row.event_date ? row.event_date.slice(0, 10) : '';
                  const hijri = iso ? gregorianToHijri(iso, hijriCalendarData?.taqwim) : null;
                  return (
                    <tr key={row.id} className="group hover:bg-surface-subtle/40 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3.5">
                          <div className="w-10 h-10 rounded-xl bg-primary-tint border border-primary-border flex items-center justify-center text-primary shrink-0">
                            <CalendarDays className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-on-surface truncate group-hover:text-primary transition-colors">
                              {row.title}
                            </p>
                            <p className="text-xs text-on-surface-muted mt-0.5 truncate">/{row.slug}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-medium text-on-surface tabular-nums">
                            <Clock className="w-3.5 h-3.5 text-champagne-gold shrink-0" />
                            <span>{iso ? formatGregorianFullID(iso) : '-'}</span>
                            {hijri && (
                              <span
                                dir="rtl"
                                lang="ar"
                                style={{ fontFamily: '"Noto Naskh Arabic", "Inter", sans-serif' }}
                                className="text-primary font-semibold"
                              >
                                {formatHijriArabic(hijri)}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-on-surface-muted ml-5">
                            {row.location || 'Lokasi belum ditentukan'}
                          </p>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <button
                          type="button"
                          onClick={() => handleStatusToggle(row)}
                          disabled={statusToggleMutation.isPending}
                          className="cursor-pointer"
                        >
                          {row.status === 'published' ? (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-tint text-primary text-[11px] font-medium border border-primary-border">
                              <span className="w-1.5 h-1.5 rounded-full bg-primary" /> Aktif
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-subtle text-on-surface-muted text-[11px] font-medium border border-outline-subtle">
                              <span className="w-1.5 h-1.5 rounded-full bg-on-surface-muted/50" /> Draf
                            </span>
                          )}
                        </button>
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
                                to={`/admin/agendas/edit/${row.id}`}
                                className="p-2 text-primary bg-primary-tint border border-primary-border rounded-full hover:bg-primary hover:text-on-primary transition-colors"
                                title="Edit Agenda"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </Link>
                              <a
                                href={`/agenda/${row.slug}`}
                                target="_blank"
                                rel="noreferrer"
                                className="p-2 text-on-surface-muted bg-surface-subtle border border-outline-subtle rounded-full hover:text-primary transition-colors"
                                title="Lihat Publik"
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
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
                  );
                })
              ) : (
                <tr>
                  <td colSpan={4} className="px-6 py-20 text-center">
                    <div className="flex flex-col items-center gap-3 text-on-surface-muted">
                      <CalendarDays className="w-10 h-10 opacity-30" />
                      <p className="text-sm font-medium">Belum ada agenda ditemukan</p>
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
