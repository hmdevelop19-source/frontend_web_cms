import { useCallback, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Image as ImageIcon, X } from 'lucide-react';
import { useInfiniteQuery } from '@tanstack/react-query';
import api from '../../lib/api';
import { getImageUrl } from '../../lib/utils';
import { useSettingsStore } from '../../store/settingsStore';
import Skeleton from '../../components/ui/Skeleton';
import EditorialPageHeader from '../../components/ui/EditorialPageHeader';
import { BentoReveal, BentoSpotlightCard } from '../../components/motion/ScrollEffects';
import type { Media, PaginatedResponse } from '../../types';

export default function PublicGaleri() {
  const [activeCategory, setActiveCategory] = useState('Semua');
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const settings = useSettingsStore((state) => state.settings);
  const siteName = settings?.site_name || 'PP. Miftahul Ulum Panyeppen';

  const { data, isLoading, isError, refetch, fetchNextPage, hasNextPage, isFetchingNextPage } = useInfiniteQuery({
    queryKey: ['public-gallery', activeCategory],
    queryFn: async ({ pageParam }) => {
      const response = await api.get<PaginatedResponse<Media>>('/public/gallery', {
        params: { page: pageParam, category: activeCategory === 'Semua' ? undefined : activeCategory },
      });
      return response.data;
    },
    initialPageParam: 1,
    getNextPageParam: (last) =>
      last.meta && last.meta.current_page < last.meta.last_page ? last.meta.current_page + 1 : undefined,
  });
  const filteredMedia = data?.pages.flatMap((p) => p.data) ?? [];

  useEffect(() => {
    document.title = `Lensa Pesantren — ${siteName}`;
    window.scrollTo(0, 0);
  }, [siteName]);

  const categories = ['Semua', 'Kegiatan', 'Sarana', 'Prestasi', 'Acara', 'Lainnya'];

  const handleNext = useCallback(
    (e?: React.MouseEvent) => {
      e?.stopPropagation();
      if (selectedIndex !== null && filteredMedia.length > 0) {
        setSelectedIndex((selectedIndex + 1) % filteredMedia.length);
      }
    },
    [selectedIndex, filteredMedia.length]
  );

  const handlePrev = useCallback(
    (e?: React.MouseEvent) => {
      e?.stopPropagation();
      if (selectedIndex !== null && filteredMedia.length > 0) {
        setSelectedIndex((selectedIndex - 1 + filteredMedia.length) % filteredMedia.length);
      }
    },
    [selectedIndex, filteredMedia.length]
  );

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (selectedIndex === null) return;
      if (e.key === 'ArrowRight') handleNext();
      if (e.key === 'ArrowLeft') handlePrev();
      if (e.key === 'Escape') setSelectedIndex(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedIndex, handleNext, handlePrev]);

  return (
    <div className="bg-surface-canvas min-h-screen pb-section">
      <EditorialPageHeader
        eyebrow="Galeri Visual"
        title="Lensa Pesantren"
        subtitle="Capture The Essence & Vision — Cermin kegiatan dan kebersamaan santri dalam menimba ilmu."
        breadcrumbs={[{ label: 'Galeri' }]}
      >
        <div className="mt-sm flex items-center justify-start sm:justify-center gap-xs overflow-x-auto scrollbar-hide pb-1">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setActiveCategory(cat);
                setSelectedIndex(null);
              }}
              className={`px-md py-1.5 rounded-full font-label text-[12px] font-medium whitespace-nowrap transition-colors duration-150 ${
                activeCategory === cat
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface border border-outline-subtle text-on-surface-muted hover:text-on-surface'
              }`}
            >
              {cat === 'Sarana' ? 'Sarana & Prasarana' : cat}
            </button>
          ))}
        </div>
      </EditorialPageHeader>

      <section className="max-w-[1200px] mx-auto px-md sm:px-xl pt-2xl">
        {isError ? (
          <div className="rounded-2xl bg-surface border border-outline-subtle p-2xl text-center max-w-lg mx-auto">
            <h2 className="font-title text-[18px] font-semibold text-on-surface mb-xs">Gagal Memuat Galeri</h2>
            <p className="font-body text-[14px] text-on-surface-muted mb-lg">
              Terjadi kendala saat menghimpun dokumentasi visual.
            </p>
            <button
              type="button"
              onClick={() => refetch()}
              className="rounded-full bg-primary text-on-primary px-xl py-2.5 font-label text-[13px] font-medium hover:bg-primary-hover transition-colors"
            >
              Muat Ulang Galeri
            </button>
          </div>
        ) : isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-lg">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Skeleton key={i} height="260px" className="rounded-xl" />
            ))}
          </div>
        ) : filteredMedia.length > 0 ? (
          <div className="columns-1 sm:columns-2 lg:columns-3 gap-lg space-y-lg">
            {filteredMedia.map((item, index) => (
              <BentoReveal key={item.id} delay={Math.min(index, 8) * 50} className="break-inside-avoid">
                <BentoSpotlightCard className="rounded-xl bg-surface border border-outline-subtle shadow-[0_12px_40px_-12px_rgba(29,29,31,0.06)]">
                  <button
                    type="button"
                    onClick={() => setSelectedIndex(index)}
                    className="w-full text-left group relative overflow-hidden cursor-zoom-in block"
                  >
                    <img
                      src={getImageUrl(item.file_path)}
                      alt={item.alt_text || item.filename || 'Galeri Pesantren'}
                      loading="lazy"
                      className="w-full h-auto object-cover block transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-x-3 bottom-3 rounded-lg bg-surface/90 backdrop-blur-md border border-outline-subtle px-md py-sm opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200">
                      <span className="block font-label text-[11px] font-medium text-primary">
                        {item.category || 'Dokumentasi'}
                      </span>
                      <span className="block font-title text-[13px] font-semibold text-on-surface truncate">
                        {item.filename?.split('.')[0] || 'Media Pesantren'}
                      </span>
                    </div>
                  </button>
                </BentoSpotlightCard>
              </BentoReveal>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl bg-surface border border-outline-subtle p-2xl text-center">
            <ImageIcon className="w-12 h-12 text-on-surface-muted/30 mx-auto mb-md" strokeWidth={1.25} />
            <h3 className="font-title text-[17px] font-semibold text-on-surface mb-xs">Album Masih Kosong</h3>
            <p className="font-body text-[14px] text-on-surface-muted">
              Dokumentasi visual untuk kategori ini akan segera hadir.
            </p>
          </div>
        )}

        {hasNextPage && (
          <div className="pt-xl text-center">
            <button
              type="button"
              onClick={() => fetchNextPage()}
              disabled={isFetchingNextPage}
              className="rounded-full bg-primary text-on-primary px-xl py-2.5 font-label text-[13px] font-medium hover:bg-primary-hover transition-colors disabled:opacity-60"
            >
              {isFetchingNextPage ? 'Memuat...' : 'Muat Lebih Banyak'}
            </button>
          </div>
        )}
      </section>

      {/* Lightbox Modal */}
      {selectedIndex !== null && filteredMedia[selectedIndex] && (
        <div
          className="fixed inset-0 z-[100] bg-on-surface/85 backdrop-blur-xl flex items-center justify-center p-md sm:p-xl select-none"
          onClick={() => setSelectedIndex(null)}
        >
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Foto sebelumnya"
            className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-surface/90 text-on-surface flex items-center justify-center hover:bg-surface transition-colors absolute left-4 sm:left-8 top-1/2 -translate-y-1/2 z-20"
          >
            <ChevronLeft className="w-5 h-5" strokeWidth={1.5} />
          </button>

          <button
            type="button"
            onClick={handleNext}
            aria-label="Foto berikutnya"
            className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-surface/90 text-on-surface flex items-center justify-center hover:bg-surface transition-colors absolute right-4 sm:right-8 top-1/2 -translate-y-1/2 z-20"
          >
            <ChevronRight className="w-5 h-5" strokeWidth={1.5} />
          </button>

          <button
            type="button"
            onClick={() => setSelectedIndex(null)}
            aria-label="Tutup galeri"
            className="w-10 h-10 rounded-full bg-surface/90 text-on-surface flex items-center justify-center hover:bg-surface transition-colors absolute top-5 right-5 z-20"
          >
            <X className="w-5 h-5" strokeWidth={1.5} />
          </button>

          <div className="max-w-4xl max-h-[88vh] relative" onClick={(e) => e.stopPropagation()}>
            <div className="rounded-2xl overflow-hidden bg-surface border border-outline-subtle shadow-2xl">
              <img
                src={getImageUrl(filteredMedia[selectedIndex].file_path)}
                alt={filteredMedia[selectedIndex].filename || 'Galeri'}
                className="max-w-full max-h-[76vh] object-contain mx-auto block bg-black"
              />
              <div className="px-lg py-md bg-surface flex items-center justify-between gap-md">
                <div className="min-w-0">
                  <span className="font-label text-[11px] font-medium text-primary block">
                    {filteredMedia[selectedIndex].category || 'Dokumentasi'}
                  </span>
                  <h3 className="font-title text-[15px] font-semibold text-on-surface truncate">
                    {filteredMedia[selectedIndex].filename?.split('.')[0] || 'Media'}
                  </h3>
                </div>
                <span className="font-label text-[12px] text-on-surface-muted tabular-nums shrink-0">
                  {selectedIndex + 1} / {filteredMedia.length}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
