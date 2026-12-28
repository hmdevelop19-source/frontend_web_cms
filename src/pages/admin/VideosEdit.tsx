import { useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { ArrowLeft, Save, Loader2, PlaySquare, Link as LinkIcon, Star, FileText, Trash2 } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../lib/api';
import type { Video } from '../../types';

interface VideoFormValues {
  title: string;
  description: string;
  youtube_url: string;
  is_featured: boolean;
}

interface ApiValidationError {
  response?: {
    data?: {
      message?: string;
      errors?: Record<string, string[]>;
    };
  };
}

export default function VideosEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [error, setError] = useState<string | null>(null);
  const [edits, setEdits] = useState<Partial<VideoFormValues>>({});

  const { data: video, isLoading: isFetching } = useQuery<Video>({
    queryKey: ['admin-video', id],
    queryFn: async () => {
      const response = await api.get(`/videos/${id}`);
      return response.data.data || response.data;
    },
    enabled: !!id,
  });

  const formData: VideoFormValues = {
    title: edits.title ?? video?.title ?? '',
    description: edits.description ?? video?.description ?? '',
    youtube_url: edits.youtube_url ?? video?.youtube_url ?? '',
    is_featured: edits.is_featured ?? video?.is_featured ?? false,
  };

  const updateMutation = useMutation({
    mutationFn: (payload: VideoFormValues) => api.put(`/videos/${id}`, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-videos'] });
      queryClient.invalidateQueries({ queryKey: ['admin-video', id] });
      navigate('/admin/videos');
    },
    onError: (err: ApiValidationError) => {
      const errors = err.response?.data?.errors;
      if (errors) {
        const firstError = Object.values(errors)[0];
        setError(Array.isArray(firstError) ? firstError[0] : 'Data tidak valid.');
      } else {
        setError(err.response?.data?.message || 'Gagal memperbarui video.');
      }
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => api.delete(`/videos/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-videos'] });
      navigate('/admin/videos');
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.youtube_url) {
      setError('Judul dan Tautan YouTube wajib diisi.');
      return;
    }
    setError(null);
    updateMutation.mutate(formData);
  };

  const handleDelete = () => {
    if (window.confirm('Hapus video ini secara permanen?')) deleteMutation.mutate();
  };

  const isLoading = updateMutation.isPending || deleteMutation.isPending;

  if (isFetching) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[360px]">
        <Loader2 className="w-7 h-7 animate-spin text-primary mb-3" />
        <p className="text-on-surface-muted text-xs font-medium">Memuat data video...</p>
      </div>
    );
  }

  return (
    <div className="max-w-5xl space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-outline-subtle pb-6">
        <div className="flex items-center gap-3.5">
          <Link
            to="/admin/videos"
            className="p-2.5 bg-surface border border-outline-subtle rounded-full text-on-surface-muted hover:text-primary hover:border-primary-border transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="font-headline text-2xl font-semibold text-on-surface tracking-tight">Sunting Video</h1>
            <p className="text-sm text-on-surface-muted mt-0.5">Perbarui detail video kegiatan</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          {error && (
            <span className="text-red-600 text-xs font-medium bg-red-50 px-3 py-1.5 rounded-full border border-red-200">
              {error}
            </span>
          )}
          <Link
            to="/admin/videos"
            className="bg-surface border border-outline-subtle text-on-surface px-5 py-2.5 rounded-full text-xs font-medium hover:bg-surface-subtle transition-colors"
          >
            Batal
          </Link>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={isLoading}
            className="bg-primary hover:bg-primary-hover text-on-primary px-6 py-2.5 rounded-full text-xs font-semibold transition-colors inline-flex items-center gap-2 disabled:opacity-50"
          >
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Simpan Perubahan
          </button>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        <div className="lg:flex-1 flex flex-col gap-6">
          <div className="bg-surface border border-outline-subtle shadow-[0_8px_30px_-12px_rgba(29,29,31,0.05)] rounded-2xl overflow-hidden">
            <div className="p-6 border-b border-outline-subtle bg-surface-subtle/30">
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setEdits({ ...edits, title: e.target.value })}
                placeholder="Judul video..."
                className="w-full font-headline text-2xl sm:text-3xl font-semibold text-on-surface border-none focus:outline-none focus:ring-0 placeholder:text-on-surface-muted/40 bg-transparent"
              />
            </div>
            <div className="p-6 space-y-5">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-on-surface-muted flex items-center gap-1.5">
                  <LinkIcon className="w-3.5 h-3.5 text-primary" /> Tautan YouTube{' '}
                  <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.youtube_url}
                  onChange={(e) => setEdits({ ...edits, youtube_url: e.target.value })}
                  placeholder="https://www.youtube.com/watch?v=..."
                  className="w-full border border-outline bg-surface-subtle/40 rounded-xl px-4 py-2.5 text-sm font-mono text-on-surface focus:ring-2 focus:ring-primary/20 outline-none"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-on-surface-muted block">Deskripsi (Opsional)</label>
                <textarea
                  rows={6}
                  value={formData.description}
                  onChange={(e) => setEdits({ ...edits, description: e.target.value })}
                  placeholder="Tuliskan keterangan tentang video ini..."
                  className="w-full border border-outline bg-surface-subtle/40 rounded-xl px-4 py-3 text-sm text-on-surface focus:ring-2 focus:ring-primary/20 outline-none resize-none leading-relaxed"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="lg:w-[320px] flex flex-col gap-6">
          <div className="bg-surface border border-outline-subtle shadow-[0_8px_30px_-12px_rgba(29,29,31,0.05)] rounded-2xl overflow-hidden">
            <div className="border-b border-outline-subtle px-5 py-3.5 bg-surface-subtle/40">
              <h2 className="text-xs font-semibold text-on-surface uppercase tracking-wider flex items-center gap-2">
                <FileText className="w-3.5 h-3.5 text-primary" /> Pengaturan Video
              </h2>
            </div>
            <div className="p-5 space-y-4">
              <label className="text-xs font-medium text-on-surface-muted block">Tampilkan Sebagai</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setEdits({ ...edits, is_featured: true })}
                  className={`py-3 rounded-xl text-xs font-medium transition-colors border flex flex-col items-center gap-1 ${
                    formData.is_featured
                      ? 'bg-champagne-gold/20 text-on-surface border-champagne-gold'
                      : 'bg-surface-subtle/40 text-on-surface-muted border-outline-subtle'
                  }`}
                >
                  <Star className={`w-4 h-4 ${formData.is_featured ? 'fill-current text-champagne-gold' : ''}`} />
                  Video Utama
                </button>
                <button
                  type="button"
                  onClick={() => setEdits({ ...edits, is_featured: false })}
                  className={`py-3 rounded-xl text-xs font-medium transition-colors border flex flex-col items-center gap-1 ${
                    !formData.is_featured
                      ? 'bg-primary-tint text-primary border-primary-border'
                      : 'bg-surface-subtle/40 text-on-surface-muted border-outline-subtle'
                  }`}
                >
                  <PlaySquare className="w-4 h-4" />
                  Video Biasa
                </button>
              </div>
              <p className="text-xs text-on-surface-muted leading-relaxed">
                {formData.is_featured
                  ? 'Video utama akan ditampilkan di halaman depan portal pesantren.'
                  : 'Video biasa akan muncul di daftar Sinema Pesantren.'}
              </p>
              <div className="pt-2 border-t border-outline-subtle">
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={isLoading}
                  className="w-full py-2.5 bg-red-50 text-red-600 rounded-full text-xs font-medium hover:bg-red-100 transition-colors flex items-center justify-center gap-2 border border-red-200"
                >
                  <Trash2 className="w-4 h-4" /> Hapus Video Ini
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
