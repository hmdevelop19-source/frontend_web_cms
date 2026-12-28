import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Calendar, Check, Clock, Share2, User, X } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import api from '../../lib/api';
import { getImageUrl } from '../../lib/utils';
import SEO from '../../components/SEO';
import Skeleton from '../../components/ui/Skeleton';
import EditorialPageHeader from '../../components/ui/EditorialPageHeader';
import ArticleSidebar from '../../components/ui/ArticleSidebar';
import { BentoReveal } from '../../components/motion/ScrollEffects';
import { formatHijriArabic, gregorianToHijri, type HijriCalendarApiResponse } from '../../lib/hijriCalendar';
import type { Post } from '../../types';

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

  if (isError) {
    return (
      <div className="bg-surface min-h-screen pb-section">
        <div className="h-24 bg-[#0B4F3C] w-full" aria-hidden="true" />
        <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-md py-3xl">
          <h1 className="font-display text-[28px] font-bold text-primary mb-xs">Gagal Menghubungkan</h1>
          <p className="font-body text-[15px] text-on-surface-muted max-w-md mb-lg">
            Maaf, kami tidak dapat memuat konten berita saat ini.
          </p>
          <div className="flex flex-wrap justify-center gap-sm">
            <button
              type="button"
              onClick={() => refetch()}
              className="rounded-xl bg-primary text-white px-xl py-2.5 font-display text-[14px] font-bold hover:bg-primary-hover transition-colors"
            >
              Muat Ulang
            </button>
            <Link
              to="/publikasi"
              className="rounded-xl bg-surface border border-outline text-on-surface px-xl py-2.5 font-display text-[14px] font-semibold hover:bg-surface-subtle transition-colors"
            >
              Publikasi
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (isPostLoading) {
    return (
      <div className="bg-surface min-h-screen pb-section">
        <div className="px-3 sm:px-6 pt-3 sm:pt-5">
          <div className="rounded-[24px] sm:rounded-[34px] h-64 bg-[#0B4F3C] animate-pulse" />
        </div>
        <div className="max-w-[1260px] mx-auto px-md sm:px-xl py-2xl grid grid-cols-1 lg:grid-cols-12 gap-xl">
          <div className="lg:col-span-8 flex flex-col gap-lg">
            <Skeleton height="380px" className="rounded-[24px]" />
            <Skeleton height="260px" className="rounded-2xl" />
          </div>
          <div className="lg:col-span-4 flex flex-col gap-lg">
            <Skeleton height="220px" className="rounded-[24px]" />
            <Skeleton height="280px" className="rounded-[24px]" />
          </div>
        </div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="bg-surface min-h-screen pb-section">
        <div className="h-24 bg-[#0B4F3C] w-full" aria-hidden="true" />
        <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-md py-3xl">
          <h1 className="font-display text-[28px] font-bold text-primary mb-xs">Berita Tidak Ditemukan</h1>
          <p className="font-body text-[15px] text-on-surface-muted mb-lg">
            Artikel yang Anda cari mungkin sudah dipindahkan atau dihapus.
          </p>
          <Link
            to="/publikasi"
            className="rounded-xl bg-primary text-white px-xl py-2.5 font-display text-[14px] font-bold hover:bg-primary-hover transition-colors"
          >
            Kembali ke Publikasi
          </Link>
        </div>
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
  const formattedDate = new Date(post.published_at || post.created_at).toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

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

  return (
    <div className="bg-surface min-h-screen pb-section">
      <SEO
        title={post.meta_title || post.title}
        description={post.meta_description || post.excerpt || post.content?.replace(/<[^>]+>/g, '').slice(0, 160)}
        image={finalCoverImage || undefined}
        type="article"
        structuredData={articleSchema}
      />

      {/* Inset Emerald Header matching Thursina Article Banner */}
      <EditorialPageHeader
        eyebrow={post.category?.name || 'News Pesantren'}
        title={post.title}
        breadcrumbs={[{ label: 'Publikasi', path: '/publikasi' }, { label: post.title }]}
      >
        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[13px] font-medium text-white/85">
          <span className="inline-flex items-center gap-1.5">
            <User className="w-3.5 h-3.5 text-champagne-gold" strokeWidth={1.75} aria-hidden="true" />
            <span>{post.user?.name || 'Redaksi Pesantren'}</span>
          </span>
          <span className="text-white/35">/</span>
          <span className="inline-flex items-center gap-1.5 text-champagne-gold font-semibold tabular-nums">
            <Calendar className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
            <span>{formattedDate}</span>
          </span>
          {postHijri && (
            <>
              <span className="text-white/35">·</span>
              <span
                dir="rtl"
                lang="ar"
                style={{ fontFamily: '"Noto Naskh Arabic", "Inter", sans-serif' }}
                className="text-[13px] text-white/90"
              >
                {formatHijriArabic(postHijri)}
              </span>
            </>
          )}
          <span className="text-white/35">·</span>
          <span className="inline-flex items-center gap-1.5 tabular-nums text-white/80">
            <Clock className="w-3.5 h-3.5 text-champagne-gold" strokeWidth={1.75} aria-hidden="true" />
            <span>{readMinutes} Menit Baca</span>
          </span>
        </div>
      </EditorialPageHeader>

      {/* Main 2-Column Content (Left: Feature Image + Open Prose | Right: 4 Thursina-Style Cards) */}
      <div className="max-w-[1260px] w-full mx-auto px-md sm:px-xl pt-xl sm:pt-2xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-xl items-start">
          {/* Left Column (8 cols) */}
          <article className="lg:col-span-8 flex flex-col gap-xl">
            <BentoReveal>
              <div className="rounded-[24px] sm:rounded-[28px] overflow-hidden border border-[#0B4F3C]/12 bg-surface-subtle">
                <img
                  src={finalCoverImage || '/hero-panyeppen.jpg'}
                  alt={post.title}
                  onError={(e) => {
                    const img = e.currentTarget;
                    if (!img.src.endsWith('/hero-panyeppen.jpg')) {
                      img.src = '/hero-panyeppen.jpg';
                    }
                  }}
                  className="w-full h-[250px] sm:h-[420px] object-cover block"
                />
              </div>
            </BentoReveal>

            <BentoReveal delay={40}>
              <div className="prose prose-lg max-w-none text-on-surface font-body text-[16px] sm:text-[17px] leading-[1.8]">
                <div dangerouslySetInnerHTML={{ __html: post.content }} className="rich-text-content" />
              </div>
            </BentoReveal>

            {/* Share Bar */}
            <div className="pt-lg border-t border-outline-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-md">
              <div className="flex items-center gap-md">
                <div className="w-10 h-10 rounded-full bg-primary-tint border border-primary-border flex items-center justify-center text-primary shrink-0">
                  <Share2 className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                </div>
                <div className="flex flex-col">
                  <span className="font-display text-[16px] font-bold text-primary">Bagikan Artikel</span>
                  <span className="font-body text-[13px] text-on-surface-muted">
                    Sebarkan informasi ini kepada wali santri &amp; alumni
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCopyLink}
                className="btn-thursina inline-flex items-center justify-center gap-2 rounded-xl bg-champagne-gold text-[#073A2C] px-6 py-2.5 font-display text-[13px] font-bold shrink-0"
              >
                {copied && <Check className="w-4 h-4" strokeWidth={2} />}
                <span>{copied ? 'Tautan Disalin' : 'Salin Tautan'}</span>
              </button>
            </div>
          </article>

          {/* Right Sidebar (4 cols) */}
          <ArticleSidebar currentPostId={post.id} onPlayVideo={(embedUrl) => setActiveVideoUrl(embedUrl)} />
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
            {/\.(mp4|webm|ogg)(\?|$)/i.test(activeVideoUrl) ? (
              <video src={activeVideoUrl} controls autoPlay playsInline className="w-full h-full object-contain" />
            ) : (
              <iframe
                src={activeVideoUrl}
                title="Sinema Pesantren"
                allow="autoplay; encrypted-media; picture-in-picture"
                allowFullScreen
                className="w-full h-full border-0"
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
