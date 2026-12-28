import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { LayoutGrid } from 'lucide-react';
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

interface CategoryItem {
  id: number;
  name: string;
  slug: string;
}

export default function Publications() {
  const [searchParams, setSearchParams] = useSearchParams();
  const page = parseInt(searchParams.get('page') || '1', 10);
  const [searchTerm, setSearchTerm] = useState(searchParams.get('search') || '');
  const activeCategory = searchParams.get('category') || '';

  const { settings } = useSettingsStore();
  const siteName = settings?.site_name || 'PP. Miftahul Ulum Panyeppen';

  useSeoMeta({
    title: `Publikasi & News Pesantren — ${siteName}`,
    description: `Ikuti kabar terbaru, prestasi santri, artikel, dan kajian di lingkungan ${siteName}.`,
    type: 'website',
  });

  const { data: categories = [] } = useQuery<CategoryItem[]>({
    queryKey: ['public-categories'],
    queryFn: async () => {
      const response = await api.get('/public/categories');
      return response.data;
    },
  });

  const { data, isLoading, isError } = useQuery<PaginatedResponse<Post>>({
    queryKey: ['publications', page, activeCategory, searchParams.get('search')],
    queryFn: async () => {
      const response = await api.get('/public/posts', {
        params: {
          search: searchParams.get('search'),
          page,
          category: activeCategory,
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
  }, [searchParams]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchParams({ ...Object.fromEntries(searchParams), search: searchTerm, page: '1' });
  };

  const setCategory = (slug: string) => {
    setSearchParams({ ...Object.fromEntries(searchParams), category: slug, page: '1' });
  };

  const handlePageChange = (newPage: number) => {
    setSearchParams({ ...Object.fromEntries(searchParams), page: newPage.toString() });
  };

  return (
    <div className="bg-surface-canvas min-h-screen pb-section">
      <PublicationHero
        eyebrow="Kabar & Literasi Pesantren"
        title="Publikasi & Warta Pesantren"
        subtitle={`Ikuti kabar terbaru, prestasi santri, artikel, dan aktivitas kegiatan di lingkungan ${siteName}.`}
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        onSearchSubmit={handleSearch}
      />

      <div className="max-w-[1200px] w-full mx-auto px-md sm:px-xl pt-xl flex flex-col gap-lg">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-md">
          <Breadcrumbs items={[{ label: 'Publikasi' }]} className="!mb-0" />

          <div className="flex items-center gap-xs overflow-x-auto scrollbar-hide">
            <button
              type="button"
              onClick={() => setCategory('')}
              className={`px-md py-1.5 rounded-full font-label text-[12px] font-medium whitespace-nowrap transition-colors duration-150 ${
                !activeCategory
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface border border-outline-subtle text-on-surface-muted hover:text-on-surface'
              }`}
            >
              Semua
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.slug)}
                className={`px-md py-1.5 rounded-full font-label text-[12px] font-medium whitespace-nowrap transition-colors duration-150 ${
                  activeCategory === cat.slug
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface border border-outline-subtle text-on-surface-muted hover:text-on-surface'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {isError ? (
          <div className="rounded-2xl bg-surface border border-outline-subtle p-2xl text-center">
            <p className="font-body text-[15px] text-error">Gagal memuat data publikasi.</p>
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
                <PublicationCard key={post.id} post={post} index={idx} />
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
            <LayoutGrid className="w-12 h-12 text-on-surface-muted/30 mx-auto mb-md" strokeWidth={1.25} />
            <p className="font-body text-[15px] text-on-surface-muted">
              Belum ada publikasi ditemukan pada kategori ini.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
