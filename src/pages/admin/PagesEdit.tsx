import { ArrowLeft, FileText, Loader2, Save, Trash2, Cloud, ChevronDown, Image as ImageIcon, Search, Globe } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useState, useEffect, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../lib/api';
import RichTextEditor from '../../components/admin/RichTextEditor';
import MediaSelector from '../../components/admin/MediaSelector';
import { PageMenuCard, PageSlugField } from '../../components/admin/PageNavigationFields';
import { pagePath, slugify, type PageMenuForm } from '../../lib/pages';
import { getImageUrl } from '../../lib/utils';
import { useAuthStore } from '../../store/authStore';
import type { Page } from '../../types';

interface RichTextEditorHandle {
  insertImage: (url: string) => void;
}

interface UpdatePagePayload {
  title: string;
  content: string;
  status: 'published' | 'draft';
  image_id: number | null;
  slug: string;
  menu?: PageMenuForm;
  meta_title: string;
  meta_description: string;
}

interface ApiValidationError {
  response?: {
    data?: {
      message?: string;
    };
  };
}

function hasEditorContent(html: string): boolean {
  const plainText = html.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim();
  return plainText.length > 0 || /<img\b/i.test(html);
}

export default function PagesEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [isMediaSelectorOpen, setIsMediaSelectorOpen] = useState(false);
  const [mediaMode, setMediaMode] = useState<'cover' | 'editor'>('cover');
  const editorRef = useRef<RichTextEditorHandle>(null);

  const canMenus = useAuthStore((state) => state.canAccess)('menus');
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [menu, setMenu] = useState<PageMenuForm>({ show: false, label: '', parent_id: null });
  const [content, setContent] = useState('');
  const [status, setStatus] = useState<'published' | 'draft'>('draft');
  const [image, setImage] = useState('');
  const [imageId, setImageId] = useState<number | null>(null);
  const [metaTitle, setMetaTitle] = useState('');
  const [metaDescription, setMetaDescription] = useState('');
  const [isAutoSaving, setIsAutoSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [error, setError] = useState<string | null>(null);

  const { data: page, isLoading: isFetching } = useQuery<Page>({
    queryKey: ['admin-page', id],
    queryFn: async () => {
      const response = await api.get(`/pages/${id}`);
      return response.data.data || response.data;
    },
    enabled: !!id,
  });

  useEffect(() => {
    if (page) {
      setTitle(page.title || '');
      setSlug(page.slug);
      setMenu({
        show: Boolean(page.menu?.is_active),
        label: page.menu?.label ?? '',
        parent_id: page.menu?.parent_id ?? null,
      });
      setContent(page.content || '');
      setStatus(page.status || 'draft');
      setImageId(page.image_id || null);
      setMetaTitle(page.meta_title || '');
      setMetaDescription(page.meta_description || '');
      if (page.image_obj) {
        setImage(getImageUrl(page.image_obj.file_path));
      } else {
        setImage(page.image || '');
      }
    }
  }, [page]);

  const refreshPages = () => {
    for (const key of ['admin-pages', 'admin-page', 'admin-menus', 'public-menus', 'public-page']) {
      queryClient.invalidateQueries({ queryKey: [key] });
    }
  };

  const updateMutation = useMutation({
    mutationFn: (payload: UpdatePagePayload) => api.put(`/pages/${id}`, payload),
    onSuccess: () => {
      refreshPages();
    },
    onError: (err: ApiValidationError) => {
      setError(err.response?.data?.message || 'Gagal memperbarui laman.');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => api.delete(`/pages/${id}`),
    onSuccess: () => {
      refreshPages();
      navigate('/admin/pages');
    },
    onError: (err: ApiValidationError) => {
      setError(err.response?.data?.message || 'Gagal menghapus laman.');
    },
  });

  useEffect(() => {
    if (isFetching || status === 'published' || !id || !title) return;
    const timer = setTimeout(async () => {
      setIsAutoSaving(true);
      try {
        await api.put(`/pages/${id}`, {
          title,
          content,
          status: 'draft',
          image_id: imageId,
          meta_title: metaTitle,
          meta_description: metaDescription,
        });
        setLastSaved(new Date());
      } catch (err) {
        console.error('Auto-save failed:', err);
      } finally {
        setIsAutoSaving(false);
      }
    }, 5000);
    return () => clearTimeout(timer);
  }, [title, content, imageId, id, isFetching, status, metaTitle, metaDescription]);

  const handleSubmit = (e: React.FormEvent, targetStatus?: 'published' | 'draft') => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Judul laman tidak boleh kosong.');
      return;
    }
    const nextStatus = targetStatus || status;
    if (nextStatus === 'published' && !hasEditorContent(content)) {
      setError('Isi konten laman wajib diisi sebelum diterbitkan (atau pilih Simpan Draf).');
      return;
    }
    setError(null);
    updateMutation.mutate(
      {
        title,
        content: hasEditorContent(content) ? content : '',
        status: nextStatus,
        image_id: imageId,
        meta_title: metaTitle,
        meta_description: metaDescription,
        slug,
        menu: canMenus ? menu : undefined,
      },
      { onSuccess: () => navigate('/admin/pages') }
    );
  };

  const handleDelete = () => {
    if (window.confirm('Pindahkan laman ini ke tong sampah? Menunya ikut disembunyikan dari situs.')) deleteMutation.mutate();
  };

  if (isFetching) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[360px]">
        <Loader2 className="w-7 h-7 animate-spin text-primary mb-3" />
        <p className="text-on-surface-muted text-xs font-medium">Memuat rincian laman...</p>
      </div>
    );
  }

  const isLoading = updateMutation.isPending || deleteMutation.isPending;

  return (
    <div className="max-w-7xl space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-outline-subtle pb-6">
        <div className="flex items-center gap-3.5">
          <Link
            to="/admin/pages"
            className="p-2.5 bg-surface border border-outline-subtle rounded-full text-on-surface-muted hover:text-primary hover:border-primary-border transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="font-headline text-2xl font-semibold text-on-surface tracking-tight">Sunting Laman</h1>
              {isAutoSaving && (
                <span className="inline-flex items-center gap-1 text-xs text-primary">
                  <Loader2 className="w-3 h-3 animate-spin" /> Menyimpan...
                </span>
              )}
              {!isAutoSaving && lastSaved && (
                <span className="inline-flex items-center gap-1 text-xs text-primary">
                  <Cloud className="w-3.5 h-3.5" /> Tersimpan{' '}
                  {lastSaved.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              )}
            </div>
            <p className="text-sm text-on-surface-muted mt-0.5">Perbarui konten halaman statis yang sudah ada</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          {page?.status === 'published' && (
            <a
              href={pagePath(page.slug)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2.5 text-xs font-medium text-primary hover:underline"
            >
              <Globe className="w-3.5 h-3.5" /> Lihat Laman
            </a>
          )}
          {error && (
            <span className="text-red-600 text-xs font-medium bg-red-50 px-3 py-1.5 rounded-full border border-red-200">
              {error}
            </span>
          )}
          <button
            type="button"
            onClick={(e) => handleSubmit(e, 'draft')}
            disabled={isLoading}
            className="bg-surface border border-outline-subtle text-on-surface px-5 py-2.5 rounded-full text-xs font-medium hover:bg-surface-subtle transition-colors disabled:opacity-50"
          >
            Simpan Draf
          </button>
          <button
            type="button"
            onClick={(e) => handleSubmit(e, 'published')}
            disabled={isLoading}
            className="bg-primary hover:bg-primary-hover text-on-primary px-6 py-2.5 rounded-full text-xs font-semibold transition-colors inline-flex items-center gap-2 disabled:opacity-50"
          >
            {isLoading && status === 'published' ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}{' '}
            Perbarui Laman
          </button>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 text-left">
        <div className="lg:flex-1 flex flex-col gap-6">
          <div className="bg-surface border border-outline-subtle shadow-[0_8px_30px_-12px_rgba(29,29,31,0.05)] rounded-2xl overflow-hidden">
            <div className="p-6 border-b border-outline-subtle bg-surface-subtle/30">
              <input
                type="text"
                placeholder="Masukkan judul laman..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                className="w-full font-headline text-2xl sm:text-3xl font-semibold text-on-surface border-none focus:outline-none focus:ring-0 placeholder:text-on-surface-muted/40 bg-transparent"
              />
            </div>
            <PageSlugField
              slug={slug}
              title={title}
              onChange={setSlug}
              locked={page?.slug_locked}
              savedSlug={page?.slug}
            />
            <div className="p-4 space-y-2">
              <div className="flex items-center justify-between px-1">
                <label className="text-xs font-medium text-on-surface-muted">
                  Isi Konten Laman <span className="text-red-500">*</span>
                </label>
                <span className="text-[11px] text-on-surface-muted">
                  Klik di area editor untuk menyunting konten
                </span>
              </div>
              <RichTextEditor
                ref={editorRef}
                content={content}
                onChange={setContent}
                onOpenMediaLibrary={() => {
                  setMediaMode('editor');
                  setIsMediaSelectorOpen(true);
                }}
              />
            </div>
          </div>

          <div className="bg-surface border border-outline-subtle shadow-[0_8px_30px_-12px_rgba(29,29,31,0.05)] rounded-2xl overflow-hidden">
            <div className="border-b border-outline-subtle px-6 py-4 bg-surface-subtle/40 flex items-center justify-between">
              <h2 className="text-xs font-semibold text-on-surface uppercase tracking-wider flex items-center gap-2">
                <Search className="w-4 h-4 text-primary" /> Optimasi SEO
              </h2>
              <span className="text-[11px] font-medium text-on-surface-muted bg-surface border border-outline-subtle px-2.5 py-0.5 rounded-full">
                Opsional
              </span>
            </div>
            <div className="p-6 space-y-5">
              <div className="space-y-2">
                <div className="flex justify-between items-end">
                  <label className="text-xs font-medium text-on-surface-muted">Judul Meta (SEO Title)</label>
                  <span
                    className={`text-[11px] tabular-nums ${
                      metaTitle.length > 60 ? 'text-red-500' : 'text-on-surface-muted'
                    }`}
                  >
                    {metaTitle.length} / 60
                  </span>
                </div>
                <input
                  type="text"
                  placeholder={title || 'Judul yang muncul di hasil pencarian...'}
                  value={metaTitle}
                  onChange={(e) => setMetaTitle(e.target.value)}
                  className="w-full px-4 py-2.5 bg-surface-subtle/40 border border-outline rounded-xl text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-end">
                  <label className="text-xs font-medium text-on-surface-muted">
                    Deskripsi Meta (SEO Description)
                  </label>
                  <span
                    className={`text-[11px] tabular-nums ${
                      metaDescription.length > 160 ? 'text-red-500' : 'text-on-surface-muted'
                    }`}
                  >
                    {metaDescription.length} / 160
                  </span>
                </div>
                <textarea
                  rows={3}
                  placeholder={content.substring(0, 150).replace(/<[^>]+>/g, '') || 'Ringkasan laman...'}
                  value={metaDescription}
                  onChange={(e) => setMetaDescription(e.target.value)}
                  className="w-full px-4 py-2.5 bg-surface-subtle/40 border border-outline rounded-xl text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none resize-none"
                />
              </div>

              <div className="p-4 bg-surface-subtle/60 border border-outline-subtle rounded-xl space-y-1.5">
                <div className="flex items-center gap-2 text-xs text-on-surface-muted">
                  <Globe className="w-3.5 h-3.5" />
                  <span className="truncate">
                    {window.location.origin}/profil/{slug || slugify(title) || 'judul-laman'}
                  </span>
                </div>
                <h3 className="text-base font-semibold text-primary truncate">
                  {metaTitle || title || 'Judul Laman Muncul Di Sini'}
                </h3>
                <p className="text-xs text-on-surface-muted line-clamp-2">
                  {metaDescription ||
                    content.substring(0, 160).replace(/<[^>]+>/g, '') ||
                    'Deskripsi laman Anda akan muncul di sini.'}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:w-[340px] flex flex-col gap-6">
          <div className="bg-surface border border-outline-subtle shadow-[0_8px_30px_-12px_rgba(29,29,31,0.05)] rounded-2xl overflow-hidden">
            <div className="border-b border-outline-subtle px-5 py-3.5 bg-surface-subtle/40">
              <h2 className="text-xs font-semibold text-on-surface uppercase tracking-wider flex items-center gap-2">
                <FileText className="w-3.5 h-3.5 text-primary" /> Pengaturan Laman
              </h2>
            </div>
            <div className="p-5 space-y-5">
              <div className="flex items-center justify-between text-sm">
                <span className="text-on-surface-muted">Status</span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                    status === 'published'
                      ? 'bg-primary-tint text-primary border-primary-border'
                      : 'bg-surface-subtle text-on-surface-muted border-outline-subtle'
                  }`}
                >
                  {status === 'published' ? 'Terbit' : 'Draf'}
                </span>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-medium text-on-surface-muted block">Visibilitas</label>
                <div className="relative">
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as 'published' | 'draft')}
                    className="w-full border border-outline bg-surface-subtle/40 rounded-xl px-4 py-2.5 text-sm font-medium text-on-surface focus:ring-2 focus:ring-primary/20 outline-none appearance-none cursor-pointer"
                  >
                    <option value="draft">Draf (Sembunyikan)</option>
                    <option value="published">Diterbitkan (Publik)</option>
                  </select>
                  <ChevronDown className="w-4 h-4 text-on-surface-muted absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>
              <div className="pt-4 border-t border-outline-subtle">
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={isLoading}
                  className="w-full py-2.5 bg-red-50 text-red-600 rounded-full text-xs font-medium hover:bg-red-100 transition-colors flex items-center justify-center gap-2 border border-red-200"
                >
                  <Trash2 className="w-4 h-4" /> {isLoading ? 'Menghapus...' : 'Hapus Laman Ini'}
                </button>
              </div>
            </div>
          </div>

          {canMenus && (
            <PageMenuCard value={menu} onChange={setMenu} title={title} isDraft={status === 'draft'} menuId={page?.menu?.id} />
          )}

          <div className="bg-surface border border-outline-subtle shadow-[0_8px_30px_-12px_rgba(29,29,31,0.05)] rounded-2xl overflow-hidden text-left">
            <div className="border-b border-outline-subtle px-5 py-3.5 bg-surface-subtle/40">
              <h2 className="text-xs font-semibold text-on-surface uppercase tracking-wider flex items-center gap-2">
                <ImageIcon className="w-3.5 h-3.5 text-primary" /> Gambar Header
              </h2>
            </div>
            <div className="p-5">
              {image ? (
                <div className="relative group rounded-xl overflow-hidden border border-outline-subtle aspect-[16/10]">
                  <img src={image} alt="Preview" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-on-surface/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setMediaMode('cover');
                        setIsMediaSelectorOpen(true);
                      }}
                      className="bg-surface text-on-surface px-4 py-1.5 rounded-full text-xs font-medium hover:bg-primary hover:text-on-primary transition-colors"
                    >
                      Ganti
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setImage('');
                        setImageId(null);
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
                  onClick={() => {
                    setMediaMode('cover');
                    setIsMediaSelectorOpen(true);
                  }}
                  className="w-full p-7 border-2 border-dashed border-outline hover:border-primary-border hover:bg-primary-tint/40 rounded-xl transition-colors flex flex-col items-center gap-3 group"
                >
                  <div className="w-11 h-11 bg-surface-subtle rounded-xl flex items-center justify-center text-on-surface-muted group-hover:bg-primary-tint group-hover:text-primary transition-colors">
                    <ImageIcon className="w-5 h-5" />
                  </div>
                  <div className="text-center">
                    <span className="block text-sm font-medium text-on-surface-muted group-hover:text-primary">
                      Pilih Gambar
                    </span>
                    <span className="block text-[11px] text-on-surface-muted/70 mt-0.5">Gambar header laman</span>
                  </div>
                </button>
              )}
            </div>
          </div>

          <MediaSelector
            isOpen={isMediaSelectorOpen}
            onClose={() => setIsMediaSelectorOpen(false)}
            onSelect={(media) => {
              const imageUrl = getImageUrl(media.file_path);
              if (mediaMode === 'cover') {
                setImage(imageUrl);
                setImageId(media.id);
              } else {
                editorRef.current?.insertImage(imageUrl);
              }
              setIsMediaSelectorOpen(false);
            }}
          />
        </div>
      </div>
    </div>
  );
}
