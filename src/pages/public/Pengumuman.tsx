import { useEffect, useState } from 'react';
import { Bell, Calendar, ChevronRight, Megaphone, Search } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import api from '../../lib/api';
import EditorialPageHeader from '../../components/ui/EditorialPageHeader';
import EditorialPagination from '../../components/ui/EditorialPagination';
import Skeleton from '../../components/ui/Skeleton';
import { BentoReveal, BentoSpotlightCard } from '../../components/motion/ScrollEffects';
import type { Announcement, PaginatedResponse } from '../../types';

export default function Announcements() {
  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [triggerSearch, setTriggerSearch] = useState('');

  const { data, isLoading } = useQuery<PaginatedResponse<Announcement>>({
    queryKey: ['public-announcements', page, triggerSearch],
    queryFn: async () => {
      const response = await api.get('/public/announcements', {
        params: {
          page,
          search: triggerSearch,
        },
      });
      return response.data;
    },
  });

  const announcements = data?.data || [];
  const pagination = {
    current_page: data?.meta?.current_page ?? data?.current_page ?? 1,
    last_page: data?.meta?.last_page ?? data?.last_page ?? 1,
    total: data?.meta?.total ?? data?.total ?? announcements.length,
  };

  useEffect(() => {
    document.title = 'Pengumuman Resmi — PP. Miftahul Ulum Panyeppen';
    window.scrollTo(0, 0);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setTriggerSearch(searchTerm);
    setPage(1);
  };

  return (
    <div className="bg-surface-canvas min-h-screen pb-section">
      <EditorialPageHeader
        eyebrow="Informasi & Pengumuman"
        title="Pengumuman & Layanan"
        subtitle="Akses seluruh pemberitahuan resmi, edaran akademik, dan informasi penting bagi santri serta wali santri."
        breadcrumbs={[{ label: 'Pengumuman' }]}
      >
        <form
          onSubmit={handleSearch}
          className="mt-sm bg-surface p-1.5 rounded-full border border-outline-subtle shadow-[0_12px_36px_-12px_rgba(29,29,31,0.08)] flex items-center gap-xs max-w-xl mx-auto"
        >
          <div className="flex-1 relative flex items-center">
            <Search className="w-4 h-4 text-on-surface-muted absolute left-4" strokeWidth={1.5} />
            <input
              type="text"
              placeholder="Cari pengumuman..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-transparent pl-11 pr-3 py-2.5 border-none focus:ring-0 focus:outline-none text-[14px] text-on-surface placeholder:text-on-surface-muted/70"
            />
          </div>
          <button
            type="submit"
            className="rounded-full bg-primary text-on-primary px-lg py-2.5 font-label text-[13px] font-medium hover:bg-primary-hover transition-colors shrink-0 active:scale-95"
          >
            Cari
          </button>
        </form>
      </EditorialPageHeader>

      <section className="max-w-[1040px] mx-auto px-md sm:px-xl pt-2xl">
        <div className="flex items-center justify-between mb-lg">
          <span className="font-label text-[13px] font-medium text-on-surface-muted tabular-nums">
            {pagination.total} Pengumuman Tersedia
          </span>
        </div>

        {isLoading ? (
          <div className="space-y-md">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} height="130px" className="rounded-xl" />
            ))}
          </div>
        ) : announcements.length > 0 ? (
          <>
            <BentoReveal>
              <BentoSpotlightCard className="rounded-2xl bg-surface border border-outline-subtle shadow-[0_12px_40px_-12px_rgba(29,29,31,0.05)] divide-y divide-outline-subtle overflow-hidden">
                {announcements.map((item) => (
                  <Link
                    key={item.id}
                    to={`/pengumuman/${item.slug}`}
                    className="group flex flex-col sm:flex-row items-start sm:items-center gap-md sm:gap-lg p-lg hover:bg-surface-subtle/50 transition-colors duration-150"
                  >
                    <div
                      className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 border ${
                        item.priority === 'high'
                          ? 'bg-primary-tint border-primary-border text-primary'
                          : 'bg-surface-subtle border-outline-subtle text-on-surface-muted'
                      }`}
                    >
                      <Bell className="w-5 h-5" strokeWidth={1.5} />
                    </div>

                    <div className="flex-1 min-w-0 flex flex-col gap-xs">
                      <div className="flex flex-wrap items-center gap-sm">
                        <span className="inline-flex items-center gap-1 rounded-full bg-surface-subtle text-on-surface-muted px-sm py-0.5 font-label text-[12px] font-medium tabular-nums">
                          <Calendar className="w-3 h-3" strokeWidth={1.5} />
                          {new Date(item.created_at).toLocaleDateString('id-ID', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </span>
                        <span
                          className={`font-label text-[12px] font-medium ${
                            item.priority === 'high' ? 'text-champagne-gold' : 'text-primary'
                          }`}
                        >
                          {item.priority === 'high' ? 'Prioritas' : 'Informasi Resmi'}
                        </span>
                      </div>

                      <h2 className="font-title text-[17px] leading-[24px] tracking-[-0.01em] font-semibold text-on-surface group-hover:text-primary transition-colors">
                        {item.title}
                      </h2>

                      <p className="font-body text-[13px] leading-[19px] text-on-surface-muted line-clamp-2">
                        {item.content
                          ? item.content.replace(/<[^>]*>?/gm, '')
                          : 'Informasi resmi dari pihak pesantren untuk seluruh santri.'}
                      </p>
                    </div>

                    <ChevronRight
                      className="hidden sm:block w-4 h-4 text-on-surface-muted group-hover:text-primary group-hover:translate-x-0.5 shrink-0 transition-all"
                      strokeWidth={1.5}
                    />
                  </Link>
                ))}
              </BentoSpotlightCard>
            </BentoReveal>

            <EditorialPagination
              currentPage={pagination.current_page}
              lastPage={pagination.last_page}
              onPageChange={setPage}
            />
          </>
        ) : (
          <div className="rounded-2xl bg-surface border border-outline-subtle p-2xl text-center">
            <Megaphone className="w-12 h-12 text-on-surface-muted/30 mx-auto mb-md" strokeWidth={1.25} />
            <h3 className="font-title text-[17px] font-semibold text-on-surface mb-xs">Belum Ada Pengumuman</h3>
            <p className="font-body text-[14px] text-on-surface-muted">
              Silakan periksa kembali nanti untuk pembaruan resmi dari pesantren.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
