import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, Calendar, Check, Clock, Play, Quote, Share2, User } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import Breadcrumbs from '../../components/Breadcrumbs';
import EditorialCover from '../../components/ui/EditorialCover';
import api from '../../lib/api';
import { getImageUrl } from '../../lib/utils';
import { BentoReveal } from '../../components/motion/ScrollEffects';
import type { HomeData, PaginatedResponse, Post } from '../../types';

const getYouTubeID = (url: string): string | null => {
  if (!url) return null;
  const regExp = /^.*(?:youtu\.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  return match && match[1].length === 11 ? match[1] : null;
};

export default function ArtikelDetail() {
  const { slug } = useParams();
  const [copied, setCopied] = useState(false);

  const { data: relatedPostsData } = useQuery<PaginatedResponse<Post>>({
    queryKey: ['artikel-related-posts'],
    queryFn: async () => {
      const response = await api.get('/public/posts', { params: { limit: 3 } });
      return response.data;
    },
  });

  const { data: homeData } = useQuery<HomeData>({
    queryKey: ['home-data-sidebar'],
    queryFn: async () => {
      const response = await api.get('/public/home');
      return response.data;
    },
  });

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  const relatedPosts = (relatedPostsData?.data || []).slice(0, 3);
  const video = homeData?.featured_video;
  const rawVideoUrl = video?.youtube_url || video?.video_url || '';
  const rawVideoId = getYouTubeID(rawVideoUrl);
  const videoId = rawVideoId && rawVideoId !== 'dQw4w9WgXcQ' ? rawVideoId : null;
  const videoUrl = rawVideoId === 'dQw4w9WgXcQ' ? '' : rawVideoUrl;

  const handleCopy = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-surface-canvas min-h-screen pb-section">
      <div className="max-w-[1200px] w-full mx-auto px-md sm:px-xl py-xl sm:py-2xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-xl items-start">
          {/* Left Column (~66%) matching publikasi.html */}
          <article className="lg:col-span-8 flex flex-col gap-lg">
            <Breadcrumbs
              items={[
                { label: 'Publikasi', path: '/publikasi' },
                { label: 'Pentingnya Menjaga Adab Sebelum Menuntut Ilmu' },
              ]}
              className="!mb-0"
            />

            <div>
              <span
                role="status"
                className="inline-flex items-center gap-xs rounded-full bg-primary-tint border border-primary-border text-on-primary-tint px-md py-xs font-label text-[13px] font-medium"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-primary" aria-hidden="true" />
                <span>Artikel &amp; Kajian</span>
              </span>
            </div>

            <BentoReveal>
              <div className="rounded-2xl overflow-hidden border border-outline-subtle shadow-[0_20px_50px_-15px_rgba(29,29,31,0.10)] bg-surface-subtle">
                <img
                  src="/hero-panyeppen.jpg"
                  alt="Pentingnya Menjaga Adab Sebelum Menuntut Ilmu"
                  className="w-full h-[240px] sm:h-[380px] object-cover block"
                />
              </div>
            </BentoReveal>

            <div className="flex flex-wrap items-center gap-md sm:gap-lg text-on-surface-muted pt-xs">
              <div className="inline-flex items-center gap-xs">
                <Calendar className="w-4 h-4 text-champagne-gold" strokeWidth={1.5} />
                <span className="font-label text-[12px] font-medium tabular-nums">30 April 2026</span>
              </div>
              <div className="inline-flex items-center gap-xs">
                <User className="w-4 h-4" strokeWidth={1.5} />
                <span className="font-label text-[12px] font-medium">Ust. Abdul Kholiq</span>
              </div>
              <div className="inline-flex items-center gap-xs">
                <Clock className="w-4 h-4" strokeWidth={1.5} />
                <span className="font-label text-[12px] font-medium tabular-nums">4 Menit Baca</span>
              </div>
            </div>

            <h1 className="font-headline text-[28px] leading-[34px] md:text-[36px] md:leading-[42px] tracking-[-0.025em] font-semibold text-on-surface text-balance">
              Pentingnya Menjaga Adab Sebelum Menuntut Ilmu
            </h1>

            <BentoReveal>
              <div className="rounded-xl bg-surface border border-outline-subtle p-lg sm:p-xl shadow-[0_12px_40px_-12px_rgba(29,29,31,0.05)] flex flex-col gap-xl">
                <blockquote className="rounded-xl bg-primary-tint/50 border border-primary-border p-lg flex gap-md items-start">
                  <Quote className="w-5 h-5 text-champagne-gold shrink-0 mt-1" strokeWidth={1.5} />
                  <p className="font-title text-[16px] sm:text-[18px] leading-[27px] font-semibold text-on-surface">
                    “Barangsiapa mempelajari ilmu tanpa memulainya dengan mempelajari adab, maka ia telah mengundang
                    kebinasaan untuk dirinya sendiri.”
                  </p>
                </blockquote>

                <div className="flex flex-col gap-lg max-w-prose font-body text-[16px] sm:text-[18px] leading-[28px] text-on-surface">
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
                  <h2 className="font-headline text-[22px] font-semibold text-on-surface">
                    Adab Adalah Ruh Pembelajaran
                  </h2>
                  <p>
                    Menghargai guru tidak sebatas mengangguk saat bertemu, tetapi menyangkut kerendahan hati saat
                    dikoreksi dan kesabaran dalam menempuh proses belajar yang istiqamah.
                  </p>
                </div>

                {/* Share Footer matching publikasi.html */}
                <div className="pt-lg border-t border-outline-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-md">
                  <div className="flex items-center gap-md">
                    <div className="w-10 h-10 rounded-full bg-primary-tint border border-primary-border flex items-center justify-center text-primary shrink-0">
                      <Share2 className="w-4 h-4" strokeWidth={1.5} />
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
                    onClick={handleCopy}
                    className="inline-flex items-center justify-center gap-xs rounded-full bg-surface-subtle border border-outline text-on-surface px-lg py-sm font-label text-[13px] font-medium hover:bg-primary-tint hover:text-primary hover:border-primary-border transition-colors duration-150 shrink-0"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-primary" strokeWidth={1.75} /> : null}
                    <span>{copied ? 'Tautan Disalin' : 'Salin Tautan'}</span>
                  </button>
                </div>
              </div>
            </BentoReveal>
          </article>

          {/* Right Column (~34%) matching publikasi.html */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 flex flex-col gap-xl">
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
                          <h3 className="font-label text-[13px] leading-[18px] font-medium text-on-surface group-hover:text-primary transition-colors line-clamp-2">
                            {item.title}
                          </h3>
                          <div className="inline-flex items-center gap-xs text-on-surface-muted">
                            <Calendar className="w-3.5 h-3.5 text-champagne-gold" strokeWidth={1.5} />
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
                  <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
                </Link>
              </section>
            </BentoReveal>

            <BentoReveal delay={120}>
              <section className="rounded-xl bg-surface border border-outline-subtle p-lg shadow-[0_12px_40px_-12px_rgba(29,29,31,0.06)] flex flex-col gap-md">
                <span className="font-label text-[13px] font-medium text-primary">Sinema Pesantren</span>
                <div className="relative rounded-md overflow-hidden bg-surface-subtle h-44">
                  <img
                    src={
                      videoId
                        ? `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`
                        : '/hero-panyeppen.jpg'
                    }
                    alt={video?.title || 'Sinema Pesantren'}
                    className="w-full h-full object-cover block"
                  />
                  {videoUrl && (
                    <a
                      href={videoUrl}
                      target="_blank"
                      rel="noreferrer"
                      aria-label="Putar video"
                      className="absolute inset-0 m-auto w-12 h-12 rounded-full bg-surface/90 backdrop-blur-md border border-outline-subtle text-primary flex items-center justify-center shadow-[0_8px_24px_-4px_rgba(29,29,31,0.18)] hover:bg-surface transition-colors"
                    >
                      <Play className="w-5 h-5 ml-0.5" strokeWidth={1.5} />
                    </a>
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
    </div>
  );
}
