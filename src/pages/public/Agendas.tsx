import { useEffect, useMemo, useState } from 'react';
import { Calendar, ChevronRight, Clock, MapPin, Pin, Search, X } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import api from '../../lib/api';
import EditorialPageHeader from '../../components/ui/EditorialPageHeader';
import EditorialPagination from '../../components/ui/EditorialPagination';
import DualAgendaCalendar from '../../components/ui/DualAgendaCalendar';
import Skeleton from '../../components/ui/Skeleton';
import { BentoReveal, BentoSpotlightCard } from '../../components/motion/ScrollEffects';
import {
  formatGregorianFullID,
  formatHijriArabic,
  GREGORIAN_MONTH_NAMES_ID,
  gregorianToHijri,
  parseIsoDate,
  type HijriCalendarApiResponse,
} from '../../lib/hijriCalendar';
import type { Agenda, PaginatedResponse } from '../../types';

function extractAgendaIso(eventDate?: string): string {
  if (!eventDate) return '';
  const match = eventDate.match(/^(\d{4}-\d{2}-\d{2})/);
  return match ? match[1] : '';
}

export default function Agendas() {
  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [triggerSearch, setTriggerSearch] = useState('');
  const [selectedDateFilterIso, setSelectedDateFilterIso] = useState<string | null>(null);

  const { data, isLoading } = useQuery<PaginatedResponse<Agenda>>({
    queryKey: ['public-agendas', page, triggerSearch],
    queryFn: async () => {
      const response = await api.get('/public/agendas', {
        params: {
          page,
          search: triggerSearch,
        },
      });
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

  const agendas = useMemo(() => data?.data || [], [data?.data]);
  const pagination = {
    current_page: data?.meta?.current_page ?? data?.current_page ?? 1,
    last_page: data?.meta?.last_page ?? data?.last_page ?? 1,
    total: data?.meta?.total ?? data?.total ?? agendas.length,
  };

  const visibleAgendas = useMemo(() => {
    if (!selectedDateFilterIso) return agendas;
    return agendas.filter((item) => extractAgendaIso(item.event_date) === selectedDateFilterIso);
  }, [agendas, selectedDateFilterIso]);

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = 'Kalender Agenda — PP. Miftahul Ulum Panyeppen';
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setTriggerSearch(searchTerm);
    setSelectedDateFilterIso(null);
    setPage(1);
  };

  return (
    <div className="bg-surface-canvas min-h-screen pb-section">
      <EditorialPageHeader
        eyebrow="Jadwal Kegiatan Santri"
        title="Kalender Agenda"
        subtitle="Rangkaian kegiatan akademik, kajian kitab, dan acara resmi di lingkungan PP. Miftahul Ulum Panyeppen."
        breadcrumbs={[{ label: 'Kalender Agenda' }]}
      >
        <form
          onSubmit={handleSearch}
          className="mt-sm bg-surface p-1.5 rounded-full border border-outline-subtle shadow-[0_12px_36px_-12px_rgba(29,29,31,0.08)] flex items-center gap-xs max-w-xl mx-auto"
        >
          <div className="flex-1 relative flex items-center">
            <Search className="w-4 h-4 text-on-surface-muted absolute left-4" strokeWidth={1.5} />
            <input
              type="text"
              placeholder="Cari kegiatan..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-transparent pl-11 pr-3 py-2.5 border-none focus:ring-0 focus:outline-none text-[14px] text-on-surface placeholder:text-on-surface-muted/70"
            />
          </div>
          <button
            type="submit"
            className="rounded-full bg-primary text-on-primary px-lg py-2.5 font-label text-[13px] font-medium hover:bg-primary-hover transition-colors shrink-0 active:scale-95"
          >
            Cari
          </button>
        </form>
      </EditorialPageHeader>

      <section className="max-w-[1200px] mx-auto px-md sm:px-xl pt-2xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-xl items-start">
          {/* Interactive Masehi / Hijriah Calendar with Activity Pins right below Search */}
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <DualAgendaCalendar
              agendas={agendas}
              hijriCalendarData={hijriCalendarData}
              activeFilterIso={selectedDateFilterIso}
              onSelectFilterIso={setSelectedDateFilterIso}
              showPinnedQuickLinks
            />
          </div>

          {/* Right Column: Filtered / Full Agenda List */}
          <div className="lg:col-span-7 flex flex-col">
            <div className="flex flex-wrap items-center justify-between gap-sm mb-lg">
              <span className="font-label text-[13px] font-medium text-on-surface-muted tabular-nums">
                {selectedDateFilterIso
                  ? `${visibleAgendas.length} Kegiatan pada ${formatGregorianFullID(selectedDateFilterIso)}`
                  : `${pagination.total} Kegiatan Ditemukan`}
              </span>

              {selectedDateFilterIso && (
                <button
                  type="button"
                  onClick={() => setSelectedDateFilterIso(null)}
                  className="inline-flex items-center gap-xs rounded-full bg-primary-tint border border-primary-border text-primary px-md py-1 font-label text-[12px] font-medium hover:bg-primary hover:text-on-primary transition-colors"
                >
                  <span>Tampilkan Semua</span>
                  <X className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
                </button>
              )}
            </div>

            {isLoading ? (
              <div className="space-y-md">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} height="130px" className="rounded-xl" />
                ))}
              </div>
            ) : visibleAgendas.length > 0 ? (
              <>
                <div className="space-y-md">
                  {visibleAgendas.map((item, idx) => {
                    const eventIso = extractAgendaIso(item.event_date);
                    const parsedGreg = eventIso ? parseIsoDate(eventIso) : null;
                    const eventHijri = eventIso ? gregorianToHijri(eventIso, hijriCalendarData?.taqwim) : null;

                    return (
                      <BentoReveal key={item.id} delay={idx * 60}>
                        <BentoSpotlightCard className="rounded-xl bg-surface border border-outline-subtle shadow-[0_12px_40px_-12px_rgba(29,29,31,0.05)] overflow-hidden">
                          <Link
                            to={`/agenda/${item.slug}`}
                            className="group p-lg flex flex-col sm:flex-row sm:items-center gap-md sm:gap-xl hover:bg-surface-subtle/40 transition-colors"
                          >
                            {/* Date Block */}
                            <div className="flex sm:flex-col items-baseline sm:items-center justify-start sm:justify-center gap-sm sm:gap-0 sm:w-24 shrink-0 sm:border-r border-outline-subtle sm:pr-lg tabular-nums">
                              <span className="font-label text-[12px] font-medium text-primary inline-flex items-center gap-1">
                                <Pin
                                  className="w-3 h-3 text-champagne-gold rotate-45 fill-current"
                                  strokeWidth={1.75}
                                  aria-hidden="true"
                                />
                                {parsedGreg ? GREGORIAN_MONTH_NAMES_ID[parsedGreg.month0].slice(0, 3) : ''}
                              </span>
                              <span className="font-stat text-[28px] sm:text-[36px] leading-none font-semibold text-on-surface">
                                {parsedGreg ? String(parsedGreg.day).padStart(2, '0') : '--'}
                              </span>
                              <span className="font-label text-[12px] text-on-surface-muted">
                                {parsedGreg ? parsedGreg.year : ''}
                              </span>
                            </div>

                            {/* Content Block */}
                            <div className="flex-1 min-w-0 flex flex-col gap-xs">
                              <div className="flex flex-wrap items-center gap-sm">
                                <span className="inline-flex items-center gap-1 rounded-full bg-surface-subtle text-on-surface-muted px-sm py-0.5 font-label text-[12px] font-medium">
                                  <Clock className="w-3 h-3 text-champagne-gold" strokeWidth={1.5} />
                                  {new Date(item.event_date).toLocaleDateString('id-ID', { weekday: 'long' })}
                                </span>
                                <span className="inline-flex items-center gap-1 rounded-full bg-primary-tint border border-primary-border text-primary px-sm py-0.5 font-label text-[12px] font-medium">
                                  <MapPin className="w-3 h-3" strokeWidth={1.5} />
                                  {item.location || 'Komplek Pesantren'}
                                </span>
                                {eventHijri && (
                                  <span
                                    dir="rtl"
                                    lang="ar"
                                    style={{ fontFamily: '"Noto Naskh Arabic", "Inter", sans-serif' }}
                                    className="text-[12px] font-medium text-on-surface-muted"
                                  >
                                    {formatHijriArabic(eventHijri)}
                                  </span>
                                )}
                              </div>

                              <h2 className="font-title text-[17px] sm:text-[18px] leading-[24px] tracking-[-0.01em] font-semibold text-on-surface group-hover:text-primary transition-colors">
                                {item.title}
                              </h2>

                              <p className="font-body text-[13px] leading-[19px] text-on-surface-muted line-clamp-2">
                                {item.content
                                  ? item.content.replace(/<[^>]*>?/gm, '').slice(0, 150)
                                  : 'Klik untuk melihat detail jadwal dan lokasi kegiatan.'}
                              </p>
                            </div>

                            <ChevronRight
                              className="hidden sm:block w-4 h-4 text-on-surface-muted group-hover:text-primary group-hover:translate-x-0.5 shrink-0 transition-all"
                              strokeWidth={1.5}
                            />
                          </Link>
                        </BentoSpotlightCard>
                      </BentoReveal>
                    );
                  })}
                </div>

                {!selectedDateFilterIso && (
                  <EditorialPagination
                    currentPage={pagination.current_page}
                    lastPage={pagination.last_page}
                    onPageChange={setPage}
                  />
                )}
              </>
            ) : (
              <div className="rounded-2xl bg-surface border border-outline-subtle p-2xl text-center">
                <Calendar className="w-12 h-12 text-on-surface-muted/30 mx-auto mb-md" strokeWidth={1.25} />
                <h3 className="font-title text-[17px] font-semibold text-on-surface mb-xs">Belum Ada Agenda</h3>
                <p className="font-body text-[14px] text-on-surface-muted">
                  Silakan periksa kembali nanti atau pilih tanggal lain pada kalender.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
