import { useState } from 'react';
import { useInfiniteQuery } from '@tanstack/react-query';
import { ExternalLink, Play, PlayCircle, X } from 'lucide-react';
import api from '../../lib/api';
import { getYouTubeID } from '../../lib/utils';
import SEO from '../../components/SEO';
import Skeleton from '../../components/ui/Skeleton';
import EditorialPageHeader from '../../components/ui/EditorialPageHeader';
import { BentoReveal, BentoSpotlightCard } from '../../components/motion/ScrollEffects';
import type { PaginatedResponse, Video as VideoType } from '../../types';

export default function Video() {
  const [active, setActive] = useState<VideoType | null>(null);

  const { data, isLoading, isError, refetch, fetchNextPage, hasNextPage, isFetchingNextPage } = useInfiniteQuery({
    queryKey: ['public-videos'],
    queryFn: async ({ pageParam }) => {
      const response = await api.get<PaginatedResponse<VideoType>>('/public/videos', { params: { page: pageParam } });
      return response.data;
    },
    initialPageParam: 1,
    getNextPageParam: (last) =>
      last.meta && last.meta.current_page < last.meta.last_page ? last.meta.current_page + 1 : undefined,
  });

  const videos = data?.pages.flatMap((p) => p.data) ?? [];
  const activeId = getYouTubeID(active?.youtube_url);

  return (
    <div className="bg-surface-canvas min-h-screen pb-section">
      <SEO title="Video Dokumentasi" description="Kumpulan video kegiatan, kajian, dan dokumentasi resmi pesantren." />

      <EditorialPageHeader
        eyebrow="Sinema Pesantren"
        title="Video Dokumentasi"
        subtitle="Kumpulan video kegiatan, kajian, dan dokumentasi resmi pesantren."
        breadcrumbs={[{ label: 'Video' }]}
      />

      <section className="max-w-[1200px] mx-auto px-md sm:px-xl pt-2xl">
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-lg">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} height="260px" className="rounded-xl" />
            ))}
          </div>
        ) : isError ? (
          <div className="rounded-2xl bg-surface border border-outline-subtle p-2xl text-center">
            <p className="font-body text-[15px] text-on-surface-muted mb-md">Video gagal dimuat.</p>
            <button
              type="button"
              onClick={() => refetch()}
              className="rounded-full bg-primary text-on-primary px-xl py-2.5 font-label text-[13px] font-medium hover:bg-primary-hover transition-colors"
            >
              Muat Ulang
            </button>
          </div>
        ) : videos.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-lg">
            {videos.map((video, idx) => {
              const id = getYouTubeID(video.youtube_url);
              const cover = (
                <div className="relative aspect-video bg-primary-deep overflow-hidden">
                  {id && (
                    <img
                      src={`https://img.youtube.com/vi/${id}/hqdefault.jpg`}
                      alt=""
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  )}
                  <span className="absolute inset-0 m-auto w-12 h-12 rounded-full bg-champagne-gold text-primary-deep flex items-center justify-center shadow-lg">
                    {id ? <Play className="w-5 h-5 ml-0.5 fill-current" /> : <ExternalLink className="w-5 h-5" />}
                  </span>
                </div>
              );
              const label = `Putar video ${video.title}`;

              return (
                <BentoReveal key={video.id} delay={Math.min(idx, 8) * 50}>
                  <BentoSpotlightCard className="h-full rounded-xl bg-surface border border-outline-subtle overflow-hidden flex flex-col">
                    {id ? (
                      <button type="button" onClick={() => setActive(video)} aria-label={label} className="group block w-full">
                        {cover}
                      </button>
                    ) : (
                      <a href={video.youtube_url} target="_blank" rel="noreferrer" aria-label={label} className="group block">
                        {cover}
                      </a>
                    )}
                    <div className="p-lg flex flex-col gap-xs">
                      <h2 className="font-title text-[16px] font-semibold text-on-surface">{video.title}</h2>
                      {video.description && (
                        <p className="font-body text-[14px] leading-[22px] text-on-surface-muted line-clamp-3">
                          {video.description}
                        </p>
                      )}
                    </div>
                  </BentoSpotlightCard>
                </BentoReveal>
              );
            })}
          </div>
        ) : (
          <div className="rounded-2xl bg-surface border border-outline-subtle p-2xl text-center">
            <PlayCircle className="w-12 h-12 text-on-surface-muted/30 mx-auto mb-md" strokeWidth={1.25} />
            <p className="font-body text-[15px] text-on-surface-muted">Belum ada video yang dipublikasikan.</p>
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

      {active && activeId && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={active.title}
          onClick={() => setActive(null)}
          onKeyDown={(e) => e.key === 'Escape' && setActive(null)}
          className="fixed inset-0 z-[100] bg-on-surface/85 backdrop-blur-xl flex items-center justify-center p-md"
        >
          <button
            type="button"
            autoFocus
            onClick={() => setActive(null)}
            aria-label="Tutup video"
            className="absolute top-5 right-5 w-10 h-10 rounded-full bg-surface/90 text-on-surface flex items-center justify-center"
          >
            <X className="w-5 h-5" strokeWidth={1.5} />
          </button>
          <div className="w-full max-w-4xl aspect-video rounded-2xl overflow-hidden bg-black" onClick={(e) => e.stopPropagation()}>
            <iframe
              src={`https://www.youtube.com/embed/${activeId}?autoplay=1&rel=0`}
              title={active.title}
              allow="autoplay; encrypted-media; picture-in-picture"
              allowFullScreen
              className="w-full h-full"
            />
          </div>
        </div>
      )}
    </div>
  );
}
