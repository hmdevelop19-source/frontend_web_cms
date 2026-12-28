import { useEffect, useState } from 'react';
import { useSearchParams, useLocation } from 'react-router-dom';
import { Search } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import Breadcrumbs from '../../components/Breadcrumbs';
import api from '../../lib/api';
import { useSeoMeta } from '../../hooks/useSeoMeta';
import { useSettingsStore } from '../../store/settingsStore';
import Skeleton from '../../components/ui/Skeleton';
import PublicationHero from '../../components/ui/PublicationHero';
import PublicationCard from '../../components/ui/PublicationCard';
import EditorialPagination from '../../components/ui/EditorialPagination';
import type { PaginatedResponse, Post } from '../../types';

export default function Berita() {
  const [searchParams, setSearchParams] = useSearchParams();
  const page = parseInt(searchParams.get('page') || '1', 10);
  const [searchTerm, setSearchTerm] = useState(searchParams.get('search') || '');

  const { settings } = useSettingsStore();
  const siteName = settings?.site_name || 'PP. Miftahul Ulum Panyeppen';

  const location = useLocation();
  const isNews = location.pathname.startsWith('/news-pesantren');
  const isArtikel = location.pathname.startsWith('/artikel');
  const isKajian = location.pathname.startsWith('/kajian');

  const eyebrow = isNews
    ? 'Kabar Pesantren'
    : isArtikel
    ? 'Literasi Pesantren'
    : isKajian
    ? 'Khazanah Keilmuan'
    : 'Kabar Pesantren';

  const pageTitle = isNews
    ? 'News Pesantren'
    : isArtikel
    ? 'Kumpulan Artikel'
    : isKajian
    ? 'Kajian Keislaman'
    : 'Warta & Berita';

  const pageSubtitle = isNews
    ? `Ikuti kabar terbaru, prestasi santri, dan aktivitas kegiatan di lingkungan ${siteName}.`
    : isArtikel
    ? 'Temukan berbagai tulisan inspiratif dan wawasan bermanfaat dari para pengajar dan santri.'
    : isKajian
    ? 'Materi kajian keagamaan, tafsir, dan fiqh untuk memperdalam pemahaman keislaman.'
    : `Ikuti kabar terbaru, prestasi santri, dan dokumentasi kegiatan terkini di lingkungan ${siteName}.`;

  useSeoMeta({
    title: `${pageTitle} — ${siteName}`,
    description: pageSubtitle,
    type: 'website',
    siteName,
    keywords: `berita pesantren, news pesantren, artikel, kajian, ${siteName}`,
  });

  const { data, isLoading, isError, refetch } = useQuery<PaginatedResponse<Post>>({
    queryKey: ['public-posts', location.pathname, page, searchParams.get('search'), searchParams.get('category')],
    queryFn: async () => {
      const categoryFromUrl = searchParams.get('category');
      let defaultCategory = null;
      if (isNews) defaultCategory = 'news-pesantren';
      else if (isArtikel) defaultCategory = 'artikel';
      else if (isKajian) defaultCategory = 'kajian';

      const response = await api.get('/public/posts', {
        params: {
          search: searchParams.get('search'),
          page,
          category: categoryFromUrl || defaultCategory,
        },
      });
      return response.data;
    },
    retry: 1,
  });

  const posts = data?.data || [];
  const pagination = {
    current_page: data?.meta?.current_page ?? data?.current_page ?? page,
    last_page: data?.meta?.last_page ?? data?.last_page ?? 1,
  };

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [searchParams, location.pathname]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchParams({ ...Object.fromEntries(searchParams), search: searchTerm, page: '1' });
  };

  const handlePageChange = (newPage: number) => {
    setSearchParams({ ...Object.fromEntries(searchParams), page: newPage.toString() });
  };

  const breadcrumbItems = isNews
    ? [{ label: 'News Pesantren' }]
    : [{ label: 'Publikasi', path: '/publikasi' }, { label: pageTitle }];

  return (
    <div className="bg-surface-canvas min-h-screen pb-section">
      <PublicationHero
        eyebrow={eyebrow}
        title={pageTitle}
        subtitle={pageSubtitle}
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        onSearchSubmit={handleSearch}
      />

      <div className="max-w-[1200px] w-full mx-auto px-md sm:px-xl pt-xl flex flex-col gap-lg">
        <Breadcrumbs items={breadcrumbItems} className="!mb-0" />

        {isError ? (
          <div className="rounded-2xl bg-surface border border-outline-subtle p-2xl text-center">
            <h2 className="font-title text-[18px] font-semibold text-on-surface mb-xs">Gagal Memuat Berita</h2>
            <p className="font-body text-[14px] text-on-surface-muted mb-lg">
              Terjadi kendala saat menghubungkan ke server.
            </p>
            <button
              type="button"
              onClick={() => refetch()}
              className="rounded-full bg-primary text-on-primary px-xl py-2.5 font-label text-[13px] font-medium hover:bg-primary-hover transition-colors"
            >
              Coba Lagi
            </button>
          </div>
        ) : isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-lg">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Skeleton key={i} height="360px" className="rounded-2xl" />
            ))}
          </div>
        ) : posts.length > 0 ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-lg items-stretch">
              {posts.map((post, idx) => (
                <PublicationCard
                  key={post.id}
                  post={post}
                  index={idx}
                  basePath={isNews ? '/news-pesantren' : '/berita'}
                />
              ))}
            </div>

            <EditorialPagination
              currentPage={pagination.current_page}
              lastPage={pagination.last_page}
              onPageChange={handlePageChange}
            />
          </>
        ) : (
          <div className="rounded-2xl bg-surface border border-outline-subtle p-2xl text-center">
            <Search className="w-10 h-10 text-on-surface-muted/30 mx-auto mb-md" strokeWidth={1.5} />
            <p className="font-body text-[14px] text-on-surface-muted mb-md">
              {searchTerm
                ? `Tidak ada berita ditemukan untuk kata kunci “${searchTerm}”.`
                : 'Belum ada berita tersedia untuk kategori ini.'}
            </p>
            {searchTerm && (
              <button
                type="button"
                onClick={() => {
                  setSearchTerm('');
                  setSearchParams({});
                }}
                className="rounded-full bg-primary-tint border border-primary-border text-primary px-lg py-xs font-label text-[13px] font-medium hover:bg-primary hover:text-on-primary transition-colors"
              >
                Reset Pencarian
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
