import { ArrowLeft, Save, ImageIcon, LayoutList, Type, Info, RefreshCw } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api from '../../lib/api';
import MediaSelector, { type MediaLibraryItem } from '../../components/admin/MediaSelector';
import { getImageUrl } from '../../lib/utils';

interface FacilityDetail {
  id: number;
  title: string;
  slug: string;
  description?: string;
  image_id?: number | null;
  image_url?: string | null;
  icon?: string | null;
  order?: number;
  is_active: boolean;
}

interface FacilityFormValues {
  title: string;
  slug: string;
  description: string;
  image_id: number | null;
  icon: string;
  order: number;
  is_active: boolean;
}

interface ApiValidationError {
  response?: {
    data?: {
      message?: string;
    };
  };
}

export default function FacilitiesEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [selectedImageOverride, setSelectedImageOverride] = useState<{ file_path: string } | null | undefined>(
    undefined
  );
  const [isMediaSelectorOpen, setIsMediaSelectorOpen] = useState(false);
  const [edits, setEdits] = useState<Partial<FacilityFormValues>>({});

  const { data: facility, isLoading } = useQuery<FacilityDetail>({
    queryKey: ['admin-facility', id],
    queryFn: async () => {
      const response = await api.get(`/facilities/${id}`);
      return response.data;
    },
  });

  const formData: FacilityFormValues = {
    title: edits.title ?? facility?.title ?? '',
    slug: edits.slug ?? facility?.slug ?? '',
    description: edits.description ?? facility?.description ?? '',
    image_id: edits.image_id !== undefined ? edits.image_id : facility?.image_id ?? null,
    icon: edits.icon ?? facility?.icon ?? 'Building2',
    order: edits.order ?? facility?.order ?? 0,
    is_active: edits.is_active ?? facility?.is_active ?? true,
  };

  const previewPath =
    selectedImageOverride !== undefined
      ? selectedImageOverride?.file_path || ''
      : facility?.image_url || '';

  const mutation = useMutation({
    mutationFn: (payload: FacilityFormValues) => api.put(`/facilities/${id}`, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-facilities'] });
      queryClient.invalidateQueries({ queryKey: ['admin-facility', id] });
      navigate('/admin/facilities');
    },
    onError: (err: ApiValidationError) => {
      alert('Gagal memperbarui fasilitas: ' + (err.response?.data?.message || 'Terjadi kesalahan'));
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    mutation.mutate(formData);
  };

  const loading = mutation.isPending;
  const commonIcons = ['Building2', 'Book', 'Home', 'Coffee', 'Wifi', 'Dorm', 'Library', 'Users', 'Shield', 'School'];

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
            to="/admin/facilities"
            className="p-2.5 bg-surface border border-outline-subtle rounded-full text-on-surface-muted hover:text-primary hover:border-primary-border transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="font-headline text-2xl font-semibold text-on-surface tracking-tight">Edit Fasilitas</h1>
            <p className="text-sm text-on-surface-muted mt-0.5">Perbarui informasi sarana atau prasarana pesantren</p>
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
                <Type className="w-3.5 h-3.5 text-primary" /> Judul Fasilitas
              </label>
              <input
                required
                type="text"
                placeholder="Contoh: Gedung Perpustakaan Pusat"
                className="w-full px-4 py-2.5 bg-surface-subtle/40 border border-outline rounded-xl text-sm font-medium focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
                value={formData.title}
                onChange={(e) => setEdits({ ...edits, title: e.target.value })}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-on-surface-muted flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5 text-primary" /> Deskripsi Singkat
              </label>
              <textarea
                rows={5}
                placeholder="Jelaskan mengenai fasilitas ini..."
                className="w-full px-4 py-2.5 bg-surface-subtle/40 border border-outline rounded-xl text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
                value={formData.description}
                onChange={(e) => setEdits({ ...edits, description: e.target.value })}
              />
            </div>
          </div>

          <div className="bg-surface p-6 rounded-2xl border border-outline-subtle shadow-[0_8px_30px_-12px_rgba(29,29,31,0.05)] space-y-4">
            <label className="text-xs font-medium text-on-surface-muted flex items-center gap-1.5">
              <ImageIcon className="w-3.5 h-3.5 text-primary" /> Foto Fasilitas
            </label>

            {previewPath ? (
              <div className="relative group rounded-xl overflow-hidden border border-outline-subtle aspect-video">
                <img src={getImageUrl(previewPath)} alt="Preview" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-on-surface/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsMediaSelectorOpen(true)}
                    className="bg-surface text-on-surface px-4 py-1.5 rounded-full text-xs font-medium hover:bg-primary hover:text-on-primary transition-colors"
                  >
                    Ganti
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedImageOverride(null);
                      setEdits({ ...edits, image_id: null });
                    }}
                    className="bg-red-600 text-white px-4 py-1.5 rounded-full text-xs font-medium hover:bg-red-700 transition-colors"
                  >
                    Hapus
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setIsMediaSelectorOpen(true)}
                className="w-full p-8 border-2 border-dashed border-outline hover:border-primary-border hover:bg-primary-tint/40 rounded-xl transition-colors flex flex-col items-center gap-3 group text-on-surface-muted"
              >
                <div className="w-12 h-12 bg-surface-subtle rounded-xl flex items-center justify-center group-hover:bg-primary-tint group-hover:text-primary transition-colors">
                  <ImageIcon className="w-6 h-6" />
                </div>
                <div className="text-center">
                  <span className="block text-sm font-medium group-hover:text-primary">Pilih Foto Fasilitas</span>
                  <span className="block text-[11px] opacity-75 mt-0.5">Rekomendasi: rasio 16:9</span>
                </div>
              </button>
            )}

            <MediaSelector
              isOpen={isMediaSelectorOpen}
              onClose={() => setIsMediaSelectorOpen(false)}
              onSelect={(media: MediaLibraryItem) => {
                setSelectedImageOverride(media);
                setEdits({ ...edits, image_id: media.id });
                setIsMediaSelectorOpen(false);
              }}
            />
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-surface p-6 rounded-2xl border border-outline-subtle shadow-[0_8px_30px_-12px_rgba(29,29,31,0.05)] space-y-5">
            <div className="space-y-4">
              <label className="text-xs font-semibold text-on-surface flex items-center gap-1.5">
                <LayoutList className="w-3.5 h-3.5 text-primary" /> Atribut &amp; Urutan
              </label>

              <div className="space-y-1.5">
                <span className="text-xs font-medium text-on-surface-muted">Urutan Tampil</span>
                <input
                  type="number"
                  className="w-full px-3.5 py-2.5 bg-surface-subtle/40 border border-outline rounded-xl text-sm font-medium outline-none focus:ring-2 focus:ring-primary/20"
                  value={formData.order}
                  onChange={(e) => setEdits({ ...edits, order: parseInt(e.target.value, 10) || 0 })}
                />
              </div>

              <div className="space-y-2">
                <span className="text-xs font-medium text-on-surface-muted block">Pilih Ikon (Lucide)</span>
                <input
                  type="text"
                  className="w-full px-3.5 py-2.5 bg-surface-subtle/40 border border-outline rounded-xl text-sm font-medium outline-none focus:ring-2 focus:ring-primary/20"
                  value={formData.icon}
                  onChange={(e) => setEdits({ ...edits, icon: e.target.value })}
                  placeholder="Nama Ikon..."
                />
                <div className="flex flex-wrap gap-1.5">
                  {commonIcons.map((icon) => (
                    <button
                      key={icon}
                      type="button"
                      onClick={() => setEdits({ ...edits, icon })}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-medium border transition-colors ${
                        formData.icon === icon
                          ? 'bg-primary text-on-primary border-primary'
                          : 'bg-surface-subtle text-on-surface-muted border-outline-subtle hover:text-primary'
                      }`}
                    >
                      {icon}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-outline-subtle">
              <label className="flex items-center gap-3 cursor-pointer">
                <div className="relative">
                  <input
                    type="checkbox"
                    className="sr-only"
                    checked={formData.is_active}
                    onChange={(e) => setEdits({ ...edits, is_active: e.target.checked })}
                  />
                  <div
                    className={`w-10 h-6 rounded-full transition-colors ${
                      formData.is_active ? 'bg-primary' : 'bg-outline'
                    }`}
                  />
                  <div
                    className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${
                      formData.is_active ? 'translate-x-4' : ''
                    }`}
                  />
                </div>
                <span className="text-xs font-medium text-on-surface">Aktifkan di Website</span>
              </label>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
