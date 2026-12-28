import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Calendar, Check, Clock, Quote, Share2, User, X } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import api from '../../lib/api';
import { getImageUrl } from '../../lib/utils';
import EditorialPageHeader from '../../components/ui/EditorialPageHeader';
import ArticleSidebar from '../../components/ui/ArticleSidebar';
import { BentoReveal } from '../../components/motion/ScrollEffects';
import type { Post } from '../../types';

export default function ArtikelDetail() {
  const { slug } = useParams();
  const [copied, setCopied] = useState(false);
  const [activeVideoUrl, setActiveVideoUrl] = useState<string | null>(null);

  const { data: post } = useQuery<Post | null>({
    queryKey: ['public-post', slug],
    queryFn: async () => {
      if (!slug) return null;
      const response = await api.get(`/public/posts/${slug}`).catch(() => ({ data: null }));
      return response.data;
    },
  });

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  const handleCopy = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const title = post?.title || 'Pentingnya Menjaga Adab Sebelum Menuntut Ilmu';
  const authorName = post?.user?.name || 'Ust. Abdul Kholiq';
  const categoryLabel = post?.category?.name || 'Artikel & Kajian';
  const coverImage = post?.cover_image_obj
    ? getImageUrl(post.cover_image_obj.file_path)
    : post?.cover_image
    ? getImageUrl(post.cover_image)
    : '/hero-panyeppen.jpg';
  const dateLabel = post
    ? new Date(post.published_at || post.created_at).toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      })
    : '30 April 2026';

  return (
    <div className="bg-surface min-h-screen pb-section">
      <EditorialPageHeader
        eyebrow={categoryLabel}
        title={title}
        breadcrumbs={[{ label: 'Publikasi', path: '/publikasi' }, { label: title }]}
      >
        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[13px] font-medium text-white/85">
          <span className="inline-flex items-center gap-1.5">
            <User className="w-3.5 h-3.5 text-champagne-gold" strokeWidth={1.75} aria-hidden="true" />
            <span>{authorName}</span>
          </span>
          <span className="text-white/35">/</span>
          <span className="inline-flex items-center gap-1.5 text-champagne-gold font-semibold tabular-nums">
            <Calendar className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
            <span>{dateLabel}</span>
          </span>
          <span className="text-white/35">·</span>
          <span className="inline-flex items-center gap-1.5 tabular-nums text-white/80">
            <Clock className="w-3.5 h-3.5 text-champagne-gold" strokeWidth={1.75} aria-hidden="true" />
            <span>4 Menit Baca</span>
          </span>
        </div>
      </EditorialPageHeader>

      <div className="max-w-[1260px] w-full mx-auto px-md sm:px-xl pt-xl sm:pt-2xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-xl items-start">
          {/* Left Column (8 cols) */}
          <article className="lg:col-span-8 flex flex-col gap-xl">
            <BentoReveal>
              <div className="rounded-[24px] sm:rounded-[28px] overflow-hidden border border-[#0B4F3C]/12 bg-surface-subtle">
                <img
                  src={coverImage}
                  alt={title}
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
              {post?.content ? (
                <div className="prose prose-lg max-w-none text-on-surface font-body text-[16px] sm:text-[17px] leading-[1.8]">
                  <div dangerouslySetInnerHTML={{ __html: post.content }} className="rich-text-content" />
                </div>
              ) : (
                <div className="flex flex-col gap-lg font-body text-[16px] sm:text-[17px] leading-[1.8] text-on-surface">
                  <blockquote className="rounded-2xl bg-surface-tinted border border-[#0B4F3C]/15 p-lg flex gap-md items-start">
                    <Quote className="w-5 h-5 text-champagne-gold shrink-0 mt-1" strokeWidth={1.75} />
                    <p className="font-display text-[17px] leading-[27px] font-bold text-primary">
                      “Barangsiapa mempelajari ilmu tanpa memulainya dengan mempelajari adab, maka ia telah mengundang
                      kebinasaan untuk dirinya sendiri.”
                    </p>
                  </blockquote>
                  <p>
                    Dalam tradisi keilmuan Islam, posisi adab menempati urutan paling krusial sebelum masuk kepada
                    substansi ilmu itu sendiri. Para salafus shalih menghabiskan puluhan tahun khusus sekadar untuk
                    mengasah adab mereka kepada para guru, kitab, dan majelis ilmu.
                  </p>
                  <p>
                    Kehadiran teknologi dan arus informasi bebas di abad modern ini mempermudah akses membaca ribuan
                    literatur keislaman, namun pada saat yang sama menuntut kehati-hatian agar rasa hormat (ta’dhim)
                    terhadap sumber ilmu tetap terjaga.
                  </p>
                  <h2 className="font-display text-[22px] font-extrabold text-primary">
                    Adab Adalah Ruh Pembelajaran
                  </h2>
                  <p>
                    Menghargai guru tidak sebatas mengangguk saat bertemu, tetapi menyangkut kerendahan hati saat
                    dikoreksi dan kesabaran dalam menempuh proses belajar yang istiqamah.
                  </p>
                </div>
              )}
            </BentoReveal>

            <div className="pt-lg border-t border-outline-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-md">
              <div className="flex items-center gap-md">
                <div className="w-10 h-10 rounded-full bg-primary-tint border border-primary-border flex items-center justify-center text-primary shrink-0">
                  <Share2 className="w-4 h-4" strokeWidth={1.75} />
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
                onClick={handleCopy}
                className="btn-thursina inline-flex items-center justify-center gap-2 rounded-xl bg-champagne-gold text-[#073A2C] px-6 py-2.5 font-display text-[13px] font-bold shrink-0"
              >
                {copied && <Check className="w-4 h-4" strokeWidth={2} />}
                <span>{copied ? 'Tautan Disalin' : 'Salin Tautan'}</span>
              </button>
            </div>
          </article>

          {/* Right Sidebar (4 cols) */}
          <ArticleSidebar currentPostId={post?.id} onPlayVideo={(embedUrl) => setActiveVideoUrl(embedUrl)} />
        </div>
      </div>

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
