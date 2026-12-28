import { useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Calendar, Clock, MapPin } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import Breadcrumbs from '../../components/Breadcrumbs';
import api from '../../lib/api';
import SEO from '../../components/SEO';
import Skeleton from '../../components/ui/Skeleton';
import { BentoReveal } from '../../components/motion/ScrollEffects';
import { useSettingsStore } from '../../store/settingsStore';
import { formatHijriArabic, gregorianToHijri, type HijriCalendarApiResponse } from '../../lib/hijriCalendar';
import type { Agenda } from '../../types';

export default function AgendasDetail() {
  const { slug } = useParams();
  const { settings } = useSettingsStore();
  const siteName = settings?.site_name || 'PP. Miftahul Ulum Panyeppen';

  const { data: agenda, isLoading, error } = useQuery<Agenda>({
    queryKey: ['public-agenda', slug],
    queryFn: async () => {
      const response = await api.get(`/public/agendas/${slug}`);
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
            <Skeleton height="280px" className="rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !agenda) {
    return (
      <div className="min-h-[65vh] bg-surface-canvas flex flex-col items-center justify-center text-center px-md py-3xl">
        <div className="w-14 h-14 rounded-full bg-primary-tint border border-primary-border flex items-center justify-center text-primary mb-md">
          <Calendar className="w-6 h-6" strokeWidth={1.5} />
        </div>
        <h1 className="font-headline text-[28px] font-semibold text-on-surface mb-xs">Agenda Tidak Ditemukan</h1>
        <p className="font-body text-[15px] text-on-surface-muted max-w-md mb-lg">
          Informasi kegiatan yang Anda cari mungkin telah selesai atau dihapus.
        </p>
        <Link
          to="/agenda"
          className="rounded-full bg-primary text-on-primary px-xl py-2.5 font-label text-[14px] font-medium hover:bg-primary-hover transition-colors"
        >
          Kembali ke Semua Agenda
        </Link>
      </div>
    );
  }

  const eventIso = agenda.event_date ? agenda.event_date.slice(0, 10) : '';
  const eventHijri = eventIso ? gregorianToHijri(eventIso, hijriCalendarData?.taqwim) : null;

  const eventSchema = {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: agenda.title,
    description: agenda.meta_description || agenda.content?.replace(/<[^>]+>/g, '').slice(0, 160),
    startDate: agenda.event_date,
    location: {
      '@type': 'Place',
      name: agenda.location || 'PP. Miftahul Ulum Panyeppen',
      address: {
        '@type': 'PostalAddress',
        streetAddress: settings?.site_address || 'Jl. Raya Palengaan KM. 11',
        addressLocality: 'Pamekasan',
      },
    },
    organizer: {
      '@type': 'Organization',
      name: siteName,
      url: window.location.origin,
    },
  };

  return (
    <div className="bg-surface-canvas min-h-screen pb-section">
      <SEO
        title={agenda.meta_title || agenda.title}
        description={
          agenda.meta_description ||
          agenda.content?.replace(/<[^>]+>/g, '').slice(0, 160) ||
          `Kegiatan pesantren di ${agenda.location || 'Panyeppen'}.`
        }
        type="article"
        structuredData={eventSchema}
      />

      <div className="max-w-[1200px] w-full mx-auto px-md sm:px-xl py-xl sm:py-2xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-xl items-start">
          {/* Left Column (~66%) matching publikasi.html */}
          <article className="lg:col-span-8 flex flex-col gap-lg">
            <Breadcrumbs items={[{ label: 'Agenda', path: '/agenda' }, { label: agenda.title }]} className="!mb-0" />

            <div>
              <span
                role="status"
                className="inline-flex items-center gap-xs rounded-full bg-primary-tint border border-primary-border text-on-primary-tint px-md py-xs font-label text-[13px] font-medium"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-primary" aria-hidden="true" />
                <span>Kegiatan Terjadwal</span>
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-md sm:gap-lg text-on-surface-muted">
              <div className="inline-flex items-center gap-xs">
                <Calendar className="w-4 h-4 text-champagne-gold" strokeWidth={1.5} />
                <span className="font-label text-[12px] font-medium tabular-nums">
                  {new Date(agenda.event_date).toLocaleDateString('id-ID', {
                    weekday: 'long',
                    day: '2-digit',
                    month: 'long',
                    year: 'numeric',
                  })}
                </span>
                {eventHijri && (
                  <span
                    dir="rtl"
                    lang="ar"
                    style={{ fontFamily: '"Noto Naskh Arabic", "Inter", sans-serif' }}
                    className="text-[12px] text-primary font-medium ml-1"
                  >
                    · {formatHijriArabic(eventHijri)}
                  </span>
                )}
              </div>
              <div className="inline-flex items-center gap-xs">
                <MapPin className="w-4 h-4" strokeWidth={1.5} />
                <span className="font-label text-[12px] font-medium">{agenda.location || 'Komplek Pesantren'}</span>
              </div>
            </div>

            <h1 className="font-headline text-[28px] leading-[34px] md:text-[36px] md:leading-[42px] tracking-[-0.025em] font-semibold text-on-surface text-balance">
              {agenda.title}
            </h1>

            <BentoReveal>
              <div className="rounded-xl bg-surface border border-outline-subtle p-lg sm:p-xl shadow-[0_12px_40px_-12px_rgba(29,29,31,0.05)] flex flex-col gap-lg">
                <div className="prose prose-lg max-w-prose font-body text-[16px] sm:text-[18px] leading-[28px] text-on-surface">
                  {agenda.content ? (
                    <div dangerouslySetInnerHTML={{ __html: agenda.content }} />
                  ) : (
                    <p>Rincian kegiatan sedang dalam tahap finalisasi oleh panitia pesantren.</p>
                  )}
                </div>

                <div className="rounded-xl bg-surface-subtle border border-outline-subtle p-md">
                  <p className="font-body text-[13px] leading-[20px] text-on-surface-muted">
                    Catatan: Jadwal kegiatan dapat berubah sewaktu-waktu menyesuaikan ketetapan panitia atau kondisi
                    lapangan.
                  </p>
                </div>
              </div>
            </BentoReveal>
          </article>

          {/* Right Column (~34%) */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 flex flex-col gap-xl">
            <BentoReveal delay={60}>
              <div className="rounded-xl bg-surface border border-outline-subtle p-lg shadow-[0_12px_40px_-12px_rgba(29,29,31,0.06)] flex flex-col gap-lg">
                <h2 className="font-headline text-[20px] leading-[28px] tracking-[-0.015em] font-semibold text-on-surface">
                  Detail Pelaksanaan
                </h2>

                <div className="flex items-start gap-md">
                  <div className="w-10 h-10 rounded-full bg-primary-tint border border-primary-border flex items-center justify-center text-primary shrink-0">
                    <Calendar className="w-4 h-4" strokeWidth={1.5} />
                  </div>
                  <div>
                    <span className="font-label text-[12px] text-on-surface-muted block">Waktu Kegiatan</span>
                    <span className="font-title text-[15px] font-semibold text-on-surface block tabular-nums">
                      {new Date(agenda.event_date).toLocaleDateString('id-ID', {
                        weekday: 'long',
                        day: '2-digit',
                        month: 'long',
                        year: 'numeric',
                      })}
                    </span>
                    {eventHijri && (
                      <span
                        dir="rtl"
                        lang="ar"
                        style={{ fontFamily: '"Noto Naskh Arabic", "Inter", sans-serif' }}
                        className="text-[13px] font-medium text-primary block mt-0.5"
                      >
                        {formatHijriArabic(eventHijri)}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-start gap-md">
                  <div className="w-10 h-10 rounded-full bg-primary-tint border border-primary-border flex items-center justify-center text-primary shrink-0">
                    <MapPin className="w-4 h-4" strokeWidth={1.5} />
                  </div>
                  <div>
                    <span className="font-label text-[12px] text-on-surface-muted block">Lokasi Acara</span>
                    <span className="font-title text-[15px] font-semibold text-on-surface block">
                      {agenda.location || 'Komplek Pesantren'}
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-md">
                  <div className="w-10 h-10 rounded-full bg-surface-subtle border border-outline-subtle flex items-center justify-center text-on-surface-muted shrink-0">
                    <Clock className="w-4 h-4" strokeWidth={1.5} />
                  </div>
                  <div>
                    <span className="font-label text-[12px] text-on-surface-muted block">Jam Pelaksanaan</span>
                    <span className="font-title text-[15px] font-semibold text-on-surface block tabular-nums">
                      08:00 WIB – Selesai
                    </span>
                  </div>
                </div>

                <Link
                  to="/agenda"
                  className="w-full inline-flex items-center justify-center gap-xs rounded-full bg-surface-subtle border border-outline text-on-surface px-lg py-sm font-label text-[13px] font-medium hover:bg-primary-tint hover:text-primary hover:border-primary-border transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
                  <span>Lihat Semua Agenda</span>
                </Link>
              </div>
            </BentoReveal>
          </aside>
        </div>
      </div>
    </div>
  );
}
