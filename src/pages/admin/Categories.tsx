import { Tag, Plus, Trash2, Loader2, Save, X, Edit2, Search, Filter, CheckCircle2 } from 'lucide-react';
import { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../lib/api';
import { useAuthStore } from '../../store/authStore';
import type { Category } from '../../types';
import Skeleton from '../../components/ui/Skeleton';
import TablePagination from '../../components/ui/TablePagination';

export default function Categories() {
  const queryClient = useQueryClient();
  const [newCatName, setNewCatName] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSuccess, setShowSuccess] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [editCatName, setEditCatName] = useState('');

  const { canWrite } = useAuthStore();
  const hasWriteAccess = canWrite('categories');

  const { data: categories = [], isLoading } = useQuery<Category[]>({
    queryKey: ['admin-categories'],
    queryFn: async () => {
      const response = await api.get('/categories');
      return Array.isArray(response.data) ? response.data : response.data.data || [];
    },
  });

  const filteredCategories = useMemo(
    () =>
      categories.filter(
        (cat) =>
          cat.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          cat.slug.toLowerCase().includes(searchQuery.toLowerCase())
      ),
    [categories, searchQuery]
  );

  const paginatedCategories = useMemo(() => {
    const start = (page - 1) * perPage;
    return filteredCategories.slice(start, start + perPage);
  }, [filteredCategories, page, perPage]);

  const totalPages = Math.max(1, Math.ceil(filteredCategories.length / perPage));

  const triggerSuccess = (message: string) => {
    setShowSuccess(message);
    setTimeout(() => setShowSuccess(null), 3000);
  };

  const createMutation = useMutation({
    mutationFn: (name: string) => api.post('/categories', { name }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-categories'] });
      setNewCatName('');
      setShowForm(false);
      triggerSuccess('Kategori berhasil ditambahkan!');
    },
    onError: () => alert('Gagal menambahkan kategori. Mungkin nama sudah ada.'),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, name }: { id: number; name: string }) => api.put(`/categories/${id}`, { name }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-categories'] });
      setEditingId(null);
      setEditCatName('');
      triggerSuccess('Kategori berhasil diperbarui!');
    },
    onError: () => alert('Gagal memperbarui kategori. Mungkin nama sudah digunakan.'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => api.delete(`/categories/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-categories'] });
      triggerSuccess('Kategori berhasil dihapus!');
    },
    onError: () => alert('Gagal menghapus kategori.'),
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    createMutation.mutate(newCatName);
  };

  const handleUpdate = (id: number) => {
    if (!editCatName.trim()) return;
    updateMutation.mutate({ id, name: editCatName });
  };

  const handleDelete = (id: number) => {
    if (window.confirm('Hapus kategori ini? Pos yang menggunakan kategori ini mungkin perlu disesuaikan.')) {
      deleteMutation.mutate(id);
    }
  };

  const isSaving = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="max-w-7xl space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-outline-subtle pb-6">
        <div>
          <h1 className="font-headline text-2xl font-semibold text-on-surface tracking-tight">
            Kategori Konten
          </h1>
          <p className="text-sm text-on-surface-muted mt-1">
            Kelola kategori untuk mengorganisir berita, artikel, dan kajian pesantren
          </p>
        </div>

        <div className="flex items-center gap-3">
          {showSuccess && (
            <div className="flex items-center gap-2 text-primary bg-primary-tint px-4 py-2 rounded-full border border-primary-border text-xs font-medium">
              <CheckCircle2 className="w-4 h-4" />
              <span>{showSuccess}</span>
            </div>
          )}
          {hasWriteAccess && (
            <button
              type="button"
              onClick={() => setShowForm(!showForm)}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary hover:bg-primary-hover text-on-primary rounded-full text-xs font-semibold transition-colors"
            >
              {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
              {showForm ? 'Batal' : 'Tambah Kategori'}
            </button>
          )}
        </div>
      </div>

      <div className="bg-surface border border-outline-subtle rounded-2xl p-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-on-surface-muted" />
          <input
            type="text"
            placeholder="Cari kategori berdasarkan nama atau slug..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setPage(1);
            }}
            className="w-full pl-10 pr-4 py-2 bg-surface-subtle/50 border border-outline-subtle rounded-full text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
          />
        </div>
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-surface-subtle border border-outline-subtle rounded-full text-xs font-medium text-on-surface-muted shrink-0">
          <Filter className="w-3.5 h-3.5" />
          <span>Total: {filteredCategories.length}</span>
        </div>
      </div>

      {showForm && (
        <div className="bg-surface border border-primary-border shadow-[0_12px_36px_-12px_rgba(11,79,60,0.12)] rounded-2xl p-6">
          <div className="mb-4">
            <h2 className="font-title text-base font-semibold text-on-surface">Kategori Baru</h2>
            <p className="text-xs text-on-surface-muted">Pastikan nama kategori belum pernah digunakan sebelumnya.</p>
          </div>
          <form onSubmit={handleCreate} className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              placeholder="Contoh: News Pesantren, Artikel, Kajian..."
              autoFocus
              value={newCatName}
              onChange={(e) => setNewCatName(e.target.value)}
              className="flex-1 bg-surface-subtle/40 border border-outline rounded-full px-5 py-2.5 text-sm font-medium text-on-surface focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
            />
            <button
              type="submit"
              disabled={isSaving || !newCatName.trim()}
              className="bg-primary hover:bg-primary-hover text-on-primary px-7 py-2.5 rounded-full text-xs font-semibold transition-colors disabled:opacity-50 inline-flex items-center justify-center gap-2"
            >
              {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              Simpan
            </button>
          </form>
        </div>
      )}

      <div className="bg-surface border border-outline-subtle shadow-[0_8px_30px_-12px_rgba(29,29,31,0.05)] rounded-2xl overflow-hidden">
        {isLoading ? (
          <div className="p-6 space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} variant="text" width="100%" height={28} />
            ))}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-surface-subtle/60 border-b border-outline-subtle">
                <tr>
                  <th className="px-6 py-4 text-[11px] font-semibold text-on-surface-muted uppercase tracking-wider">
                    Nama Kategori
                  </th>
                  <th className="px-6 py-4 text-[11px] font-semibold text-on-surface-muted uppercase tracking-wider">
                    Slug ID
                  </th>
                  <th className="px-6 py-4 text-right text-[11px] font-semibold text-on-surface-muted uppercase tracking-wider">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-subtle">
                {paginatedCategories.length > 0 ? (
                  paginatedCategories.map((cat) => (
                    <tr key={cat.id} className="group hover:bg-surface-subtle/40 transition-colors">
                      {editingId === cat.id ? (
                        <td colSpan={3} className="px-6 py-4 bg-primary-tint/50">
                          <div className="flex flex-col sm:flex-row items-center gap-3 bg-surface p-3 rounded-xl border border-primary-border">
                            <div className="flex-1 w-full relative">
                              <Tag className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-primary" />
                              <input
                                type="text"
                                value={editCatName}
                                onChange={(e) => setEditCatName(e.target.value)}
                                className="w-full bg-surface-subtle/50 border border-outline rounded-full pl-10 pr-4 py-2 text-sm font-medium text-on-surface focus:ring-2 focus:ring-primary/20 outline-none"
                                autoFocus
                                onKeyDown={(e) => e.key === 'Enter' && handleUpdate(cat.id)}
                              />
                            </div>
                            <div className="flex gap-2 w-full sm:w-auto">
                              <button
                                type="button"
                                onClick={() => handleUpdate(cat.id)}
                                disabled={updateMutation.isPending}
                                className="flex-1 sm:flex-none bg-primary text-on-primary px-5 py-2 rounded-full font-medium text-xs inline-flex items-center justify-center gap-1.5"
                              >
                                {updateMutation.isPending ? (
                                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                ) : (
                                  <Save className="w-3.5 h-3.5" />
                                )}
                                Simpan
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingId(null)}
                                className="flex-1 sm:flex-none bg-surface-subtle text-on-surface-muted px-5 py-2 rounded-full font-medium text-xs inline-flex items-center justify-center gap-1.5"
                              >
                                <X className="w-3.5 h-3.5" /> Batal
                              </button>
                            </div>
                          </div>
                        </td>
                      ) : (
                        <>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3.5">
                              <div className="w-9 h-9 rounded-xl bg-primary-tint border border-primary-border flex items-center justify-center text-primary">
                                <Tag className="w-4 h-4" />
                              </div>
                              <div>
                                <span className="text-sm font-semibold text-on-surface group-hover:text-primary transition-colors">
                                  {cat.name}
                                </span>
                                <p className="text-xs text-on-surface-muted">
                                  Ditambahkan{' '}
                                  {cat.created_at ? new Date(cat.created_at).toLocaleDateString('id-ID') : '-'}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <code className="text-xs font-medium text-primary bg-primary-tint px-3 py-1 rounded-full border border-primary-border">
                              {cat.slug}
                            </code>
                          </td>
                          <td className="px-6 py-4 text-right">
                            {hasWriteAccess && (
                              <div className="flex justify-end gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingId(cat.id);
                                    setEditCatName(cat.name);
                                  }}
                                  className="p-2 text-primary bg-primary-tint border border-primary-border rounded-full hover:bg-primary hover:text-on-primary transition-colors"
                                  title="Edit Kategori"
                                >
                                  <Edit2 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDelete(cat.id)}
                                  className="p-2 text-red-600 bg-red-50 rounded-full hover:bg-red-100 transition-colors"
                                  title="Hapus Kategori"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            )}
                          </td>
                        </>
                      )}
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={3} className="px-6 py-20 text-center text-on-surface-muted">
                      <Tag className="w-10 h-10 opacity-25 mx-auto mb-3" />
                      <p className="text-sm font-medium text-on-surface">Belum ada kategori</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <TablePagination
        currentPage={page}
        lastPage={totalPages}
        total={filteredCategories.length}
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
