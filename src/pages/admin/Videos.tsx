import { Search, PlayCircle, Loader2, Trash2, Edit3, Play, Star, Video, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../lib/api';
import { useAuthStore } from '../../store/authStore';
import type { Video as VideoType, PaginatedResponse } from '../../types';
import TablePagination from '../../components/ui/TablePagination';

interface ApiValidationError {
  response?: {
    data?: {
      message?: string;
    };
  };
}

export default function Videos() {
  const [searchTerm, setSearchTerm] = useState('');
  const [triggerSearch, setTriggerSearch] = useState('');
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const queryClient = useQueryClient();

  const { canWrite } = useAuthStore();
  const hasWriteAccess = canWrite('videos');

  const { data, isLoading } = useQuery<PaginatedResponse<VideoType>>({
    queryKey: ['admin-videos', page, perPage, triggerSearch],
    queryFn: async () => {
      const response = await api.get('/videos', { params: { search: triggerSearch, page, per_page: perPage } });
      const resData = response.data;
      if (resData.meta) return { ...resData.meta, data: resData.data, links: resData.links };
      return resData;
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => api.delete(`/videos/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-videos'] }),
    onError: (err: ApiValidationError) =>
      alert('Gagal menghapus video. ' + (err.response?.data?.message || '')),
  });

  const featuredMutation = useMutation({
    mutationFn: (video: VideoType) =>
      api.put(`/videos/${video.id}`, {
        title: video.title,
        youtube_url: video.youtube_url,
        is_featured: true,
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-videos'] }),
    onError: (err: ApiValidationError) =>
      alert('Gagal mengatur video utama. ' + (err.response?.data?.message || '')),
  });

  const handleDelete = (id: number) => {
    if (window.confirm('Apakah Anda yakin ingin menghapus video ini?')) deleteMutation.mutate(id);
  };

  const videos = data?.data || [];
  const total = data?.meta?.total ?? data?.total ?? videos.length;
  const meta = data?.meta ?? data;

  const getYouTubeID = (url: string) => {
    const regExp = /^.*(youtu\.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    return match && match[2].length === 11 ? match[2] : null;
  };

  return (
    <div className="max-w-7xl space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-outline-subtle pb-6">
        <div>
          <h1 className="font-headline text-2xl font-semibold text-on-surface tracking-tight">
            Video Dokumentasi
          </h1>
          <p className="text-sm text-on-surface-muted mt-1">
            Kelola koleksi video kegiatan pesantren —{' '}
            <span className="font-semibold text-on-surface">{total} video</span> tersedia
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
          <form
            className="flex items-center gap-2 flex-1 sm:flex-initial"
            onSubmit={(e) => {
              e.preventDefault();
              setTriggerSearch(searchTerm);
              setPage(1);
            }}
          >
            <div className="relative flex-1 sm:w-56">
              <input
                type="text"
                placeholder="Cari judul video..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full border border-outline-subtle bg-surface rounded-full px-4 py-2 pl-9 text-sm text-on-surface focus:ring-2 focus:ring-primary/20 outline-none"
              />
              <Search className="w-4 h-4 text-on-surface-muted absolute left-3.5 top-2.5" />
            </div>
            <button
              type="submit"
              className="bg-surface border border-outline-subtle text-on-surface px-4 py-2 rounded-full text-xs font-medium hover:bg-surface-subtle transition-colors"
            >
              {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Cari'}
            </button>
          </form>
          {hasWriteAccess && (
            <Link
              to="/admin/videos/create"
              className="bg-primary hover:bg-primary-hover text-on-primary px-5 py-2.5 rounded-full text-xs font-semibold transition-colors inline-flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" /> Tambah Video
            </Link>
          )}
        </div>
      </div>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center min-h-[360px]">
          <Loader2 className="w-7 h-7 animate-spin text-primary mb-3" />
          <p className="text-on-surface-muted text-xs font-medium">Memuat pustaka video...</p>
        </div>
      ) : videos.length === 0 ? (
        <div className="flex flex-col items-center justify-center min-h-[360px] bg-surface border border-outline-subtle rounded-2xl">
          <div className="w-14 h-14 bg-surface-subtle rounded-2xl flex items-center justify-center text-on-surface-muted mb-3">
            <Video className="w-7 h-7" />
          </div>
          <p className="text-on-surface font-semibold text-sm">Belum ada video kegiatan</p>
          <p className="text-on-surface-muted text-xs mt-1">Tambahkan video pertama Anda</p>
          {hasWriteAccess && (
            <Link
              to="/admin/videos/create"
              className="mt-5 bg-primary hover:bg-primary-hover text-on-primary px-5 py-2.5 rounded-full text-xs font-semibold inline-flex items-center gap-2"
            >
              <Plus className="w-4 h-4" /> Tambah Video Baru
            </Link>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {videos.map((row) => {
            const ytId = getYouTubeID(row.youtube_url || '');
            const thumb = ytId ? `https://img.youtube.com/vi/${ytId}/mqdefault.jpg` : null;
            return (
              <div
                key={row.id}
                className={`bg-surface border rounded-2xl overflow-hidden shadow-[0_8px_30px_-12px_rgba(29,29,31,0.05)] group flex flex-col ${
                  row.is_featured ? 'border-champagne-gold ring-1 ring-champagne-gold/30' : 'border-outline-subtle'
                }`}
              >
                <div className="relative aspect-video bg-surface-subtle overflow-hidden">
                  {thumb ? (
                    <img
                      src={thumb}
                      alt={row.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <PlayCircle className="w-10 h-10 text-on-surface-muted/40" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-on-surface/35 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <a
                      href={row.youtube_url}
                      target="_blank"
                      rel="noreferrer"
                      className="w-11 h-11 bg-surface rounded-full flex items-center justify-center shadow-lg hover:scale-105 transition-transform"
                    >
                      <Play className="w-4 h-4 text-primary fill-current ml-0.5" />
                    </a>
                  </div>
                  {row.is_featured && (
                    <div className="absolute top-2.5 left-2.5">
                      <span className="inline-flex items-center gap-1 bg-champagne-gold text-on-surface text-[10px] font-semibold px-2.5 py-0.5 rounded-full shadow-xs">
                        <Star className="w-3 h-3 fill-current" /> Utama
                      </span>
                    </div>
                  )}
                </div>

                <div className="p-4 flex flex-col flex-1">
                  <h3 className="text-sm font-semibold text-on-surface line-clamp-2 leading-snug mb-1 group-hover:text-primary transition-colors">
                    {row.title}
                  </h3>
                  {row.description && (
                    <p className="text-xs text-on-surface-muted line-clamp-2 leading-relaxed mb-3">
                      {row.description}
                    </p>
                  )}

                  <div className="mt-auto pt-3 border-t border-outline-subtle flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {hasWriteAccess && (
                        <>
                          <Link
                            to={`/admin/videos/edit/${row.id}`}
                            className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                          >
                            <Edit3 className="w-3.5 h-3.5" /> Sunting
                          </Link>
                          <span className="text-outline">|</span>
                          <button
                            type="button"
                            onClick={() => handleDelete(row.id)}
                            className="inline-flex items-center gap-1 text-xs font-medium text-red-600 hover:underline"
                          >
                            <Trash2 className="w-3.5 h-3.5" /> Hapus
                          </button>
                        </>
                      )}
                    </div>
                    {!row.is_featured && hasWriteAccess && (
                      <button
                        type="button"
                        onClick={() => featuredMutation.mutate(row)}
                        disabled={featuredMutation.isPending}
                        className="text-[11px] font-medium text-on-surface-muted border border-outline-subtle rounded-full px-2.5 py-1 hover:border-champagne-gold hover:text-on-surface hover:bg-champagne-gold/15 transition-colors inline-flex items-center gap-1 disabled:opacity-50"
                      >
                        <Star className="w-3 h-3" />
                        {featuredMutation.isPending && featuredMutation.variables?.id === row.id
                          ? '...'
                          : 'Utama'}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {meta && (
        <TablePagination
          currentPage={meta.current_page ?? 1}
          lastPage={meta.last_page ?? 1}
          total={total}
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
