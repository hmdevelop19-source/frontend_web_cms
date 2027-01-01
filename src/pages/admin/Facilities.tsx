import { Search, Building2, Trash2, Edit2, Plus, RefreshCw, GripVertical, CheckCircle2, XCircle } from 'lucide-react';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../lib/api';
import { useAuthStore } from '../../store/authStore';
import Skeleton from '../../components/ui/Skeleton';
import TablePagination from '../../components/ui/TablePagination';
import { Link } from 'react-router-dom';

interface FacilityItem {
  id: number;
  title: string;
  slug: string;
  description: string;
  image_url: string | null;
  icon: string | null;
  order: number;
  is_active: boolean;
}

export default function Facilities() {
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const queryClient = useQueryClient();
  const { canWrite } = useAuthStore();
  const hasWriteAccess = canWrite('facilities');

  const { data: facilities = [], isLoading } = useQuery<FacilityItem[]>({
    queryKey: ['admin-facilities'],
    queryFn: async () => {
      const response = await api.get('/facilities');
      return response.data;
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => api.delete(`/facilities/${id}`),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ['admin-facilities'] });
      const previousData = queryClient.getQueryData<FacilityItem[]>(['admin-facilities']);
      queryClient.setQueryData<FacilityItem[]>(['admin-facilities'], (old) =>
        old?.filter((f) => f.id !== id)
      );
      return { previousData };
    },
    onError: (_err, _id, context) => {
      queryClient.setQueryData(['admin-facilities'], context?.previousData);
      alert('Gagal menghapus fasilitas.');
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['admin-facilities'] }),
  });

  const toggleStatusMutation = useMutation({
    mutationFn: ({ id, is_active }: { id: number; is_active: boolean }) =>
      api.put(`/facilities/${id}`, { is_active }),
    onMutate: async ({ id, is_active }) => {
      await queryClient.cancelQueries({ queryKey: ['admin-facilities'] });
      const previousData = queryClient.getQueryData<FacilityItem[]>(['admin-facilities']);
      queryClient.setQueryData<FacilityItem[]>(['admin-facilities'], (old) =>
        old?.map((f) => (f.id === id ? { ...f, is_active } : f))
      );
      return { previousData };
    },
    onError: (_err, _vars, context) => {
      queryClient.setQueryData(['admin-facilities'], context?.previousData);
      alert('Gagal mengubah status fasilitas.');
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['admin-facilities'] }),
  });

  const handleDelete = (id: number) => {
    if (window.confirm('Hapus fasilitas ini?')) {
      deleteMutation.mutate(id);
    }
  };

  const filteredFacilities = facilities.filter((f) =>
    f.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const paginatedFacilities = filteredFacilities.slice((page - 1) * perPage, page * perPage);
  const totalPages = Math.max(1, Math.ceil(filteredFacilities.length / perPage));

  return (
    <div className="max-w-7xl space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-outline-subtle pb-6 text-left">
        <div>
          <h1 className="font-headline text-2xl font-semibold text-on-surface tracking-tight">
            Fasilitas Pesantren
          </h1>
          <p className="text-sm text-on-surface-muted mt-1">
            Kelola daftar gedung, sarana prasarana, dan fasilitas pendukung lainnya
          </p>
        </div>

        {hasWriteAccess && (
          <Link
            to="/admin/facilities/create"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary hover:bg-primary-hover text-on-primary rounded-full text-xs font-semibold transition-colors"
          >
            <Plus className="w-4 h-4" /> Tambah Fasilitas
          </Link>
        )}
      </div>

      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="w-full sm:w-96 relative">
          <input
            type="text"
            placeholder="Cari fasilitas..."
            className="w-full pl-10 pr-4 py-2.5 bg-surface border border-outline-subtle rounded-full text-sm text-on-surface focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setPage(1);
            }}
          />
          <Search className="w-4 h-4 text-on-surface-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
        </div>

        <button
          type="button"
          onClick={() => queryClient.invalidateQueries({ queryKey: ['admin-facilities'] })}
          className="self-end sm:self-auto p-2.5 text-on-surface-muted hover:text-primary rounded-full transition-colors border border-outline-subtle bg-surface"
        >
          <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      <div className="bg-surface border border-outline-subtle shadow-[0_8px_30px_-12px_rgba(29,29,31,0.05)] rounded-2xl overflow-hidden text-left">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-surface-subtle/60 border-b border-outline-subtle">
              <tr>
                <th className="px-6 py-4 text-[11px] font-semibold text-on-surface-muted uppercase tracking-wider w-10">
                  #
                </th>
                <th className="px-6 py-4 text-[11px] font-semibold text-on-surface-muted uppercase tracking-wider">
                  Informasi Fasilitas
                </th>
                <th className="px-6 py-4 text-[11px] font-semibold text-on-surface-muted uppercase tracking-wider text-center">
                  Urutan
                </th>
                <th className="px-6 py-4 text-[11px] font-semibold text-on-surface-muted uppercase tracking-wider text-center">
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
                      <Skeleton variant="text" width={20} />
                    </td>
                    <td className="px-6 py-4">
                      <Skeleton variant="text" width="60%" height={20} />
                    </td>
                    <td className="px-6 py-4">
                      <Skeleton variant="text" width="20%" className="mx-auto" />
                    </td>
                    <td className="px-6 py-4 text-center">
                      <Skeleton variant="rectangular" width={60} height={24} className="rounded-full mx-auto" />
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Skeleton variant="rectangular" width={80} height={32} className="rounded-lg inline-block" />
                    </td>
                  </tr>
                ))
              ) : paginatedFacilities.length > 0 ? (
                paginatedFacilities.map((f) => (
                  <tr key={f.id} className="group hover:bg-surface-subtle/40 transition-colors">
                    <td className="px-6 py-4">
                      <GripVertical className="w-4 h-4 text-on-surface-muted/40" />
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3.5">
                        {f.image_url ? (
                          <img
                            src={f.image_url}
                            alt={f.title}
                            className="w-11 h-11 rounded-xl object-cover border border-outline-subtle shrink-0"
                          />
                        ) : (
                          <div className="w-11 h-11 rounded-xl bg-primary-tint border border-primary-border flex items-center justify-center text-primary shrink-0">
                            <Building2 className="w-5 h-5" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-on-surface truncate group-hover:text-primary transition-colors">
                            {f.title}
                          </p>
                          <p className="text-xs text-on-surface-muted mt-0.5 truncate">
                            Ikon: {f.icon || 'Default'}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className="text-xs font-medium text-on-surface-muted bg-surface-subtle px-2.5 py-1 rounded-full border border-outline-subtle tabular-nums">
                        {f.order}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <button
                        type="button"
                        onClick={() => toggleStatusMutation.mutate({ id: f.id, is_active: !f.is_active })}
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-medium border transition-colors ${
                          f.is_active
                            ? 'bg-primary-tint text-primary border-primary-border'
                            : 'bg-surface-subtle text-on-surface-muted border-outline-subtle'
                        }`}
                      >
                        {f.is_active ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                        {f.is_active ? 'Aktif' : 'Nonaktif'}
                      </button>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-1.5">
                        <Link
                          to={`/admin/facilities/edit/${f.id}`}
                          className="p-2 text-primary bg-primary-tint border border-primary-border rounded-full hover:bg-primary hover:text-on-primary transition-colors"
                          title="Edit Fasilitas"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDelete(f.id)}
                          className="p-2 text-red-600 bg-red-50 rounded-full hover:bg-red-100 transition-colors"
                          title="Hapus Fasilitas"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="px-6 py-20 text-center">
                    <div className="flex flex-col items-center gap-3 text-on-surface-muted">
                      <Building2 className="w-10 h-10 opacity-30" />
                      <p className="text-sm font-medium">Belum ada fasilitas ditemukan</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <TablePagination
        currentPage={page}
        lastPage={totalPages}
        total={filteredFacilities.length}
        perPage={perPage}
        onPageChange={(p) => {
          setPage(p);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onPerPageChange={(pp) => {
          setPerPage(pp);
          setPage(1);
        }}
      />
    </div>
  );
}
