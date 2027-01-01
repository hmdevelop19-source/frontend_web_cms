import { ArrowLeft, ChevronDown, FileText, Loader2, Save, Image as ImageIcon, Cloud, Trash2, Search, Globe } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useEffect, useState, useRef } from 'react';
import { useAuthStore } from '../../store/authStore';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../lib/api';
import MediaSelector from '../../components/admin/MediaSelector';
import RichTextEditor from '../../components/admin/RichTextEditor';
import { getImageUrl } from '../../lib/utils';
import type { Post, Category } from '../../types';

interface RichTextEditorHandle {
  insertImage: (url: string) => void;
}

interface UpdatePostPayload {
  title: string;
  excerpt: string;
  content: string;
  meta_title: string;
  meta_description: string;
  category_id: string | null;
  status: Post['status'];
  cover_image_id: number | null;
}

interface ApiValidationError {
  response?: {
    data?: {
      message?: string;
    };
  };
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w ]+/g, '')
    .replace(/ +/g, '-');
}

export default function PostsEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { isAuthor } = useAuthStore();
  const [isMediaSelectorOpen, setIsMediaSelectorOpen] = useState(false);

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [status, setStatus] = useState<'published' | 'draft' | 'pending'>('draft');
  const [coverImage, setCoverImage] = useState('');
  const [coverImageId, setCoverImageId] = useState<number | null>(null);
  const [metaTitle, setMetaTitle] = useState('');
  const [metaDescription, setMetaDescription] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isAutoSaving, setIsAutoSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [mediaMode, setMediaMode] = useState<'cover' | 'editor'>('cover');
  const editorRef = useRef<RichTextEditorHandle>(null);

  const { data: categories = [] } = useQuery<Category[]>({
    queryKey: ['categories'],
    queryFn: async () => {
      const response = await api.get('/categories');
      return response.data.data || response.data;
    },
  });

  const { data: post, isLoading: isFetching } = useQuery<Post>({
    queryKey: ['admin-post', id],
    queryFn: async () => {
      const response = await api.get(`/posts/${id}`);
      return response.data.data || response.data;
    },
    enabled: !!id,
  });

  useEffect(() => {
    if (post) {
      setTitle(post.title || '');
      setExcerpt(post.excerpt || '');
      setContent(post.content || '');
      setCategoryId(post.category_id?.toString() || '');
      setStatus(post.status);
      setCoverImageId(post.cover_image_id || null);
      setMetaTitle(post.meta_title || '');
      setMetaDescription(post.meta_description || '');
      if (post.cover_image_obj) {
        setCoverImage(getImageUrl(post.cover_image_obj.file_path));
      } else {
        setCoverImage(post.cover_image || '');
      }
    }
  }, [post]);

  const updateMutation = useMutation({
    mutationFn: (payload: UpdatePostPayload) => api.put(`/posts/${id}`, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-posts'] });
      queryClient.invalidateQueries({ queryKey: ['admin-post', id] });
    },
    onError: (err: ApiValidationError) => {
      setError(err.response?.data?.message || 'Gagal memperbarui pos.');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => api.delete(`/posts/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-posts'] });
      navigate('/admin/posts');
    },
    onError: (err: ApiValidationError) => {
      setError(err.response?.data?.message || 'Gagal menghapus pos.');
    },
  });

  useEffect(() => {
    if (isFetching || status === 'published' || !id || !title) return;

    const timer = setTimeout(async () => {
      setIsAutoSaving(true);
      try {
        await api.put(`/posts/${id}`, {
          title,
          excerpt,
          content,
          meta_title: metaTitle,
          meta_description: metaDescription,
          category_id: categoryId || null,
          status, // jangan turunkan pos 'pending' menjadi draf saat ditinjau
          cover_image_id: coverImageId,
        });
        setLastSaved(new Date());
      } catch (err) {
        console.error('Auto-save failed:', err);
      } finally {
        setIsAutoSaving(false);
      }
    }, 5000);

    return () => clearTimeout(timer);
  }, [title, content, categoryId, coverImageId, id, isFetching, status, excerpt, metaTitle, metaDescription]);

  const handleDelete = () => {
    if (window.confirm('Apakah Anda yakin ingin menghapus pos ini?')) {
      deleteMutation.mutate();
    }
  };

  const handleSubmit = (e: React.FormEvent, targetStatus: 'published' | 'draft' | 'pending') => {
    e.preventDefault();
    setError(null);

    updateMutation.mutate(
      {
        title,
        excerpt,
        content,
        meta_title: metaTitle,
        meta_description: metaDescription,
        category_id: categoryId || null,
        status: targetStatus,
        cover_image_id: coverImageId,
      },
      {
        onSuccess: () => navigate('/admin/posts'),
      }
    );
  };

  if (isFetching) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[360px]">
        <Loader2 className="w-7 h-7 animate-spin text-primary mb-3" />
        <p className="text-on-surface-muted text-xs font-medium">Memuat data pos...</p>
      </div>
    );
  }

  const isLoading = updateMutation.isPending || deleteMutation.isPending;

  return (
    <div className="max-w-7xl space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-outline-subtle pb-6">
        <div className="flex items-center gap-3.5">
          <Link
            to="/admin/posts"
            className="p-2.5 bg-surface border border-outline-subtle rounded-full text-on-surface-muted hover:text-primary hover:border-primary-border transition-colors"
            title="Kembali"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="font-headline text-2xl font-semibold text-on-surface tracking-tight">Sunting Pos</h1>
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
            <p className="text-sm text-on-surface-muted mt-0.5">
              Perbarui konten artikel atau berita yang sudah ada
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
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
            type="submit"
            onClick={(e) => handleSubmit(e, isAuthor() ? 'pending' : 'published')}
            disabled={isLoading}
            className="bg-primary hover:bg-primary-hover text-on-primary px-6 py-2.5 rounded-full text-xs font-semibold transition-colors inline-flex items-center gap-2 disabled:opacity-50"
          >
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            {isAuthor() ? 'Ajukan Review' : 'Perbarui Pos'}
          </button>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        <div className="lg:flex-1 flex flex-col gap-6">
          <div className="bg-surface border border-outline-subtle shadow-[0_8px_30px_-12px_rgba(29,29,31,0.05)] rounded-2xl overflow-hidden">
            <div className="p-6 border-b border-outline-subtle bg-surface-subtle/30">
              <input
                type="text"
                placeholder="Masukkan judul pos..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                className="w-full font-headline text-2xl sm:text-3xl font-semibold text-on-surface border-none focus:outline-none focus:ring-0 placeholder:text-on-surface-muted/40 bg-transparent"
              />
            </div>
            <div className="p-6 pb-2 text-left">
              <label className="text-xs font-medium text-on-surface-muted block mb-2">
                Ringkasan Berita (Excerpt)
              </label>
              <textarea
                rows={2}
                placeholder="Tulis ringkasan singkat berita di sini..."
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                className="w-full text-sm text-on-surface border border-outline bg-surface-subtle/30 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary resize-none"
              />
            </div>
            <div className="p-4">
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
            <div className="p-6 space-y-5 text-left">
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
                  placeholder={excerpt || 'Ringkasan yang muncul di bawah judul...'}
                  value={metaDescription}
                  onChange={(e) => setMetaDescription(e.target.value)}
                  className="w-full px-4 py-2.5 bg-surface-subtle/40 border border-outline rounded-xl text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none resize-none"
                />
              </div>

              <div className="p-4 bg-surface-subtle/60 border border-outline-subtle rounded-xl space-y-1.5">
                <div className="flex items-center gap-2 text-xs text-on-surface-muted">
                  <Globe className="w-3.5 h-3.5" />
                  <span className="truncate">
                    {window.location.origin}/berita/{slugify(title) || 'judul-berita'}
                  </span>
                </div>
                <h3 className="text-base font-semibold text-primary truncate">
                  {metaTitle || title || 'Judul Berita Muncul Di Sini'}
                </h3>
                <p className="text-xs text-on-surface-muted line-clamp-2">
                  {metaDescription ||
                    excerpt ||
                    'Deskripsi berita Anda akan muncul di sini sebagai pratinjau hasil pencarian.'}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:w-[340px] flex flex-col gap-6">
          <div className="bg-surface border border-outline-subtle shadow-[0_8px_30px_-12px_rgba(29,29,31,0.05)] rounded-2xl overflow-hidden text-left">
            <div className="border-b border-outline-subtle px-5 py-3.5 bg-surface-subtle/40">
              <h2 className="text-xs font-semibold text-on-surface uppercase tracking-wider flex items-center gap-2">
                <FileText className="w-3.5 h-3.5 text-primary" /> Info Penerbitan
              </h2>
            </div>
            <div className="p-5 space-y-5">
              <div className="flex items-center justify-between text-sm">
                <span className="text-on-surface-muted">Status</span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                    status === 'published'
                      ? 'bg-primary-tint text-primary border-primary-border'
                      : status === 'pending'
                      ? 'bg-champagne-gold/20 text-on-surface border-champagne-gold/40'
                      : 'bg-surface-subtle text-on-surface-muted border-outline-subtle'
                  }`}
                >
                  {status === 'published' ? 'Terbit' : status === 'pending' ? 'Review' : 'Draf'}
                </span>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-medium text-on-surface-muted block">Kategori Berita</label>
                <div className="relative">
                  <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="w-full border border-outline bg-surface-subtle/40 rounded-xl px-4 py-2.5 text-sm font-medium text-on-surface focus:ring-2 focus:ring-primary/20 outline-none appearance-none cursor-pointer"
                  >
                    <option value="">Pilih Kategori...</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id.toString()}>
                        {cat.name}
                      </option>
                    ))}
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
                  <Trash2 className="w-4 h-4" /> {isLoading ? 'Menghapus...' : 'Hapus Pos Ini'}
                </button>
              </div>
            </div>
          </div>

          <div className="bg-surface border border-outline-subtle shadow-[0_8px_30px_-12px_rgba(29,29,31,0.05)] rounded-2xl overflow-hidden">
            <div className="border-b border-outline-subtle px-5 py-3.5 bg-surface-subtle/40">
              <h2 className="text-xs font-semibold text-on-surface uppercase tracking-wider flex items-center gap-2">
                <ImageIcon className="w-3.5 h-3.5 text-primary" /> Gambar Andalan
              </h2>
            </div>
            <div className="p-5">
              {coverImage ? (
                <div className="relative group rounded-xl overflow-hidden border border-outline-subtle aspect-[16/10]">
                  <img src={coverImage} alt="Cover Preview" className="w-full h-full object-cover" />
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
                        setCoverImage('');
                        setCoverImageId(null);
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
                      Tetapkan Sampul
                    </span>
                    <span className="block text-[11px] text-on-surface-muted/70 mt-0.5">1200 x 675 px (16:9)</span>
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
                setCoverImage(imageUrl);
                setCoverImageId(media.id);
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
