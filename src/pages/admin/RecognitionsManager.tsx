import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Award,
  CheckCircle2,
  Edit2,
  ExternalLink,
  Image as ImageIcon,
  Loader2,
  Plus,
  Search,
  Trash2,
  X,
  XCircle,
} from 'lucide-react';
import api from '../../lib/api';
import MediaSelector, { type MediaLibraryItem } from '../../components/admin/MediaSelector';
import { getImageUrl } from '../../lib/utils';
import type { Recognition } from '../../types';

interface RecognitionFormState {
  title: string;
  subtitle: string;
  logo_path: string;
  image_id: number | null;
  link_url: string;
  sort_order: number;
  is_active: boolean;
}

const INITIAL_FORM: RecognitionFormState = {
  title: '',
  subtitle: '',
  logo_path: '',
  image_id: null,
  link_url: '/profil',
  sort_order: 1,
  is_active: true,
};

export default function RecognitionsManager() {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isMediaSelectorOpen, setIsMediaSelectorOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Recognition | null>(null);
  const [formData, setFormData] = useState<RecognitionFormState>(INITIAL_FORM);

  const { data: items = [], isLoading } = useQuery<Recognition[]>({
    queryKey: ['admin-recognitions'],
    queryFn: async () => {
      const response = await api.get('/recognitions');
      return Array.isArray(response.data) ? response.data : response.data.data || [];
    },
  });

  const createMutation = useMutation({
    mutationFn: (payload: RecognitionFormState) => api.post('/recognitions', payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-recognitions'] });
      closeModal();
    },
    onError: () => alert('Gagal menambahkan pengakuan / akreditasi.'),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: Partial<RecognitionFormState> }) =>
      api.put(`/recognitions/${id}`, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-recognitions'] });
      closeModal();
    },
    onError: () => alert('Gagal memperbarui data.'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => api.delete(`/recognitions/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-recognitions'] }),
    onError: () => alert('Gagal menghapus data.'),
  });

  const openModal = (item?: Recognition) => {
    if (item) {
      setEditingItem(item);
      setFormData({
        title: item.title,
        subtitle: item.subtitle || '',
        logo_path: item.logo_path || '',
        image_id: item.image_id ?? null,
        link_url: item.link_url || '',
        sort_order: item.sort_order ?? 1,
        is_active: item.is_active,
      });
    } else {
      setEditingItem(null);
      setFormData({ ...INITIAL_FORM, sort_order: items.length + 1 });
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingItem(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingItem) {
      updateMutation.mutate({ id: editingItem.id, payload: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleToggleActive = (item: Recognition) => {
    updateMutation.mutate({ id: item.id, payload: { is_active: !item.is_active } });
  };

  const handleDelete = (id: number) => {
    if (window.confirm('Hapus item Recognition ini?')) {
      deleteMutation.mutate(id);
    }
  };

  const onMediaSelect = (media: MediaLibraryItem) => {
    setFormData((prev) => ({
      ...prev,
      image_id: media.id,
      logo_path: media.file_path,
    }));
    setIsMediaSelectorOpen(false);
  };

  const filtered = items.filter(
    (item) =>
      item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.subtitle || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  const isSaving = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="max-w-7xl space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-outline-subtle pb-6">
        <div>
          <h1 className="font-headline text-2xl font-semibold text-on-surface tracking-tight">
            Recognition Pondok
          </h1>
          <p className="text-sm text-on-surface-muted mt-1">
            Kelola akreditasi, sertifikasi mutu, dan pengakuan lembaga yang tampil di beranda
          </p>
        </div>

        <button
          type="button"
          onClick={() => openModal()}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary hover:bg-primary-hover text-on-primary rounded-full text-xs font-semibold transition-colors"
        >
          <Plus className="w-4 h-4" /> Tambah Recognition
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="w-full sm:w-96 relative">
          <input
            type="text"
            placeholder="Cari akreditasi atau pengakuan..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-surface border border-outline-subtle rounded-full text-sm text-on-surface focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
          />
          <Search className="w-4 h-4 text-on-surface-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
        </div>
      </div>

      {isLoading ? (
        <div className="py-20 flex flex-col items-center justify-center bg-surface border border-outline-subtle rounded-2xl">
          <Loader2 className="w-7 h-7 animate-spin text-primary mb-2" />
          <p className="text-xs text-on-surface-muted">Memuat daftar recognition...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-20 text-center bg-surface border border-outline-subtle rounded-2xl px-6">
          <Award className="w-12 h-12 text-on-surface-muted/30 mx-auto mb-3" />
          <p className="text-sm font-medium text-on-surface">Belum ada data Recognition Pondok</p>
          <p className="text-xs text-on-surface-muted mt-1">
            Klik tombol "Tambah Recognition" untuk menambahkan logo akreditasi atau sertifikasi.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {filtered.map((item) => {
            const imgSrc = item.logo_url || (item.logo_path ? getImageUrl(item.logo_path) : '');
            return (
              <div
                key={item.id}
                className="bg-surface border border-outline-subtle rounded-2xl p-5 shadow-[0_8px_24px_-12px_rgba(29,29,31,0.06)] flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-surface-subtle text-[11px] font-semibold text-on-surface-muted">
                      Urutan #{item.sort_order}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleToggleActive(item)}
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold transition-colors ${
                        item.is_active
                          ? 'bg-primary-tint text-primary border border-primary-border'
                          : 'bg-surface-subtle text-on-surface-muted border border-outline-subtle'
                      }`}
                    >
                      {item.is_active ? (
                        <>
                          <CheckCircle2 className="w-3 h-3" /> Aktif
                        </>
                      ) : (
                        <>
                          <XCircle className="w-3 h-3" /> Nonaktif
                        </>
                      )}
                    </button>
                  </div>

                  <div className="h-24 rounded-xl bg-surface-subtle border border-outline-subtle flex items-center justify-center p-3 overflow-hidden">
                    {imgSrc ? (
                      <img src={imgSrc} alt={item.title} className="max-h-full max-w-full object-contain" />
                    ) : (
                      <Award className="w-10 h-10 text-champagne-gold" strokeWidth={1.5} />
                    )}
                  </div>

                  <div>
                    <h3 className="font-title font-semibold text-on-surface text-base leading-snug">{item.title}</h3>
                    {item.subtitle && (
                      <p className="text-xs text-on-surface-muted mt-0.5">{item.subtitle}</p>
                    )}
                    {item.link_url && (
                      <span className="inline-flex items-center gap-1 text-[11px] text-primary mt-1.5 font-mono truncate max-w-full">
                        <ExternalLink className="w-3 h-3 shrink-0" /> {item.link_url}
                      </span>
                    )}
                  </div>
                </div>

                <div className="pt-3 border-t border-outline-subtle flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => openModal(item)}
                    className="p-2 rounded-lg text-on-surface-muted hover:text-primary hover:bg-primary-tint transition-colors"
                    title="Edit"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    className="p-2 rounded-lg text-on-surface-muted hover:text-red-600 hover:bg-red-50 transition-colors"
                    title="Hapus"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal Form */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-surface rounded-2xl border border-outline-subtle shadow-2xl w-full max-w-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-outline-subtle flex items-center justify-between">
              <h2 className="font-headline font-semibold text-on-surface text-lg">
                {editingItem ? 'Edit Recognition' : 'Tambah Recognition Baru'}
              </h2>
              <button
                type="button"
                onClick={closeModal}
                className="p-1.5 rounded-lg text-on-surface-muted hover:bg-surface-subtle"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              <div>
                <label className="block text-xs font-semibold text-on-surface-muted mb-1.5">
                  Judul Pengakuan / Akreditasi *
                </label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData((p) => ({ ...p, title: e.target.value }))}
                  placeholder="Contoh: Terakreditasi A BAN-S/M"
                  className="w-full border border-outline-subtle bg-surface-subtle/50 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-on-surface-muted mb-1.5">
                  Subjudul / Lembaga Penerbit
                </label>
                <input
                  type="text"
                  value={formData.subtitle}
                  onChange={(e) => setFormData((p) => ({ ...p, subtitle: e.target.value }))}
                  placeholder="Contoh: Kementerian Agama RI"
                  className="w-full border border-outline-subtle bg-surface-subtle/50 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-on-surface-muted mb-1.5">
                  Logo / Lencana (Opsional)
                </label>
                <div className="flex items-center gap-4">
                  <div
                    onClick={() => setIsMediaSelectorOpen(true)}
                    className="w-24 h-20 rounded-xl border border-outline-subtle bg-surface-subtle flex items-center justify-center p-2 cursor-pointer overflow-hidden"
                  >
                    {formData.logo_path ? (
                      <img
                        src={getImageUrl(formData.logo_path)}
                        alt="Logo preview"
                        className="max-h-full max-w-full object-contain"
                      />
                    ) : (
                      <ImageIcon className="w-6 h-6 text-on-surface-muted/40" />
                    )}
                  </div>
                  <div className="space-y-1.5">
                    <button
                      type="button"
                      onClick={() => setIsMediaSelectorOpen(true)}
                      className="px-4 py-2 bg-surface border border-outline-subtle rounded-lg text-xs font-semibold text-on-surface hover:bg-surface-subtle"
                    >
                      Pilih dari Pustaka Media
                    </button>
                    {formData.logo_path && (
                      <button
                        type="button"
                        onClick={() => setFormData((p) => ({ ...p, logo_path: '', image_id: null }))}
                        className="block text-xs text-red-600 hover:underline"
                      >
                        Hapus Logo
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-on-surface-muted mb-1.5">Tautan URL (Opsional)</label>
                  <input
                    type="text"
                    value={formData.link_url}
                    onChange={(e) => setFormData((p) => ({ ...p, link_url: e.target.value }))}
                    placeholder="/profil atau https://..."
                    className="w-full border border-outline-subtle bg-surface-subtle/50 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-on-surface-muted mb-1.5">Urutan Tampil</label>
                  <input
                    type="number"
                    value={formData.sort_order}
                    onChange={(e) => setFormData((p) => ({ ...p, sort_order: Number(e.target.value) || 0 }))}
                    className="w-full border border-outline-subtle bg-surface-subtle/50 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.is_active}
                  onChange={(e) => setFormData((p) => ({ ...p, is_active: e.target.checked }))}
                  className="rounded border-outline text-primary focus:ring-primary"
                />
                <span className="text-sm font-medium text-on-surface">Tampilkan di Beranda</span>
              </label>

              <div className="pt-4 border-t border-outline-subtle flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-5 py-2.5 rounded-full text-xs font-semibold text-on-surface-muted hover:bg-surface-subtle"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="inline-flex items-center gap-2 px-6 py-2.5 bg-primary hover:bg-primary-hover text-on-primary rounded-full text-xs font-semibold disabled:opacity-50"
                >
                  {isSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{editingItem ? 'Simpan Perubahan' : 'Tambahkan'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <MediaSelector
        isOpen={isMediaSelectorOpen}
        onClose={() => setIsMediaSelectorOpen(false)}
        onSelect={onMediaSelect}
      />
    </div>
  );
}
