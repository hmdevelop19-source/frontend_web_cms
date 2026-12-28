import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, Calendar, Check, Clock, Play, Share2, User, X } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import Breadcrumbs from '../../components/Breadcrumbs';
import api from '../../lib/api';
import { getImageUrl } from '../../lib/utils';
import SEO from '../../components/SEO';
import Skeleton from '../../components/ui/Skeleton';
import EditorialCover from '../../components/ui/EditorialCover';
import { BentoReveal } from '../../components/motion/ScrollEffects';
import { formatHijriArabic, gregorianToHijri, type HijriCalendarApiResponse } from '../../lib/hijriCalendar';
import type { HomeData, PaginatedResponse, Post } from '../../types';

const getYouTubeID = (url: string): string | null => {
  if (!url) return null;
  const regExp = /^.*(?:youtu\.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  return match && match[1].length === 11 ? match[1] : null;
};

export default function BeritaDetail() {
  const { slug } = useParams();
  const [copied, setCopied] = useState(false);
  const [activeVideoUrl, setActiveVideoUrl] = useState<string | null>(null);

  const { data: post, isLoading: isPostLoading, isError, refetch } = useQuery<Post>({
    queryKey: ['public-post', slug],
    queryFn: async () => {
      const response = await api.get(`/public/posts/${slug}`);
      return response.data;
    },
    retry: 1,
  });

  const { data: relatedPostsData } = useQuery<PaginatedResponse<Post>>({
    queryKey: ['related-posts', post?.id],
    queryFn: async () => {
      const response = await api.get('/public/posts', { params: { limit: 4 } });
      return response.data;
    },
    enabled: !!post?.id,
  });

  const { data: homeData } = useQuery<HomeData>({
    queryKey: ['home-data-sidebar'],
    queryFn: async () => {
      const response = await api.get('/public/home');
      return response.data;
    },
  });

  const { data: hijriCalendarData } = useQuery<HijriCalendarApiResponse>({
    queryKey: ['public-hijri-calendar'],
    queryFn: async () => {
      const response = await api.get('/public/hijri-calendar');
      return response.data;
    },
    staleTime: 6 * 60 * 60 * 1000,
  });

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  const relatedPosts = (relatedPostsData?.data || []).filter((p) => p.id !== post?.id).slice(0, 3);

  if (isError) {
    return (
      <div className="min-h-[65vh] bg-surface-canvas flex flex-col items-center justify-center text-center px-md py-3xl">
        <h1 className="font-headline text-[28px] font-semibold text-on-surface mb-xs">Gagal Menghubungkan</h1>
        <p className="font-body text-[15px] text-on-surface-muted max-w-md mb-lg">
          Maaf, kami tidak dapat memuat konten berita saat ini.
        </p>
        <div className="flex flex-wrap justify-center gap-sm">
          <button
            type="button"
            onClick={() => refetch()}
            className="rounded-full bg-primary text-on-primary px-xl py-2.5 font-label text-[14px] font-medium hover:bg-primary-hover transition-colors"
          >
            Muat Ulang
          </button>
          <Link
            to="/publikasi"
            className="rounded-full bg-surface border border-outline text-on-surface px-xl py-2.5 font-label text-[14px] font-medium hover:bg-surface-subtle transition-colors"
          >
            Publikasi
          </Link>
        </div>
      </div>
    );
  }

  if (isPostLoading) {
    return (
      <div className="max-w-[1200px] mx-auto px-md sm:px-xl py-2xl bg-surface-canvas">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-xl">
          <div className="lg:col-span-8 flex flex-col gap-lg">
            <Skeleton width="220px" height="18px" />
            <Skeleton width="130px" height="28px" className="rounded-full" />
            <Skeleton height="380px" className="rounded-2xl" />
            <Skeleton height="42px" width="85%" />
            <Skeleton height="260px" className="rounded-xl" />
          </div>
          <div className="lg:col-span-4 flex flex-col gap-xl">
            <Skeleton height="340px" className="rounded-xl" />
            <Skeleton height="260px" className="rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-[65vh] bg-surface-canvas flex flex-col items-center justify-center text-center px-md py-3xl">
        <h1 className="font-headline text-[28px] font-semibold text-on-surface mb-xs">Berita Tidak Ditemukan</h1>
        <p className="font-body text-[15px] text-on-surface-muted mb-lg">
          Artikel yang Anda cari mungkin sudah dipindahkan atau dihapus.
        </p>
        <Link
          to="/publikasi"
          className="rounded-full bg-primary text-on-primary px-xl py-2.5 font-label text-[14px] font-medium hover:bg-primary-hover transition-colors"
        >
          Kembali ke Publikasi
        </Link>
      </div>
    );
  }

  const finalCoverImage = post.cover_image_obj
    ? getImageUrl(post.cover_image_obj.file_path)
    : post.cover_image
    ? getImageUrl(post.cover_image)
    : null;

  const postDateIso = (post.published_at || post.created_at || '').slice(0, 10);
  const postHijri = postDateIso ? gregorianToHijri(postDateIso, hijriCalendarData?.taqwim) : null;

  const wordCount = (post.content || '').replace(/<[^>]+>/g, '').trim().split(/\s+/).filter(Boolean).length;
  const readMinutes = Math.max(1, Math.ceil(wordCount / 180));

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    headline: post.title,
    image: [finalCoverImage || `${window.location.origin}/hero-panyeppen.jpg`],
    datePublished: post.created_at,
    dateModified: post.updated_at,
    author: [
      {
        '@type': 'Person',
        name: post.user?.name || 'Redaksi',
        url: window.location.origin,
      },
    ],
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const video = homeData?.featured_video;
  const rawVideoUrl = video?.youtube_url || video?.video_url || '';
  const rawVideoId = getYouTubeID(rawVideoUrl);
  const videoId = rawVideoId && rawVideoId !== 'dQw4w9WgXcQ' ? rawVideoId : null;
  const videoUrl = videoId ? rawVideoUrl : '';

  return (
    <div className="bg-surface-canvas min-h-screen pb-section">
      <SEO
        title={post.meta_title || post.title}
        description={post.meta_description || post.excerpt || post.content?.replace(/<[^>]+>/g, '').slice(0, 160)}
        image={finalCoverImage || undefined}
        type="article"
        structuredData={articleSchema}
      />

      <div className="max-w-[1200px] w-full mx-auto px-md sm:px-xl py-xl sm:py-2xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-xl items-start">
          {/* Left Column (~66%): Breadcrumb, Badge, Photo, Metadata, Title, Body Card */}
          <article className="lg:col-span-8 flex flex-col gap-lg">
            <Breadcrumbs
              items={[{ label: 'Publikasi', path: '/publikasi' }, { label: post.title }]}
              className="!mb-0"
            />

            {/* Category Badge */}
            <div>
              <span
                role="status"
                className="inline-flex items-center gap-xs rounded-full bg-primary-tint border border-primary-border text-on-primary-tint px-md py-xs font-label text-[13px] font-medium"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-primary" aria-hidden="true" />
                <span>{post.category?.name || 'News Pesantren'}</span>
              </span>
            </div>

            {/* Featured Editorial Photo */}
            <BentoReveal>
              <div className="rounded-2xl overflow-hidden border border-outline-subtle shadow-[0_20px_50px_-15px_rgba(29,29,31,0.10)] bg-surface-subtle">
                <img
                  src={finalCoverImage || '/hero-panyeppen.jpg'}
                  alt={post.title}
                  onError={(e) => {
                    const img = e.currentTarget;
                    if (!img.src.endsWith('/hero-panyeppen.jpg')) {
                      img.src = '/hero-panyeppen.jpg';
                    }
                  }}
                  className="w-full h-[240px] sm:h-[380px] object-cover block"
                />
              </div>
            </BentoReveal>

            {/* Metadata Row */}
            <div className="flex flex-wrap items-center gap-md sm:gap-lg text-on-surface-muted pt-xs">
              <div className="inline-flex items-center gap-xs">
                <Calendar className="w-4 h-4 text-champagne-gold" strokeWidth={1.5} aria-hidden="true" />
                <span className="font-label text-[12px] font-medium tabular-nums">
                  {new Date(post.published_at || post.created_at).toLocaleDateString('id-ID', {
                    day: '2-digit',
                    month: 'long',
                    year: 'numeric',
                  })}
                </span>
                {postHijri && (
                  <span
                    dir="rtl"
                    lang="ar"
                    style={{ fontFamily: '"Noto Naskh Arabic", "Inter", sans-serif' }}
                    className="text-[12px] text-primary font-medium ml-1"
                  >
                    · {formatHijriArabic(postHijri)}
                  </span>
                )}
              </div>

              <div className="inline-flex items-center gap-xs">
                <User className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
                <span className="font-label text-[12px] font-medium">{post.user?.name || 'Super Administrator'}</span>
              </div>

              <div className="inline-flex items-center gap-xs">
                <Clock className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
                <span className="font-label text-[12px] font-medium tabular-nums">{readMinutes} Menit Baca</span>
              </div>
            </div>

            {/* Article Title */}
            <h1 className="font-headline text-[28px] leading-[34px] md:text-[36px] md:leading-[42px] tracking-[-0.025em] font-semibold text-on-surface text-balance">
              {post.title}
            </h1>

            {/* Article Body Surface Card */}
            <BentoReveal>
              <div className="rounded-xl bg-surface border border-outline-subtle p-lg sm:p-xl shadow-[0_12px_40px_-12px_rgba(29,29,31,0.05)] flex flex-col gap-xl">
                <div className="prose prose-lg max-w-prose text-on-surface font-body text-[16px] sm:text-[18px] leading-[28px] tracking-[-0.005em]">
                  <div dangerouslySetInnerHTML={{ __html: post.content }} className="rich-text-content" />
                </div>

                {/* Share Footer */}
                <div className="pt-lg border-t border-outline-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-md">
                  <div className="flex items-center gap-md">
                    <div className="w-10 h-10 rounded-full bg-primary-tint border border-primary-border flex items-center justify-center text-primary shrink-0">
                      <Share2 className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
                    </div>
                    <div className="flex flex-col">
                      <span className="font-title text-[17px] leading-[24px] tracking-[-0.01em] font-semibold text-on-surface">
                        Bagikan Artikel
                      </span>
                      <span className="font-body text-[13px] leading-[19px] text-on-surface-muted">
                        Sebarkan informasi ini kepada wali santri &amp; alumni
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="inline-flex items-center justify-center gap-xs rounded-full bg-surface-subtle border border-outline text-on-surface px-lg py-sm font-label text-[13px] font-medium hover:bg-primary-tint hover:text-primary hover:border-primary-border transition-colors duration-150 shrink-0"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-primary" strokeWidth={1.75} /> : null}
                    <span>{copied ? 'Tautan Disalin' : 'Salin Tautan'}</span>
                  </button>
                </div>
              </div>
            </BentoReveal>
          </article>

          {/* Right Column (~34%): Eksplorasi Lainnya & Sinema Pesantren */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 flex flex-col gap-xl">
            {/* Eksplorasi Lainnya Card */}
            <BentoReveal delay={60}>
              <section className="rounded-xl bg-surface border border-outline-subtle p-lg shadow-[0_12px_40px_-12px_rgba(29,29,31,0.06)] flex flex-col gap-lg">
                <h2 className="font-headline text-[20px] leading-[28px] tracking-[-0.015em] font-semibold text-on-surface">
                  Eksplorasi Lainnya
                </h2>

                <div className="flex flex-col gap-md">
                  {relatedPosts.map((item, idx) => {
                    const thumb = item.cover_image_obj?.file_path || item.cover_image;
                    return (
                      <Link
                        to={`/berita/${item.slug}`}
                        key={item.id}
                        className="group flex items-start gap-md p-xs rounded-md hover:bg-surface-subtle/60 transition-colors duration-150"
                      >
                        {thumb ? (
                          <img
                            src={getImageUrl(thumb)}
                            alt={item.title}
                            loading="lazy"
                            className="w-14 h-14 rounded-md object-cover shrink-0 bg-surface-subtle"
                          />
                        ) : (
                          <EditorialCover compact variant={idx} className="w-14 h-14 rounded-md shrink-0" />
                        )}

                        <div className="flex flex-col gap-xs min-w-0">
                          <h3 className="font-label text-[13px] leading-[18px] font-medium text-on-surface group-hover:text-primary transition-colors duration-150 line-clamp-2">
                            {item.title}
                          </h3>
                          <div className="inline-flex items-center gap-xs text-on-surface-muted">
                            <Calendar className="w-3.5 h-3.5 text-champagne-gold" strokeWidth={1.5} aria-hidden="true" />
                            <span className="font-label text-[12px] font-medium tabular-nums">
                              {new Date(item.created_at).toLocaleDateString('id-ID', {
                                day: '2-digit',
                                month: 'short',
                              })}
                            </span>
                          </div>
                        </div>
                      </Link>
                    );
                  })}
                </div>

                <Link
                  to="/publikasi"
                  className="w-full inline-flex items-center justify-center gap-xs rounded-full bg-surface-subtle border border-outline text-on-surface px-lg py-sm font-label text-[13px] font-medium hover:bg-primary-tint hover:text-primary hover:border-primary-border transition-colors duration-150"
                >
                  <span>Lihat Semua Berita</span>
                  <ArrowRight className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
                </Link>
              </section>
            </BentoReveal>

            {/* Sinema Pesantren Card */}
            <BentoReveal delay={120}>
              <section className="rounded-xl bg-surface border border-outline-subtle p-lg shadow-[0_12px_40px_-12px_rgba(29,29,31,0.06)] flex flex-col gap-md">
                <span className="font-label text-[13px] font-medium text-primary">Sinema Pesantren</span>

                <div className="relative rounded-md overflow-hidden bg-surface-subtle h-44">
                  {videoId ? (
                    <img
                      src={`https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`}
                      alt={video?.title || 'Sinema Pesantren'}
                      loading="lazy"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = `https://img.youtube.com/vi/${videoId}/mqdefault.jpg`;
                      }}
                      className="w-full h-full object-cover block"
                    />
                  ) : (
                    <img
                      src="/hero-panyeppen.jpg"
                      alt="Sinema Pesantren"
                      className="w-full h-full object-cover block"
                    />
                  )}
                  {videoUrl && (
                    <button
                      type="button"
                      onClick={() =>
                        setActiveVideoUrl(videoId ? `https://www.youtube.com/embed/${videoId}?autoplay=1` : videoUrl)
                      }
                      aria-label={`Putar video ${video?.title || 'Sinema Pesantren'}`}
                      className="absolute inset-0 m-auto w-12 h-12 rounded-full bg-surface/90 backdrop-blur-md border border-outline-subtle text-primary flex items-center justify-center shadow-[0_8px_24px_-4px_rgba(29,29,31,0.18)] hover:bg-surface transition-colors duration-150"
                    >
                      <Play className="w-5 h-5 ml-0.5" strokeWidth={1.5} aria-hidden="true" />
                    </button>
                  )}
                </div>

                <div className="flex flex-col gap-xs">
                  <h3 className="font-title text-[17px] leading-[24px] tracking-[-0.01em] font-semibold text-on-surface">
                    {video?.title || 'Dokumentasi Video Pesantren'}
                  </h3>
                  <p className="font-body text-[13px] leading-[19px] text-on-surface-muted text-pretty">
                    {video?.description || 'Cuplikan kegiatan dan kajian resmi PP. Miftahul Ulum Panyeppen.'}
                  </p>
                </div>
              </section>
            </BentoReveal>
          </aside>
        </div>
      </div>

      {/* Video Lightbox Modal */}
      {activeVideoUrl && (
        <div
          className="fixed inset-0 z-[100] bg-on-surface/75 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
          onClick={() => setActiveVideoUrl(null)}
        >
          <div
            className="relative w-full max-w-4xl aspect-video bg-black rounded-2xl overflow-hidden shadow-2xl border border-white/10"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActiveVideoUrl(null)}
              aria-label="Tutup video"
              className="absolute top-3 right-3 z-10 w-9 h-9 rounded-full bg-surface/90 text-on-surface flex items-center justify-center hover:bg-surface transition-colors"
            >
              <X className="w-4 h-4" strokeWidth={1.5} />
            </button>
            <iframe
              src={activeVideoUrl}
              title={video?.title || 'Sinema Pesantren'}
              allow="autoplay; encrypted-media; picture-in-picture"
              allowFullScreen
              className="w-full h-full border-0"
            />
          </div>
        </div>
      )}
    </div>
  );
}
