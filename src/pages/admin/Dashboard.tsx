import { FileText, Edit3, CalendarDays, Mail, Shield, RefreshCw, ArrowRight, Loader2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../lib/api';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useAuthStore } from '../../store/authStore';
import Skeleton from '../../components/ui/Skeleton';
import type { Category, ContactMessage, Post } from '../../types';

interface DashboardStats {
  posts: number;
  pages: number;
  categories: number;
  users: number;
  agendas: number;
  announcements: number;
  contact_messages: number;
  unread_messages: number;
  trends?: Array<{ month: string; posts: number; messages: number }>;
}

interface DraftPayload {
  title: string;
  content: string;
  status: 'draft';
  category_id: number | null;
}

export default function Dashboard() {
  const queryClient = useQueryClient();
  const canAccess = useAuthStore((state) => state.canAccess);
  const canPosts = canAccess('posts');
  const canMessages = canAccess('contact-messages');
  const [draftTitle, setDraftTitle] = useState('');
  const [draftContent, setDraftContent] = useState('');
  const [draftNotice, setDraftNotice] = useState<string | null>(null);

  const { data: categoriesData } = useQuery<Category[]>({
    queryKey: ['admin-categories-simple'],
    queryFn: async () => {
      const response = await api.get('/categories');
      return Array.isArray(response.data) ? response.data : response.data.data || [];
    },
    enabled: canPosts,
  });

  const defaultCatId = useMemo(() => {
    if (!categoriesData || categoriesData.length === 0) return null;
    const uncategorized = categoriesData.find(
      (c) => c.name.toLowerCase().includes('uncategorized') || c.name.toLowerCase().includes('umum')
    );
    return uncategorized ? uncategorized.id : categoriesData[0].id;
  }, [categoriesData]);

  const draftMutation = useMutation({
    mutationFn: (payload: DraftPayload) => api.post('/posts', payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
      queryClient.invalidateQueries({ queryKey: ['admin-recent-posts'] });
      setDraftTitle('');
      setDraftContent('');
      setDraftNotice('Draf berhasil disimpan.');
      setTimeout(() => setDraftNotice(null), 3000);
    },
    onError: () => {
      setDraftNotice('Gagal menyimpan draf.');
    },
  });

  const handleSaveDraft = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftTitle.trim()) return;

    draftMutation.mutate({
      title: draftTitle,
      content: draftContent || 'Draf konten...',
      status: 'draft',
      category_id: defaultCatId,
    });
  };

  const { data: stats, isLoading: statsLoading } = useQuery<DashboardStats>({
    queryKey: ['admin-stats'],
    queryFn: async () => {
      const response = await api.get('/admin/stats');
      return response.data;
    },
  });

  const { data: recentPostsData, isLoading: postsLoading } = useQuery({
    queryKey: ['admin-recent-posts'],
    queryFn: async () => {
      const response = await api.get('/posts', { params: { per_page: 5 } });
      return response.data;
    },
    enabled: canPosts,
  });

  const { data: recentMessagesData, isLoading: messagesLoading } = useQuery({
    queryKey: ['admin-recent-messages'],
    queryFn: async () => {
      const response = await api.get('/contact-messages', { params: { per_page: 5 } });
      return response.data;
    },
    enabled: canMessages,
  });

  const isLoading = statsLoading || postsLoading || messagesLoading;
  const recentPosts: Post[] = recentPostsData?.data || [];
  const recentMessages: ContactMessage[] = recentMessagesData?.data || [];

  const chartData =
    stats?.trends && stats.trends.length > 0
      ? stats.trends.map((t) => ({ month: t.month, value: t.posts }))
      : [
          { month: 'Jan', value: 0 },
          { month: 'Feb', value: 0 },
          { month: 'Mar', value: 0 },
          { month: 'Apr', value: 0 },
          { month: 'Mei', value: 0 },
          { month: 'Jun', value: 0 },
        ];

  return (
    <div className="max-w-7xl space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-outline-subtle pb-6">
        <div>
          <h1 className="font-headline text-2xl font-semibold text-on-surface tracking-tight">
            Ringkasan Statistik
          </h1>
          <p className="text-sm text-on-surface-muted mt-1">
            Pantau performa dan aktivitas terkini Portal PP. Miftahul Ulum Panyeppen
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => queryClient.invalidateQueries()}
            className="inline-flex items-center gap-2 px-4 py-2 bg-surface border border-outline-subtle rounded-full text-xs font-medium text-on-surface-muted hover:text-primary transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} /> Perbarui
          </button>
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 px-5 py-2 bg-primary hover:bg-primary-hover text-on-primary rounded-full text-xs font-semibold transition-colors"
          >
            Buka Web Publik <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Statistics Cards & Chart */}
        <div className={`lg:col-span-8 grid grid-cols-1 gap-5 ${canMessages ? 'sm:grid-cols-3' : 'sm:grid-cols-2'}`}>
          <div className="bg-surface rounded-2xl p-6 border border-outline-subtle shadow-[0_8px_30px_-12px_rgba(29,29,31,0.05)]">
            <div className="flex justify-between items-start mb-4">
              <div className="w-10 h-10 rounded-xl bg-primary-tint border border-primary-border flex items-center justify-center text-primary">
                <FileText className="w-5 h-5" />
              </div>
              <span className="text-[11px] font-medium text-primary bg-primary-tint px-2.5 py-0.5 rounded-full">
                Publikasi
              </span>
            </div>
            <p className="text-xs font-medium text-on-surface-muted">Total Warta</p>
            <h3 className="font-stat text-3xl font-semibold text-on-surface mt-1 tabular-nums">
              {stats?.posts ?? 0}
            </h3>
          </div>

          <div className="bg-surface rounded-2xl p-6 border border-outline-subtle shadow-[0_8px_30px_-12px_rgba(29,29,31,0.05)]">
            <div className="flex justify-between items-start mb-4">
              <div className="w-10 h-10 rounded-xl bg-champagne-gold/15 border border-champagne-gold/30 flex items-center justify-center text-warning">
                <CalendarDays className="w-5 h-5" />
              </div>
              <span className="text-[11px] font-medium text-primary bg-primary-tint px-2.5 py-0.5 rounded-full">
                Aktif
              </span>
            </div>
            <p className="text-xs font-medium text-on-surface-muted">Agenda Aktif</p>
            <h3 className="font-stat text-3xl font-semibold text-on-surface mt-1 tabular-nums">
              {stats?.agendas ?? 0}
            </h3>
          </div>

          {canMessages && (
            <div className="bg-surface rounded-2xl p-6 border border-outline-subtle shadow-[0_8px_30px_-12px_rgba(29,29,31,0.05)]">
              <div className="flex justify-between items-start mb-4">
                <div className="w-10 h-10 rounded-xl bg-primary text-on-primary flex items-center justify-center">
                  <Mail className="w-5 h-5" />
                </div>
                <span className="text-[11px] font-medium text-on-surface bg-champagne-gold/25 px-2.5 py-0.5 rounded-full">
                  Kotak Masuk
                </span>
              </div>
              <p className="text-xs font-medium text-on-surface-muted">Pesan Masuk</p>
              <h3 className="font-stat text-3xl font-semibold text-on-surface mt-1 tabular-nums">
                {stats?.contact_messages ?? 0}
              </h3>
            </div>
          )}

          <div className="sm:col-span-full bg-surface rounded-2xl p-6 border border-outline-subtle shadow-[0_8px_30px_-12px_rgba(29,29,31,0.05)]">
            <div className="flex justify-between items-center mb-6">
              <h2 className="font-title text-base font-semibold text-on-surface">Publikasi Warta per Bulan</h2>
              <span className="text-xs font-medium text-on-surface-muted bg-surface-subtle border border-outline-subtle rounded-full px-3 py-1">
                6 Bulan Terakhir
              </span>
            </div>
            <div className="h-[240px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorValueEmerald" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--color-primary)" stopOpacity={0.18} />
                      <stop offset="95%" stopColor="var(--color-primary)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EFEFF4" />
                  <XAxis
                    dataKey="month"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 11, fill: '#6E6E73', fontWeight: 500 }}
                    dy={8}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 11, fill: '#6E6E73', fontWeight: 500 }}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '12px',
                      border: '1px solid #EFEFF4',
                      boxShadow: '0 8px 24px -6px rgb(29 29 31 / 0.08)',
                      fontSize: '12px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="value"
                    stroke="var(--color-primary)"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#colorValueEmerald)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Quick Actions & Status */}
        <div className="lg:col-span-4 space-y-6">
          {canPosts && (
          <div className="bg-primary rounded-2xl p-6 text-white shadow-[0_14px_36px_-12px_rgba(11,79,60,0.35)] relative overflow-hidden">
            <div className="relative z-10">
              <h2 className="font-title text-lg font-semibold mb-1">Draf Kilat</h2>
              <p className="text-white/75 text-xs mb-5">Tulis gagasan atau berita singkat secara cepat</p>

              <form onSubmit={handleSaveDraft} className="space-y-3.5">
                <input
                  type="text"
                  placeholder="Judul gagasan..."
                  value={draftTitle}
                  onChange={(e) => setDraftTitle(e.target.value)}
                  className="w-full bg-white/12 border border-white/15 rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-white/45 focus:bg-white/20 focus:outline-none transition-colors"
                />
                <textarea
                  placeholder="Intisari konten..."
                  rows={3}
                  value={draftContent}
                  onChange={(e) => setDraftContent(e.target.value)}
                  className="w-full bg-white/12 border border-white/15 rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-white/45 focus:bg-white/20 focus:outline-none transition-colors resize-none"
                />
                {draftNotice && (
                  <p className="text-xs font-medium text-champagne-gold">{draftNotice}</p>
                )}
                <button
                  type="submit"
                  disabled={draftMutation.isPending || !draftTitle.trim()}
                  className="w-full bg-champagne-gold text-on-surface py-2.5 rounded-full text-xs font-semibold hover:opacity-95 transition-opacity flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {draftMutation.isPending ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Edit3 className="w-3.5 h-3.5" />
                  )}
                  Simpan Sebagai Draf
                </button>
              </form>
            </div>
          </div>
          )}

          <div className="bg-surface rounded-2xl p-5 border border-outline-subtle shadow-[0_8px_30px_-12px_rgba(29,29,31,0.05)]">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-primary-tint flex items-center justify-center border border-primary-border">
                <Shield className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h4 className="font-semibold text-on-surface text-sm">Status Sistem</h4>
                <p className="text-xs text-primary font-medium">Semua Layanan Normal</p>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Activity Section */}
        <div className="lg:col-span-12 grid grid-cols-1 md:grid-cols-2 gap-6">
          {canPosts && (
          <div className="bg-surface rounded-2xl border border-outline-subtle shadow-[0_8px_30px_-12px_rgba(29,29,31,0.05)] overflow-hidden">
            <div className="px-6 py-4 border-b border-outline-subtle flex justify-between items-center bg-surface-subtle/40">
              <h3 className="font-semibold text-on-surface text-sm">Warta Terbaru</h3>
              <Link to="/admin/posts" className="text-xs font-medium text-primary hover:underline">
                Lihat Semua
              </Link>
            </div>
            <div className="divide-y divide-outline-subtle">
              {isLoading ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="p-4">
                    <Skeleton variant="text" width="100%" />
                  </div>
                ))
              ) : recentPosts.length > 0 ? (
                recentPosts.map((post) => (
                  <Link
                    key={post.id}
                    to={`/admin/posts/edit/${post.id}`}
                    className="block p-4 hover:bg-surface-subtle/40 transition-colors group"
                  >
                    <div className="flex items-center gap-3.5">
                      <div className="w-10 h-10 rounded-xl bg-surface-subtle flex items-center justify-center shrink-0">
                        <FileText className="w-4 h-4 text-on-surface-muted" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-on-surface group-hover:text-primary transition-colors truncate">
                          {post.title}
                        </p>
                        <p className="text-xs text-on-surface-muted mt-0.5">
                          {post.category?.name || 'Umum'} •{' '}
                          {new Date(post.updated_at).toLocaleDateString('id-ID')}
                        </p>
                      </div>
                    </div>
                  </Link>
                ))
              ) : (
                <div className="p-8 text-center text-xs text-on-surface-muted">Belum ada warta terbaru.</div>
              )}
            </div>
          </div>
          )}

          {canMessages && (
          <div className="bg-surface rounded-2xl border border-outline-subtle shadow-[0_8px_30px_-12px_rgba(29,29,31,0.05)] overflow-hidden">
            <div className="px-6 py-4 border-b border-outline-subtle flex justify-between items-center bg-surface-subtle/40">
              <h3 className="font-semibold text-on-surface text-sm">Pesan Masuk Terkini</h3>
              <Link to="/admin/contact-messages" className="text-xs font-medium text-primary hover:underline">
                Kotak Masuk
              </Link>
            </div>
            <div className="divide-y divide-outline-subtle">
              {isLoading ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="p-4">
                    <Skeleton variant="text" width="100%" />
                  </div>
                ))
              ) : recentMessages.length > 0 ? (
                recentMessages.map((msg) => (
                  <div key={msg.id} className="p-4 hover:bg-surface-subtle/40 transition-colors">
                    <div className="flex items-center gap-3.5">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                          msg.status === 'unread'
                            ? 'bg-primary text-on-primary'
                            : 'bg-surface-subtle text-on-surface-muted'
                        }`}
                      >
                        <Mail className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-on-surface truncate">{msg.name}</p>
                        <p className="text-xs text-on-surface-muted mt-0.5 truncate">
                          {msg.subject || 'Tanpa Subjek'} •{' '}
                          {new Date(msg.created_at).toLocaleDateString('id-ID')}
                        </p>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-8 text-center text-xs text-on-surface-muted">Tidak ada pesan masuk.</div>
              )}
            </div>
          </div>
          )}
        </div>
      </div>
    </div>
  );
}
