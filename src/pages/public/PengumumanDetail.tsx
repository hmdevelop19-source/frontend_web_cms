import { useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { AlertTriangle, ArrowLeft, Calendar, Clock, Megaphone } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import Breadcrumbs from '../../components/Breadcrumbs';
import api from '../../lib/api';
import SEO from '../../components/SEO';
import Skeleton from '../../components/ui/Skeleton';
import { BentoReveal } from '../../components/motion/ScrollEffects';
import { useSettingsStore } from '../../store/settingsStore';
import { formatHijriArabic, gregorianToHijri, type HijriCalendarApiResponse } from '../../lib/hijriCalendar';
import type { Announcement } from '../../types';

export default function AnnouncementDetail() {
  const { slug } = useParams();
  const { settings } = useSettingsStore();
  const siteName = settings?.site_name || 'PP. Miftahul Ulum Panyeppen';

  const { data: announcement, isLoading, error } = useQuery<Announcement>({
    queryKey: ['public-announcement', slug],
    queryFn: async () => {
      const response = await api.get(`/public/announcements/${slug}`);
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

  if (isLoading) {
    return (
      <div className="bg-surface-canvas min-h-screen py-2xl">
        <div className="max-w-[1200px] mx-auto px-md sm:px-xl grid grid-cols-1 lg:grid-cols-12 gap-xl">
          <div className="lg:col-span-8 space-y-lg">
            <Skeleton width="220px" height="18px" />
            <Skeleton height="42px" width="80%" />
            <Skeleton height="320px" className="rounded-xl" />
          </div>
          <div className="lg:col-span-4">
            <Skeleton height="240px" className="rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !announcement) {
    return (
      <div className="min-h-[65vh] bg-surface-canvas flex flex-col items-center justify-center text-center px-md py-3xl">
        <div className="w-14 h-14 rounded-full bg-primary-tint border border-primary-border flex items-center justify-center text-primary mb-md">
          <Megaphone className="w-6 h-6" strokeWidth={1.5} />
        </div>
        <h1 className="font-headline text-[28px] font-semibold text-on-surface mb-xs">
          Pengumuman Tidak Ditemukan
        </h1>
        <p className="font-body text-[15px] text-on-surface-muted max-w-md mb-lg">
          Informasi yang Anda cari mungkin telah kedaluwarsa atau dihapus.
        </p>
        <Link
          to="/pengumuman"
          className="rounded-full bg-primary text-on-primary px-xl py-2.5 font-label text-[14px] font-medium hover:bg-primary-hover transition-colors"
        >
          Lihat Semua Pengumuman
        </Link>
      </div>
    );
  }

  const releaseIso = announcement.created_at ? announcement.created_at.slice(0, 10) : '';
  const releaseHijri = releaseIso ? gregorianToHijri(releaseIso, hijriCalendarData?.taqwim) : null;

  const announcementSchema = {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    headline: announcement.title,
    description: announcement.meta_description || announcement.content?.replace(/<[^>]+>/g, '').slice(0, 160),
    datePublished: announcement.created_at,
    author: {
      '@type': 'Organization',
      name: siteName,
      url: window.location.origin,
    },
  };

  return (
    <div className="bg-surface-canvas min-h-screen pb-section">
      <SEO
        title={announcement.meta_title || announcement.title}
        description={
          announcement.meta_description ||
          announcement.content?.replace(/<[^>]+>/g, '').slice(0, 160) ||
          'Pengumuman resmi dari pesantren kami.'
        }
        type="article"
        structuredData={announcementSchema}
      />

      <div className="max-w-[1200px] w-full mx-auto px-md sm:px-xl py-xl sm:py-2xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-xl items-start">
          {/* Left Column (~66%) matching publikasi.html */}
          <article className="lg:col-span-8 flex flex-col gap-lg">
            <Breadcrumbs
              items={[{ label: 'Pengumuman', path: '/pengumuman' }, { label: announcement.title }]}
              className="!mb-0"
            />

            <div>
              <span
                role="status"
                className="inline-flex items-center gap-xs rounded-full bg-primary-tint border border-primary-border text-on-primary-tint px-md py-xs font-label text-[13px] font-medium"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-primary" aria-hidden="true" />
                <span>{announcement.priority === 'high' ? 'Pemberitahuan Penting' : 'Pengumuman Resmi'}</span>
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-md sm:gap-lg text-on-surface-muted">
              <div className="inline-flex items-center gap-xs">
                <Calendar className="w-4 h-4 text-champagne-gold" strokeWidth={1.5} />
                <span className="font-label text-[12px] font-medium tabular-nums">
                  {new Date(announcement.created_at).toLocaleDateString('id-ID', {
                    day: '2-digit',
                    month: 'long',
                    year: 'numeric',
                  })}
                </span>
                {releaseHijri && (
                  <span
                    dir="rtl"
                    lang="ar"
                    style={{ fontFamily: '"Noto Naskh Arabic", "Inter", sans-serif' }}
                    className="text-[12px] text-primary font-medium ml-1"
                  >
                    · {formatHijriArabic(releaseHijri)}
                  </span>
                )}
              </div>
              <div className="inline-flex items-center gap-xs">
                <Clock className="w-4 h-4" strokeWidth={1.5} />
                <span className="font-label text-[12px] font-medium">
                  {announcement.priority === 'high' ? 'Prioritas Tinggi' : 'Resmi & Berlaku'}
                </span>
              </div>
            </div>

            <h1 className="font-headline text-[28px] leading-[34px] md:text-[36px] md:leading-[42px] tracking-[-0.025em] font-semibold text-on-surface text-balance">
              {announcement.title}
            </h1>

            <BentoReveal>
              <div className="rounded-xl bg-surface border border-outline-subtle p-lg sm:p-xl shadow-[0_12px_40px_-12px_rgba(29,29,31,0.05)] flex flex-col gap-lg">
                <div className="prose prose-lg max-w-prose font-body text-[16px] sm:text-[18px] leading-[28px] text-on-surface">
                  {announcement.content ? (
                    <div dangerouslySetInnerHTML={{ __html: announcement.content }} />
                  ) : (
                    <p>Pemberitahuan resmi ini sedang dalam tahap diseminasi oleh sekretariat pesantren.</p>
                  )}
                </div>

                {announcement.priority === 'high' && (
                  <div className="rounded-xl bg-primary-tint/60 border border-primary-border p-md flex items-start gap-sm">
                    <AlertTriangle className="w-5 h-5 text-champagne-gold shrink-0 mt-0.5" strokeWidth={1.5} />
                    <p className="font-body text-[13px] leading-[20px] text-on-surface">
                      Perhatian: Pengumuman ini bersifat penting dan memerlukan tindak lanjut atau perhatian segera.
                    </p>
                  </div>
                )}
              </div>
            </BentoReveal>
          </article>

          {/* Right Column (~34%) */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 flex flex-col gap-xl">
            <BentoReveal delay={60}>
              <div className="rounded-xl bg-surface border border-outline-subtle p-lg shadow-[0_12px_40px_-12px_rgba(29,29,31,0.06)] flex flex-col gap-lg">
                <h2 className="font-headline text-[20px] leading-[28px] tracking-[-0.015em] font-semibold text-on-surface">
                  Informasi Edaran
                </h2>

                <div className="flex items-start gap-md">
                  <div className="w-10 h-10 rounded-full bg-primary-tint border border-primary-border flex items-center justify-center text-primary shrink-0">
                    <Calendar className="w-4 h-4" strokeWidth={1.5} />
                  </div>
                  <div>
                    <span className="font-label text-[12px] text-on-surface-muted block">Tanggal Rilis</span>
                    <span className="font-title text-[15px] font-semibold text-on-surface block tabular-nums">
                      {new Date(announcement.created_at).toLocaleDateString('id-ID', {
                        day: '2-digit',
                        month: 'long',
                        year: 'numeric',
                      })}
                    </span>
                    {releaseHijri && (
                      <span
                        dir="rtl"
                        lang="ar"
                        style={{ fontFamily: '"Noto Naskh Arabic", "Inter", sans-serif' }}
                        className="text-[13px] font-medium text-primary block mt-0.5"
                      >
                        {formatHijriArabic(releaseHijri)}
                      </span>
                    )}
                  </div>
                </div>

                <Link
                  to="/pengumuman"
                  className="w-full inline-flex items-center justify-center gap-xs rounded-full bg-surface-subtle border border-outline text-on-surface px-lg py-sm font-label text-[13px] font-medium hover:bg-primary-tint hover:text-primary hover:border-primary-border transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
                  <span>Lihat Semua Pengumuman</span>
                </Link>
              </div>
            </BentoReveal>
          </aside>
        </div>
      </div>
    </div>
  );
}
