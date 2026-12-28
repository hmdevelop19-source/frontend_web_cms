import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Save, MapPin, Loader2, Calendar, FileText, Search, Globe } from 'lucide-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../lib/api';
import AdminHijriDateInput from '../../components/admin/AdminHijriDateInput';

interface ApiValidationError {
  response?: {
    data?: {
      message?: string;
      errors?: Record<string, string[]>;
    };
  };
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w ]+/g, '')
    .replace(/ +/g, '-');
}

export default function AgendasCreate() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    title: '',
    content: '',
    location: '',
    event_date: '',
    meta_title: '',
    meta_description: '',
    status: 'published' as 'published' | 'draft',
  });

  const createMutation = useMutation({
    mutationFn: (payload: typeof formData) => api.post('/agendas', payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-agendas'] });
      navigate('/admin/agendas');
    },
    onError: (err: ApiValidationError) => {
      const errors = err.response?.data?.errors;
      if (errors) {
        const firstError = Object.values(errors)[0];
        setError(Array.isArray(firstError) ? firstError[0] : 'Data tidak valid.');
      } else {
        setError(err.response?.data?.message || 'Gagal menyimpan agenda.');
      }
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.event_date) {
      setError('Judul dan Tanggal Kegiatan wajib diisi.');
      return;
    }
    setError(null);
    createMutation.mutate(formData);
  };

  const isLoading = createMutation.isPending;

  return (
    <div className="max-w-7xl space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-outline-subtle pb-6">
        <div className="flex items-center gap-3.5">
          <Link
            to="/admin/agendas"
            className="p-2.5 bg-surface border border-outline-subtle rounded-full text-on-surface-muted hover:text-primary hover:border-primary-border transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="font-headline text-2xl font-semibold text-on-surface tracking-tight">
              Buat Agenda Baru
            </h1>
            <p className="text-sm text-on-surface-muted mt-0.5">
              Tambahkan rincian kegiatan ke dalam kalender Masehi &amp; Hijriah pesantren
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          {error && (
            <span className="text-red-600 text-xs font-medium bg-red-50 px-3 py-1.5 rounded-full border border-red-200">
              {error}
            </span>
          )}
          <Link
            to="/admin/agendas"
            className="bg-surface border border-outline-subtle text-on-surface px-5 py-2.5 rounded-full text-xs font-medium hover:bg-surface-subtle transition-colors"
          >
            Batalkan
          </Link>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={isLoading}
            className="bg-primary hover:bg-primary-hover text-on-primary px-6 py-2.5 rounded-full text-xs font-semibold transition-colors flex items-center gap-2 disabled:opacity-50"
          >
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Simpan Agenda
          </button>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 text-left">
        <div className="lg:flex-1 flex flex-col gap-6">
          <div className="bg-surface border border-outline-subtle shadow-[0_8px_30px_-12px_rgba(29,29,31,0.05)] rounded-2xl overflow-hidden">
            <div className="p-6 border-b border-outline-subtle bg-surface-subtle/30">
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="Judul kegiatan agenda..."
                className="w-full font-headline text-2xl sm:text-3xl font-semibold text-on-surface border-none focus:outline-none focus:ring-0 placeholder:text-on-surface-muted/40 bg-transparent"
              />
            </div>
            <div className="p-6">
              <label className="text-xs font-medium text-on-surface-muted block mb-2.5">
                Rincian / Deskripsi Agenda
              </label>
              <textarea
                rows={10}
                value={formData.content}
                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                placeholder="Tuliskan rincian kegiatan, susunan acara, atau catatan penting lainnya di sini..."
                className="w-full border border-outline bg-surface-subtle/30 rounded-xl px-4 py-3 text-sm text-on-surface focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-colors resize-none leading-relaxed"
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
            <div className="p-6 space-y-6">
              <div className="space-y-2">
                <div className="flex justify-between items-end">
                  <label className="text-xs font-medium text-on-surface-muted">Judul Meta (SEO Title)</label>
                  <span
                    className={`text-[11px] tabular-nums ${
                      formData.meta_title.length > 60 ? 'text-red-500' : 'text-on-surface-muted'
                    }`}
                  >
                    {formData.meta_title.length} / 60
                  </span>
                </div>
                <input
                  type="text"
                  placeholder={formData.title || 'Judul yang muncul di hasil pencarian...'}
                  value={formData.meta_title}
                  onChange={(e) => setFormData({ ...formData, meta_title: e.target.value })}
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
                      formData.meta_description.length > 160 ? 'text-red-500' : 'text-on-surface-muted'
                    }`}
                  >
                    {formData.meta_description.length} / 160
                  </span>
                </div>
                <textarea
                  rows={3}
                  placeholder={formData.content.substring(0, 150) || 'Ringkasan yang muncul di bawah judul...'}
                  value={formData.meta_description}
                  onChange={(e) => setFormData({ ...formData, meta_description: e.target.value })}
                  className="w-full px-4 py-2.5 bg-surface-subtle/40 border border-outline rounded-xl text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none resize-none"
                />
              </div>

              <div className="p-4 bg-surface-subtle/60 border border-outline-subtle rounded-xl space-y-1.5">
                <div className="flex items-center gap-2 text-xs text-on-surface-muted">
                  <Globe className="w-3.5 h-3.5" />
                  <span className="truncate">
                    {window.location.origin}/agenda/{slugify(formData.title) || 'judul-agenda'}
                  </span>
                </div>
                <h3 className="text-base font-semibold text-primary truncate">
                  {formData.meta_title || formData.title || 'Judul Agenda Muncul Di Sini'}
                </h3>
                <p className="text-xs text-on-surface-muted line-clamp-2">
                  {formData.meta_description ||
                    formData.content.substring(0, 160) ||
                    'Deskripsi agenda Anda akan muncul di sini sebagai pratinjau hasil pencarian.'}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:w-[360px] flex flex-col gap-6">
          <div className="bg-surface border border-outline-subtle shadow-[0_8px_30px_-12px_rgba(29,29,31,0.05)] rounded-2xl overflow-hidden">
            <div className="border-b border-outline-subtle px-5 py-3.5 bg-surface-subtle/40">
              <h2 className="text-xs font-semibold text-on-surface uppercase tracking-wider flex items-center gap-2">
                <FileText className="w-3.5 h-3.5 text-primary" /> Status Publikasi
              </h2>
            </div>
            <div className="p-5">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, status: 'published' })}
                  className={`py-2.5 rounded-full text-xs font-medium transition-colors border ${
                    formData.status === 'published'
                      ? 'bg-primary-tint text-primary border-primary-border'
                      : 'bg-surface-subtle text-on-surface-muted border-outline-subtle hover:text-on-surface'
                  }`}
                >
                  Terbitkan
                </button>
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, status: 'draft' })}
                  className={`py-2.5 rounded-full text-xs font-medium transition-colors border ${
                    formData.status === 'draft'
                      ? 'bg-surface text-on-surface border-outline'
                      : 'bg-surface-subtle text-on-surface-muted border-outline-subtle hover:text-on-surface'
                  }`}
                >
                  Simpan Draf
                </button>
              </div>
            </div>
          </div>

          <div className="bg-surface border border-outline-subtle shadow-[0_8px_30px_-12px_rgba(29,29,31,0.05)] rounded-2xl overflow-hidden">
            <div className="border-b border-outline-subtle px-5 py-3.5 bg-surface-subtle/40">
              <h2 className="text-xs font-semibold text-on-surface uppercase tracking-wider flex items-center gap-2">
                <Calendar className="w-3.5 h-3.5 text-primary" /> Waktu &amp; Tempat
              </h2>
            </div>
            <div className="p-5 space-y-5">
              <AdminHijriDateInput
                value={formData.event_date}
                onChange={(nextIso) => setFormData({ ...formData, event_date: nextIso })}
              />
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-on-surface-muted flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-primary" /> Lokasi Kegiatan
                </label>
                <input
                  type="text"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  placeholder="Nama ruangan / Lokasi"
                  className="w-full border border-outline bg-surface-subtle/40 rounded-xl px-3.5 py-2.5 text-sm font-medium text-on-surface focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
