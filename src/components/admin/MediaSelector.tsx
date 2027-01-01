import {
  Upload,
  X,
  Loader2,
  Check,
  Search,
  Grid,
  List as ListIcon,
  Trash2,
  Info,
  Calendar,
  HardDrive,
  FileImage,
} from 'lucide-react';
import { useEffect, useState, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import api from '../../lib/api';
import { useAuthStore } from '../../store/authStore';
import Skeleton from '../ui/Skeleton';
import { getImageUrl } from '../../lib/utils';

export interface MediaLibraryItem {
  id: number;
  file_name?: string;
  filename?: string;
  file_path: string;
  file_type: string;
  file_size: number;
  created_at: string;
}

interface MediaSelectorProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (media: MediaLibraryItem) => void;
}

export default function MediaSelector({ isOpen, onClose, onSelect }: MediaSelectorProps) {
  const [media, setMedia] = useState<MediaLibraryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedItem, setSelectedItem] = useState<MediaLibraryItem | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const canManageMedia = useAuthStore((state) => state.canAccess('media'));
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchMedia = useCallback(async (search: string, pageNumber: number) => {
    setIsLoading(true);
    try {
      const response = await api.get('/media', {
        params: { search: search || undefined, page: pageNumber, per_page: 48 },
      });
      const items: MediaLibraryItem[] = response.data.data || [];
      setMedia((prev) => (pageNumber === 1 ? items : [...prev, ...items]));
      setPage(pageNumber);
      setLastPage(response.data.meta?.last_page ?? 1);
    } catch (err) {
      console.error('Error fetching media:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Cari di server supaya media lama juga ditemukan
  useEffect(() => {
    if (!isOpen) return;
    const timer = setTimeout(() => fetchMedia(searchTerm, 1), searchTerm ? 300 : 0);
    return () => clearTimeout(timer);
  }, [isOpen, searchTerm, fetchMedia]);

  useEffect(() => {
    if (isOpen) {
      setSelectedItem(null);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    setIsUploading(true);
    try {
      const response = await api.post('/media', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const newMedia: MediaLibraryItem = response.data.data;
      setMedia((prev) => [newMedia, ...prev]);
      setSelectedItem(newMedia);
    } catch {
      alert('Gagal mengunggah media. Pastikan file adalah gambar dan ukurannya tidak melebihi 2MB.');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Hapus gambar ini secara permanen dari server?')) return;

    try {
      await api.delete(`/media/${id}`);
      setMedia((prev) => prev.filter((item) => item.id !== id));
      if (selectedItem?.id === id) setSelectedItem(null);
    } catch (err) {
      const apiErr = err as { response?: { data?: { message?: string } } };
      alert(apiErr.response?.data?.message || 'Gagal menghapus media.');
    }
  };

  if (!isOpen) return null;

  const getDisplayName = (item: MediaLibraryItem) => item.file_name || item.filename || 'Media';

  const modalContent = (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-8">
      <div
        className="fixed inset-0 bg-on-surface/65 backdrop-blur-md z-0 transition-opacity"
        onClick={onClose}
      />

      <div className="relative z-10 bg-surface w-full max-w-6xl h-full max-h-[90vh] rounded-2xl border border-outline-subtle shadow-[0_24px_64px_-16px_rgba(29,29,31,0.35)] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-outline-subtle bg-surface sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary-tint border border-primary-border rounded-xl flex items-center justify-center text-primary">
              <FileImage className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-headline text-lg font-semibold text-on-surface tracking-tight">Pustaka Media</h2>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="px-2 py-0.5 bg-primary-tint text-primary text-[11px] font-medium rounded-full border border-primary-border">
                  Aset CMS
                </span>
                <span className="text-xs text-on-surface-muted tabular-nums">{media.length} berkas</span>
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pustaka media"
            className="p-2 bg-surface-subtle hover:bg-red-50 rounded-full text-on-surface-muted hover:text-red-500 transition-colors border border-outline-subtle"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Action Bar */}
        <div className="px-6 py-3.5 bg-surface-subtle/60 border-b border-outline-subtle flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 flex-1">
            <div className="relative flex-grow max-w-sm">
              <input
                type="text"
                placeholder="Cari nama berkas..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-surface border border-outline rounded-full text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
              />
              <Search className="w-4 h-4 text-on-surface-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
            </div>
            <div className="flex items-center p-1 bg-surface border border-outline-subtle rounded-full">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-full transition-colors ${
                  viewMode === 'grid'
                    ? 'bg-primary text-on-primary'
                    : 'text-on-surface-muted hover:text-on-surface'
                }`}
              >
                <Grid className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`p-1.5 rounded-full transition-colors ${
                  viewMode === 'list'
                    ? 'bg-primary text-on-primary'
                    : 'text-on-surface-muted hover:text-on-surface'
                }`}
              >
                <ListIcon className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              className="hidden"
              accept="image/*"
            />
            {canManageMedia && (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
              className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-primary hover:bg-primary-hover text-on-primary px-5 py-2.5 rounded-full text-xs font-medium transition-colors disabled:opacity-50"
            >
              {isUploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
              {isUploading ? 'Mengunggah...' : 'Unggah Media'}
            </button>
            )}
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 flex overflow-hidden">
          <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
            {isLoading && page === 1 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                {[...Array(12)].map((_, i) => (
                  <Skeleton key={i} variant="rounded" className="aspect-square w-full" />
                ))}
              </div>
            ) : media.length > 0 ? (
              viewMode === 'grid' ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 pb-6">
                  {media.map((item) => (
                    <div
                      key={item.id}
                      onClick={() => setSelectedItem(item)}
                      onDoubleClick={() => onSelect(item)}
                      className={`aspect-square relative group cursor-pointer rounded-xl overflow-hidden border-2 transition-all duration-150 ${
                        selectedItem?.id === item.id
                          ? 'border-primary ring-4 ring-primary/10'
                          : 'border-outline-subtle hover:border-primary/40'
                      }`}
                    >
                      <img
                        src={getImageUrl(item.file_path)}
                        alt={getDisplayName(item)}
                        className="absolute inset-0 w-full h-full object-cover"
                      />

                      {selectedItem?.id === item.id && (
                        <div className="absolute inset-0 bg-primary/20 flex items-center justify-center backdrop-blur-[1px]">
                          <div className="bg-primary text-on-primary p-1.5 rounded-full shadow-md">
                            <Check className="w-4 h-4" strokeWidth={2.5} />
                          </div>
                        </div>
                      )}

                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity p-2.5">
                        <p className="text-[11px] text-white font-medium truncate">{getDisplayName(item)}</p>
                        <p className="text-[10px] text-champagne-gold font-medium">
                          {(item.file_size / 1024).toFixed(0)} KB
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-2 pb-6">
                  {media.map((item) => (
                    <div
                      key={item.id}
                      onClick={() => setSelectedItem(item)}
                      onDoubleClick={() => onSelect(item)}
                      className={`flex items-center gap-4 p-2.5 rounded-xl border transition-colors cursor-pointer ${
                        selectedItem?.id === item.id
                          ? 'bg-primary-tint border-primary'
                          : 'bg-surface border-outline-subtle hover:bg-surface-subtle/50'
                      }`}
                    >
                      <div className="w-14 h-14 rounded-lg overflow-hidden bg-surface-subtle shrink-0 border border-outline-subtle">
                        <img src={getImageUrl(item.file_path)} className="w-full h-full object-cover" alt="" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-on-surface truncate text-sm">{getDisplayName(item)}</p>
                        <p className="text-xs text-on-surface-muted mt-0.5">
                          {item.file_type.split('/')[1] || item.file_type} • {(item.file_size / 1024).toFixed(1)} KB
                        </p>
                      </div>
                      {selectedItem?.id === item.id && <Check className="w-4 h-4 text-primary mr-2" />}
                    </div>
                  ))}
                </div>
              )
            ) : (
              <div className="h-full flex flex-col items-center justify-center py-16 text-on-surface-muted">
                <Search className="w-10 h-10 opacity-30 mb-3" />
                <p className="text-sm font-medium text-on-surface">Media tidak ditemukan</p>
                <p className="text-xs text-on-surface-muted mt-1">Coba kata kunci lain atau unggah berkas baru</p>
              </div>
            )}
            {page < lastPage && (
              <div className="pb-4 text-center">
                <button
                  type="button"
                  onClick={() => fetchMedia(searchTerm, page + 1)}
                  disabled={isLoading}
                  className="px-5 py-2 rounded-full border border-outline-subtle text-xs font-medium text-on-surface hover:bg-surface-subtle disabled:opacity-50"
                >
                  {isLoading ? 'Memuat...' : 'Muat Lebih Banyak'}
                </button>
              </div>
            )}
          </div>

          {/* Preview Sidebar (Inspector) */}
          <div className="hidden lg:flex w-80 border-l border-outline-subtle p-6 flex-col bg-surface">
            <div className="flex-1 space-y-6 overflow-y-auto pr-1 custom-scrollbar">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold text-on-surface-muted uppercase tracking-wider">
                  Detail Media
                </h3>
                {selectedItem && canManageMedia && (
                  <button
                    type="button"
                    onClick={() => handleDelete(selectedItem.id)}
                    className="p-2 text-on-surface-muted hover:text-red-500 hover:bg-red-50 rounded-full transition-colors"
                    title="Hapus Media"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>

              {selectedItem ? (
                <div className="space-y-5">
                  <div className="aspect-square bg-surface-subtle rounded-2xl overflow-hidden border border-outline-subtle flex items-center justify-center p-3">
                    <img
                      src={getImageUrl(selectedItem.file_path)}
                      alt="Preview"
                      className="max-w-full max-h-full object-contain rounded-lg"
                    />
                  </div>

                  <div className="space-y-4">
                    <div>
                      <div className="flex items-center gap-1.5 text-on-surface-muted mb-1">
                        <Info className="w-3.5 h-3.5" />
                        <span className="text-[11px] font-medium">Nama Berkas</span>
                      </div>
                      <p className="text-sm text-on-surface font-medium break-all">
                        {getDisplayName(selectedItem)}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="p-3 bg-surface-subtle rounded-xl border border-outline-subtle">
                        <div className="flex items-center gap-1.5 text-on-surface-muted mb-1">
                          <HardDrive className="w-3.5 h-3.5" />
                          <span className="text-[11px] font-medium">Ukuran</span>
                        </div>
                        <p className="text-xs text-on-surface font-semibold tabular-nums">
                          {(selectedItem.file_size / 1024).toFixed(1)} KB
                        </p>
                      </div>
                      <div className="p-3 bg-surface-subtle rounded-xl border border-outline-subtle">
                        <div className="flex items-center gap-1.5 text-on-surface-muted mb-1">
                          <Calendar className="w-3.5 h-3.5" />
                          <span className="text-[11px] font-medium">Tanggal</span>
                        </div>
                        <p className="text-xs text-on-surface font-semibold tabular-nums">
                          {new Date(selectedItem.created_at).toLocaleDateString('id-ID', {
                            day: '2-digit',
                            month: 'short',
                          })}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="h-80 flex flex-col items-center justify-center gap-3 text-on-surface-muted border border-dashed border-outline rounded-2xl bg-surface-subtle/40 px-6 text-center">
                  <Grid className="w-7 h-7 opacity-40" />
                  <p className="text-xs">Pilih aset media untuk melihat detail dan menerapkannya.</p>
                </div>
              )}
            </div>

            <div className="pt-5 mt-auto">
              <button
                type="button"
                disabled={!selectedItem}
                onClick={() => selectedItem && onSelect(selectedItem)}
                className="w-full bg-primary hover:bg-primary-hover text-on-primary py-3 rounded-full text-xs font-semibold transition-colors disabled:opacity-35"
              >
                Terapkan Gambar
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Action Bar */}
        <div className="lg:hidden px-6 py-4 border-t border-outline-subtle bg-surface">
          <button
            type="button"
            disabled={!selectedItem}
            onClick={() => selectedItem && onSelect(selectedItem)}
            className="w-full bg-primary hover:bg-primary-hover text-on-primary py-3 rounded-full text-xs font-semibold transition-colors disabled:opacity-40"
          >
            Gunakan Gambar Terpilih
          </button>
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}
