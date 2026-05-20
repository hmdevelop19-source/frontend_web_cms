import { Search, Megaphone, Trash2, Edit3, ExternalLink, Plus, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../lib/api';
import { useAuthStore } from '../../store/authStore';
import type { Announcement, PaginatedResponse } from '../../types';
import Skeleton from '../../components/ui/Skeleton';
import TablePagination from '../../components/ui/TablePagination';

export default function Pengumumans() {
  const [searchTerm, setSearchTerm] = useState('');
  const [triggerSearch, setTriggerSearch] = useState('');
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [isTrashView, setIsTrashView] = useState(false);
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery<PaginatedResponse<Announcement>>({
    queryKey: ['admin-announcements', page, perPage, triggerSearch, isTrashView],
    queryFn: async () => {
      const response = await api.get('/announcements', {
        params: { search: triggerSearch, page, per_page: perPage, trashed: isTrashView ? 'true' : undefined }
      });
      const resData = response.data;
      if (resData.meta) {
        return { ...resData.meta, data: resData.data, links: resData.links };
      }
      return resData;
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => api.delete(`/announcements/${id}`),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ['admin-announcements'] });
      const previousData = queryClient.getQueryData(['admin-announcements', page, perPage, triggerSearch, isTrashView]);
      queryClient.setQueryData(['admin-announcements', page, perPage, triggerSearch, isTrashView], (old: any) => {
        if (!old) return old;
        return {
          ...old,
          data: old.data.filter((row: Announcement) => row.id !== id),
          total: (old.total || 0) - 1
        };
      });
      return { previousData };
    },
    onError: (_err, _id, context) => {
      queryClient.setQueryData(['admin-announcements', page, perPage, triggerSearch, isTrashView], context?.previousData);
      alert('Gagal menghapus pengumuman.');
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-announcements'] });
    }
  });

  const restoreMutation = useMutation({
    mutationFn: (id: number) => api.post(`/announcements/${id}/restore`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-announcements'] });
    },
    onError: () => {
      alert('Gagal mengembalikan pengumuman.');
    }
  });

  const forceDeleteMutation = useMutation({
    mutationFn: (id: number) => api.delete(`/announcements/${id}/force`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-announcements'] });
    },
    onError: () => {
      alert('Gagal menghapus permanen pengumuman.');
    }
  });

  const statusToggleMutation = useMutation({
    mutationFn: ({ id, status }: { id: number, status: string }) => 
      api.put(`/announcements/${id}`, { status }),
    onMutate: async ({ id, status }) => {
      await queryClient.cancelQueries({ queryKey: ['admin-announcements'] });
      const previousData = queryClient.getQueryData(['admin-announcements', page, perPage, triggerSearch, isTrashView]);
      queryClient.setQueryData(['admin-announcements', page, perPage, triggerSearch, isTrashView], (old: any) => {
        if (!old) return old;
        return {
          ...old,
          data: old.data.map((row: Announcement) => 
            row.id === id ? { ...row, status } : row
          )
        };
      });
      return { previousData };
    },
    onError: (_err, _variables, context) => {
      queryClient.setQueryData(['admin-announcements', page, perPage, triggerSearch, isTrashView], context?.previousData);
      alert('Gagal memperbarui status pengumuman.');
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-announcements'] });
    }
  });

  const handleStatusToggle = (row: Announcement) => {
    const newStatus = row.status === 'published' ? 'draft' : 'published';
    statusToggleMutation.mutate({ id: row.id, status: newStatus });
  };

  const handleDelete = (id: number) => {
    if (isTrashView) {
      if (window.confirm('Hapus pengumuman ini secara permanen? Tindakan ini tidak dapat dibatalkan.')) {
        forceDeleteMutation.mutate(id);
      }
    } else {
      if (window.confirm('Pindahkan pengumuman ini ke tong sampah?')) {
        deleteMutation.mutate(id);
      }
    }
  };

  const handleRestore = (id: number) => {
    if (window.confirm('Kembalikan pengumuman ini dari tong sampah?')) {
      restoreMutation.mutate(id);
    }
  };

  const announcements = data?.data || [];
  const meta = data?.meta ?? data;
  const { canWrite } = useAuthStore();
  const hasWriteAccess = canWrite('pengumumans');

  return (
    <div className="max-w-7xl space-y-8 animate-in fade-in duration-1000">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 border-b border-slate-200 pb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Pusat Pengumuman</h1>
          <p className="text-sm text-slate-500 mt-1">Siarkan informasi penting dan maklumat kepada seluruh santri dan wali</p>
        </div>

        {hasWriteAccess && (
          <Link to="/admin/pengumumans/create" className="flex items-center gap-2 px-6 py-3 bg-primary text-white rounded-lg text-sm font-semibold hover:opacity-90 transition-all shadow-md shadow-primary/10">
            <Plus className="w-4 h-4" /> Buat Pengumuman Baru
          </Link>
        )}
      </div>

      {/* Control Bar */}
      <div className="flex flex-col gap-4">
        {/* Tabs */}
        <div className="flex border-b border-slate-200">
           <button
             onClick={() => { setIsTrashView(false); setPage(1); }}
             className={`px-6 py-3 text-sm font-semibold border-b-2 transition-colors ${!isTrashView ? 'border-primary text-primary' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
           >
             Semua
           </button>
           <button
             onClick={() => { setIsTrashView(true); setPage(1); }}
             className={`px-6 py-3 text-sm font-semibold border-b-2 transition-colors ${isTrashView ? 'border-red-500 text-red-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
           >
             Tong Sampah
           </button>
        </div>

        <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
          <form className="w-full lg:w-96 relative" onSubmit={(e) => { e.preventDefault(); setTriggerSearch(searchTerm); }}>
             <input 
               type="text" 
               placeholder="Cari pengumuman..." 
               className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-lg text-sm font-medium focus:ring-2 focus:ring-primary/10 focus:border-primary transition-all outline-none shadow-sm"
               value={searchTerm}
               onChange={(e) => setSearchTerm(e.target.value)}
             />
             <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          </form>

          <div className="flex items-center gap-3">
             <button 
               onClick={() => queryClient.invalidateQueries({ queryKey: ['admin-announcements'] })}
               className="p-2.5 text-slate-400 hover:text-primary hover:bg-slate-50 rounded-lg transition-all border border-slate-200 bg-white"
               title="Refresh Data"
             >
                <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
             </button>
          </div>
        </div>
      </div>

      {/* Table Section */}
      <div className="bg-white border border-slate-200 shadow-sm rounded-xl overflow-hidden relative">
         <div className="overflow-x-auto">
            <table className="w-full text-left">
               <thead className="bg-slate-50/50 border-b border-slate-100">
                  <tr>
                     <th className="px-8 py-5 text-[11px] font-bold text-slate-400 uppercase tracking-widest">Informasi Pengumuman</th>
                     <th className="px-8 py-5 text-[11px] font-bold text-slate-400 uppercase tracking-widest">Prioritas</th>
                     <th className="px-8 py-5 text-[11px] font-bold text-slate-400 uppercase tracking-widest">Status</th>
                     <th className="px-8 py-5 text-right text-[11px] font-bold text-slate-400 uppercase tracking-widest">Aksi</th>
                  </tr>
               </thead>
               <tbody className="divide-y divide-slate-50">
                  {isLoading ? (
                     Array.from({ length: 5 }).map((_, i) => (
                        <tr key={i}>
                           <td className="px-8 py-5"><Skeleton variant="text" width="70%" height={20} /></td>
                           <td className="px-8 py-5"><Skeleton variant="text" width="30%" /></td>
                           <td className="px-8 py-5"><Skeleton variant="text" width="40%" /></td>
                           <td className="px-8 py-5 text-right"><Skeleton variant="rectangular" width={80} height={32} className="rounded-lg inline-block" /></td>
                        </tr>
                     ))
                  ) : announcements.length > 0 ? (
                    announcements.map((row) => (
                       <tr key={row.id} className="group hover:bg-slate-50/50 transition-all">
                          <td className="px-8 py-5">
                             <div className="flex items-center gap-4">
                                <div className="w-10 h-10 rounded-lg bg-primary/5 flex items-center justify-center text-primary shrink-0 border border-primary/10">
                                   <Megaphone className="w-5 h-5" />
                                </div>
                                <div className="min-w-0">
                                   <p className="text-sm font-bold text-slate-800 truncate group-hover:text-primary transition-colors">{row.title}</p>
                                   <p className="text-[11px] text-slate-400 mt-0.5 truncate font-medium">
                                      {new Date(row.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                                   </p>
                                </div>
                             </div>
                          </td>
                          <td className="px-8 py-5">
                             {row.priority === 'high' ? (
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-50 text-red-600 text-[10px] font-bold uppercase tracking-wider border border-red-100">
                                   <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse"></div> Penting
                                </span>
                             ) : (
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-50 text-slate-400 text-[10px] font-bold uppercase tracking-wider border border-slate-200">
                                   Biasa
                                </span>
                             )}
                          </td>
                          <td className="px-8 py-5">
                             <button 
                                onClick={() => handleStatusToggle(row)}
                                disabled={statusToggleMutation.isPending}
                                className="group/status"
                             >
                                {row.status === 'published' ? (
                                   <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-green-50 text-green-600 text-[10px] font-bold uppercase tracking-wider border border-green-100 group-hover/status:bg-green-100 transition-all cursor-pointer">
                                      <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></div> Aktif
                                   </span>
                                ) : (
                                   <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 text-slate-400 text-[10px] font-bold uppercase tracking-wider border border-slate-200 group-hover/status:bg-slate-200 transition-all cursor-pointer">
                                      Draf
                                   </span>
                                )}
                             </button>
                          </td>
                          <td className="px-8 py-5 text-right">
                             <div className="flex justify-end gap-1">
                                {isTrashView ? (
                                  <>
                                    <button onClick={() => handleRestore(row.id)} className="p-2 text-green-600 bg-green-50 rounded-lg" title="Kembalikan">
                                       <RefreshCw className="w-4 h-4" />
                                    </button>
                                    <button onClick={() => handleDelete(row.id)} className="p-2 text-red-500 bg-red-50 rounded-lg" title="Hapus Permanen">
                                       <Trash2 className="w-4 h-4" />
                                    </button>
                                  </>
                                ) : (
                                  <>
                                    <Link to={`/admin/pengumumans/edit/${row.id}`} className="p-2 text-primary bg-primary/10 rounded-lg" title="Edit Pengumuman">
                                       <Edit3 className="w-4 h-4" />
                                    </Link>
                                    <a href={`/pengumuman/${row.slug}`} target="_blank" rel="noreferrer" className="p-2 text-primary bg-primary/10 rounded-lg" title="Lihat Publik">
                                       <ExternalLink className="w-4 h-4" />
                                    </a>
                                    <button onClick={() => handleDelete(row.id)} className="p-2 text-red-500 bg-red-50 rounded-lg" title="Pindah ke Tong Sampah">
                                       <Trash2 className="w-4 h-4" />
                                    </button>
                                  </>
                                )}
                             </div>
                          </td>
                       </tr>
                    ))
                  ) : (
                    <tr>
                       <td colSpan={4} className="px-8 py-24 text-center">
                          <div className="flex flex-col items-center gap-4 text-slate-300">
                             <Megaphone className="w-12 h-12 opacity-20" />
                             <p className="text-sm font-medium italic">Belum ada pengumuman ditemukan</p>
                          </div>
                       </td>
                    </tr>
                  )}
               </tbody>
            </table>
         </div>
      </div>
      {/* Pagination */}
      {meta && (
        <TablePagination
          currentPage={meta.current_page ?? 1}
          lastPage={meta.last_page ?? 1}
          total={meta.total ?? 0}
          perPage={perPage}
          onPageChange={(p) => { setPage(p); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
          onPerPageChange={setPerPage}
        />
      )}
    </div>
  );
}