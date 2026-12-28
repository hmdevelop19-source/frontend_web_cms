import { useMemo, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Pin } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import api from '../../lib/api';
import {
  addDaysIso,
  formatGregorianFullID,
  formatHijriArabic,
  getHijriMonthSpan,
  getWeekdayIso,
  GREGORIAN_MONTH_NAMES_ID,
  gregorianToHijri,
  HIJRI_MONTH_NAMES_AR,
  HIJRI_WEEKDAYS_AR,
  nextHijriMonth,
  parseIsoDate,
  prevHijriMonth,
  toArabicIndic,
  toIsoDate,
  type HijriCalendarApiResponse,
} from '../../lib/hijriCalendar';
import type { Agenda } from '../../types';

const WEEKDAYS_ID = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

function extractAgendaIso(eventDate?: string): string {
  if (!eventDate) return '';
  const match = eventDate.match(/^(\d{4}-\d{2}-\d{2})/);
  if (match) return match[1];
  const d = new Date(eventDate);
  if (Number.isNaN(d.getTime())) return '';
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

interface DualAgendaCalendarProps {
  agendas: Agenda[];
  hijriCalendarData?: HijriCalendarApiResponse;
  /** Controlled active date filter (used on /agenda page). */
  activeFilterIso?: string | null;
  /** Called when user clicks a pinned date or clears date filter. */
  onSelectFilterIso?: (iso: string | null) => void;
  /** Show "Lihat Semua Agenda" link inside the widget (used on Home). */
  showAllLink?: boolean;
  /** Show compact clickable list of pinned upcoming events inside widget. */
  showPinnedQuickLinks?: boolean;
  className?: string;
}

/**
 * Interactive dual Masehi / Indonesian Hijriah (SIHAT Kemenag) calendar
 * with pin indicators on dates containing scheduled pesantren agendas.
 */
export default function DualAgendaCalendar({
  agendas,
  hijriCalendarData: externalHijriData,
  activeFilterIso,
  onSelectFilterIso,
  showAllLink = false,
  showPinnedQuickLinks = false,
  className = '',
}: DualAgendaCalendarProps) {
  const localTodayIso = useMemo(
    () =>
      new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Asia/Jakarta',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      }).format(new Date()),
    []
  );

  const { data: fetchedHijriData } = useQuery<HijriCalendarApiResponse>({
    queryKey: ['public-hijri-calendar'],
    queryFn: async () => {
      const response = await api.get('/public/hijri-calendar');
      return response.data;
    },
    enabled: !externalHijriData,
    staleTime: 6 * 60 * 60 * 1000,
    retry: 1,
  });

  const hijriCalendarData = externalHijriData ?? fetchedHijriData;
  const todayIso = hijriCalendarData?.today_gregorian || localTodayIso;
  const taqwim = hijriCalendarData?.taqwim;
  const hariBesarList = useMemo(
    () => hijriCalendarData?.hari_besar ?? [],
    [hijriCalendarData?.hari_besar]
  );

  const [calendarMode, setCalendarMode] = useState<'masehi' | 'hijriah'>('masehi');
  const [manualSelectedIso, setManualSelectedIso] = useState<string | null>(null);
  const selectedIso = activeFilterIso ?? manualSelectedIso ?? todayIso;

  const initialGreg = useMemo(() => parseIsoDate(localTodayIso), [localTodayIso]);
  const [calendarMonth, setCalendarMonth] = useState(initialGreg.month0);
  const [calendarYear, setCalendarYear] = useState(initialGreg.year);

  const todayHijri = useMemo(() => gregorianToHijri(todayIso, taqwim), [todayIso, taqwim]);
  const [hijriViewOverride, setHijriViewOverride] = useState<{ year: number; month: number } | null>(null);
  const hijriYear = hijriViewOverride?.year ?? todayHijri.year;
  const hijriMonth = hijriViewOverride?.month ?? todayHijri.month;

  const agendaByDate = useMemo(() => {
    const map = new Map<string, Agenda[]>();
    agendas.forEach((ag) => {
      const key = extractAgendaIso(ag.event_date);
      if (!key) return;
      const existing = map.get(key) || [];
      existing.push(ag);
      map.set(key, existing);
    });
    return map;
  }, [agendas]);

  const hariBesarMap = useMemo(() => {
    const map = new Map<string, string>();
    hariBesarList.forEach((hb) => {
      map.set(`${hb.bulan}-${hb.hari}`, hb.nama);
    });
    return map;
  }, [hariBesarList]);

  const masehiCells = useMemo(() => {
    const firstDay = new Date(calendarYear, calendarMonth, 1).getDay();
    const daysInMonth = new Date(calendarYear, calendarMonth + 1, 0).getDate();
    const daysInPrevMonth = new Date(calendarYear, calendarMonth, 0).getDate();

    const cells: Array<{
      primaryDay: number;
      secondaryDay: number;
      inMonth: boolean;
      iso: string;
      hijriMonth: number;
      hijriYear: number;
    }> = [];

    for (let i = firstDay - 1; i >= 0; i--) {
      const day = daysInPrevMonth - i;
      const prevM = calendarMonth === 0 ? 11 : calendarMonth - 1;
      const prevY = calendarMonth === 0 ? calendarYear - 1 : calendarYear;
      const iso = toIsoDate(prevY, prevM, day);
      const h = gregorianToHijri(iso, taqwim);
      cells.push({
        primaryDay: day,
        secondaryDay: h.day,
        inMonth: false,
        iso,
        hijriMonth: h.month,
        hijriYear: h.year,
      });
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const iso = toIsoDate(calendarYear, calendarMonth, day);
      const h = gregorianToHijri(iso, taqwim);
      cells.push({
        primaryDay: day,
        secondaryDay: h.day,
        inMonth: true,
        iso,
        hijriMonth: h.month,
        hijriYear: h.year,
      });
    }

    const trailing = (7 - (cells.length % 7)) % 7;
    for (let day = 1; day <= trailing; day++) {
      const nextM = calendarMonth === 11 ? 0 : calendarMonth + 1;
      const nextY = calendarMonth === 11 ? calendarYear + 1 : calendarYear;
      const iso = toIsoDate(nextY, nextM, day);
      const h = gregorianToHijri(iso, taqwim);
      cells.push({
        primaryDay: day,
        secondaryDay: h.day,
        inMonth: false,
        iso,
        hijriMonth: h.month,
        hijriYear: h.year,
      });
    }

    return cells;
  }, [calendarMonth, calendarYear, taqwim]);

  const hijriCells = useMemo(() => {
    const { startIso, length } = getHijriMonthSpan(hijriYear, hijriMonth, taqwim);
    const firstWeekday = getWeekdayIso(startIso);
    const prevM = prevHijriMonth(hijriYear, hijriMonth);
    const prevSpan = getHijriMonthSpan(prevM.year, prevM.month, taqwim);

    const cells: Array<{
      primaryDay: number;
      secondaryDay: number;
      inMonth: boolean;
      iso: string;
      hijriMonth: number;
      hijriYear: number;
    }> = [];

    for (let i = firstWeekday - 1; i >= 0; i--) {
      const hDay = prevSpan.length - i;
      const iso = addDaysIso(startIso, -(i + 1));
      const g = parseIsoDate(iso);
      cells.push({
        primaryDay: hDay,
        secondaryDay: g.day,
        inMonth: false,
        iso,
        hijriMonth: prevM.month,
        hijriYear: prevM.year,
      });
    }

    for (let hDay = 1; hDay <= length; hDay++) {
      const iso = addDaysIso(startIso, hDay - 1);
      const g = parseIsoDate(iso);
      cells.push({
        primaryDay: hDay,
        secondaryDay: g.day,
        inMonth: true,
        iso,
        hijriMonth,
        hijriYear,
      });
    }

    const nxtM = nextHijriMonth(hijriYear, hijriMonth);
    const trailing = (7 - (cells.length % 7)) % 7;
    for (let hDay = 1; hDay <= trailing; hDay++) {
      const iso = addDaysIso(startIso, length + hDay - 1);
      const g = parseIsoDate(iso);
      cells.push({
        primaryDay: hDay,
        secondaryDay: g.day,
        inMonth: false,
        iso,
        hijriMonth: nxtM.month,
        hijriYear: nxtM.year,
      });
    }

    return cells;
  }, [hijriYear, hijriMonth, taqwim]);

  const activeCells = calendarMode === 'masehi' ? masehiCells : hijriCells;

  const calendarSubtitle = useMemo(() => {
    const inMonthCells = activeCells.filter((c) => c.inMonth);
    if (!inMonthCells.length) return '';
    const first = inMonthCells[0];
    const last = inMonthCells[inMonthCells.length - 1];

    if (calendarMode === 'masehi') {
      const hFirst = gregorianToHijri(first.iso, taqwim);
      const hLast = gregorianToHijri(last.iso, taqwim);
      const firstAr = HIJRI_MONTH_NAMES_AR[hFirst.month - 1] || hFirst.monthName;
      const lastAr = HIJRI_MONTH_NAMES_AR[hLast.month - 1] || hLast.monthName;
      if (hFirst.month === hLast.month) {
        return `${firstAr} ${toArabicIndic(hFirst.year)} هـ`;
      }
      return `${firstAr} – ${lastAr} ${toArabicIndic(hLast.year)} هـ`;
    }

    const gFirst = parseIsoDate(first.iso);
    const gLast = parseIsoDate(last.iso);
    if (gFirst.month0 === gLast.month0 && gFirst.year === gLast.year) {
      return `${GREGORIAN_MONTH_NAMES_ID[gFirst.month0]} ${gFirst.year}`;
    }
    if (gFirst.year === gLast.year) {
      return `${GREGORIAN_MONTH_NAMES_ID[gFirst.month0]} – ${GREGORIAN_MONTH_NAMES_ID[gLast.month0]} ${gLast.year}`;
    }
    return `${GREGORIAN_MONTH_NAMES_ID[gFirst.month0]} ${gFirst.year} – ${GREGORIAN_MONTH_NAMES_ID[gLast.month0]} ${gLast.year}`;
  }, [activeCells, calendarMode, taqwim]);

  const jumpToIso = (iso: string, shouldFilter = false) => {
    const g = parseIsoDate(iso);
    const h = gregorianToHijri(iso, taqwim);
    setManualSelectedIso(iso === todayIso ? null : iso);
    setCalendarYear(g.year);
    setCalendarMonth(g.month0);
    setHijriViewOverride({ year: h.year, month: h.month });
    if (onSelectFilterIso) {
      onSelectFilterIso(shouldFilter ? iso : null);
    }
  };

  const handleSwitchMode = (mode: 'masehi' | 'hijriah') => {
    setCalendarMode(mode);
    if (mode === 'hijriah') {
      const h = gregorianToHijri(selectedIso, taqwim);
      setHijriViewOverride({ year: h.year, month: h.month });
    } else {
      const g = parseIsoDate(selectedIso);
      setCalendarYear(g.year);
      setCalendarMonth(g.month0);
    }
  };

  const handleSelectToday = () => {
    jumpToIso(todayIso, false);
  };

  const handlePrevMonth = () => {
    if (calendarMode === 'masehi') {
      const nextM = calendarMonth === 0 ? 11 : calendarMonth - 1;
      const nextY = calendarMonth === 0 ? calendarYear - 1 : calendarYear;
      setCalendarMonth(nextM);
      setCalendarYear(nextY);
      const t = parseIsoDate(todayIso);
      setManualSelectedIso(t.year === nextY && t.month0 === nextM ? null : toIsoDate(nextY, nextM, 1));
    } else {
      const prev = prevHijriMonth(hijriYear, hijriMonth);
      setHijriViewOverride(prev);
      if (prev.year === todayHijri.year && prev.month === todayHijri.month) {
        setManualSelectedIso(null);
      } else {
        const span = getHijriMonthSpan(prev.year, prev.month, taqwim);
        setManualSelectedIso(span.startIso);
      }
    }
  };

  const handleNextMonth = () => {
    if (calendarMode === 'masehi') {
      const nextM = calendarMonth === 11 ? 0 : calendarMonth + 1;
      const nextY = calendarMonth === 11 ? calendarYear + 1 : calendarYear;
      setCalendarMonth(nextM);
      setCalendarYear(nextY);
      const t = parseIsoDate(todayIso);
      setManualSelectedIso(t.year === nextY && t.month0 === nextM ? null : toIsoDate(nextY, nextM, 1));
    } else {
      const nxt = nextHijriMonth(hijriYear, hijriMonth);
      setHijriViewOverride(nxt);
      if (nxt.year === todayHijri.year && nxt.month === todayHijri.month) {
        setManualSelectedIso(null);
      } else {
        const span = getHijriMonthSpan(nxt.year, nxt.month, taqwim);
        setManualSelectedIso(span.startIso);
      }
    }
  };

  const selectedHijri = useMemo(() => gregorianToHijri(selectedIso, taqwim), [selectedIso, taqwim]);
  const selectedHariBesar = hariBesarMap.get(`${selectedHijri.month}-${selectedHijri.day}`);
  const selectedDateAgendas = useMemo(
    () => agendaByDate.get(selectedIso) || [],
    [agendaByDate, selectedIso]
  );

  const displayedAgendas = useMemo(() => {
    if (selectedDateAgendas.length > 0) return selectedDateAgendas;
    return agendas.slice(0, 3);
  }, [selectedDateAgendas, agendas]);

  return (
    <article
      className={`rounded-2xl bg-surface border border-outline-subtle p-lg shadow-[0_12px_40px_-12px_rgba(29,29,31,0.06)] flex flex-col gap-md ${className}`}
    >
      {/* Segmented Mode Switcher: Masehi | Hijriah */}
      <div className="flex items-center justify-between gap-sm">
        <div
          role="tablist"
          aria-label="Mode kalender"
          className="inline-grid grid-cols-2 rounded-full bg-surface-subtle p-1 border border-outline-subtle"
        >
          <button
            type="button"
            role="tab"
            aria-selected={calendarMode === 'masehi'}
            onClick={() => handleSwitchMode('masehi')}
            className={`px-md py-1 rounded-full font-label text-[12px] font-medium transition-all duration-150 ${
              calendarMode === 'masehi'
                ? 'bg-surface text-on-surface shadow-xs'
                : 'text-on-surface-muted hover:text-on-surface'
            }`}
          >
            Masehi
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={calendarMode === 'hijriah'}
            onClick={() => handleSwitchMode('hijriah')}
            className={`px-md py-1 rounded-full font-label text-[12px] font-medium transition-all duration-150 ${
              calendarMode === 'hijriah'
                ? 'bg-surface text-primary shadow-xs'
                : 'text-on-surface-muted hover:text-on-surface'
            }`}
          >
            Hijriah
          </button>
        </div>

        {(selectedIso !== todayIso || activeFilterIso) && (
          <button
            type="button"
            onClick={handleSelectToday}
            className="font-label text-[12px] font-medium text-primary hover:text-primary-hover px-sm py-1 rounded-full bg-primary-tint border border-primary-border transition-colors"
          >
            Hari Ini
          </button>
        )}
      </div>

      {/* Month Controls */}
      <header className="flex items-center justify-between gap-sm">
        <div className="flex flex-col">
          {calendarMode === 'masehi' ? (
            <>
              <span className="font-title text-[17px] font-semibold text-on-surface leading-snug">
                {GREGORIAN_MONTH_NAMES_ID[calendarMonth]} {calendarYear}
              </span>
              <span
                dir="rtl"
                lang="ar"
                style={{ fontFamily: '"Noto Naskh Arabic", "Inter", sans-serif' }}
                className="text-[13px] text-on-surface-muted text-left"
              >
                {calendarSubtitle}
              </span>
            </>
          ) : (
            <>
              <span
                dir="rtl"
                lang="ar"
                style={{ fontFamily: '"Noto Naskh Arabic", "Plus Jakarta Sans", sans-serif' }}
                className="text-[19px] font-semibold text-on-surface leading-snug text-left"
              >
                {HIJRI_MONTH_NAMES_AR[hijriMonth - 1]} {toArabicIndic(hijriYear)} هـ
              </span>
              <span className="font-label text-[12px] text-on-surface-muted">{calendarSubtitle}</span>
            </>
          )}
        </div>
        <div className="flex items-center gap-xs shrink-0">
          <button
            type="button"
            onClick={handlePrevMonth}
            aria-label="Bulan sebelumnya"
            className="w-8 h-8 rounded-full inline-flex items-center justify-center text-on-surface-muted hover:bg-surface-subtle hover:text-on-surface transition-colors duration-150 active:scale-95"
          >
            <ChevronLeft className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={handleNextMonth}
            aria-label="Bulan berikutnya"
            className="w-8 h-8 rounded-full inline-flex items-center justify-center text-on-surface-muted hover:bg-surface-subtle hover:text-on-surface transition-colors duration-150 active:scale-95"
          >
            <ChevronRight className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* Calendar Grid */}
      <div className="flex flex-col gap-xs">
        <div className="grid grid-cols-7 text-center">
          {(calendarMode === 'hijriah' ? HIJRI_WEEKDAYS_AR : WEEKDAYS_ID).map((w) => (
            <span
              key={w}
              lang={calendarMode === 'hijriah' ? 'ar' : undefined}
              style={
                calendarMode === 'hijriah'
                  ? { fontFamily: '"Noto Naskh Arabic", "Inter", sans-serif' }
                  : undefined
              }
              className={`font-label font-medium text-on-surface-muted py-xs ${
                calendarMode === 'hijriah' ? 'text-[11px]' : 'text-[12px]'
              }`}
            >
              {w}
            </span>
          ))}
        </div>

        <div className="grid grid-cols-7 text-center gap-y-1.5 tabular-nums">
          {activeCells.map((cell, idx) => {
            const isToday = cell.iso === todayIso;
            const isSelected = cell.iso === selectedIso;
            const eventsOnDay = agendaByDate.get(cell.iso) || [];
            const hasEvent = eventsOnDay.length > 0;
            const hasHariBesar =
              calendarMode === 'hijriah'
                ? hariBesarMap.has(`${cell.hijriMonth}-${cell.primaryDay}`)
                : hariBesarMap.has(`${cell.hijriMonth}-${cell.secondaryDay}`);

            const primaryLabel = calendarMode === 'hijriah' ? toArabicIndic(cell.primaryDay) : cell.primaryDay;
            const secondaryLabel = calendarMode === 'masehi' ? toArabicIndic(cell.secondaryDay) : cell.secondaryDay;

            const cellTitle = hasEvent
              ? eventsOnDay.map((ev) => ev.title).join(', ')
              : undefined;

            return (
              <button
                key={`${cell.iso}-${idx}`}
                type="button"
                title={cellTitle}
                onClick={() => {
                  const isAlreadyFiltered = onSelectFilterIso && activeFilterIso === cell.iso;
                  if (isAlreadyFiltered) {
                    onSelectFilterIso(null);
                    setManualSelectedIso(null);
                    return;
                  }
                  if (cell.iso === todayIso && !hasEvent) {
                    handleSelectToday();
                    return;
                  }
                  jumpToIso(cell.iso, hasEvent && Boolean(onSelectFilterIso));
                }}
                className="relative flex flex-col items-center justify-center py-0.5 focus-visible:outline-none group"
              >
                <span
                  className={`relative w-9 h-9 sm:w-10 sm:h-10 rounded-full flex flex-col items-center justify-center leading-none transition-colors duration-150 ${
                    isToday
                      ? 'bg-primary text-on-primary font-medium'
                      : isSelected
                      ? 'bg-primary-tint text-primary border border-primary-border font-medium'
                      : hasEvent
                      ? cell.inMonth
                        ? 'bg-champagne-gold/15 text-on-surface border border-champagne-gold/60 hover:bg-champagne-gold/25 font-medium'
                        : 'bg-champagne-gold/10 text-on-surface-muted/70 border border-champagne-gold/40 hover:bg-champagne-gold/20'
                      : !cell.inMonth
                      ? 'text-on-surface-muted/45 hover:bg-surface-subtle/60'
                      : 'text-on-surface hover:bg-surface-subtle'
                  }`}
                >
                  <span
                    style={
                      calendarMode === 'hijriah'
                        ? { fontFamily: '"Noto Naskh Arabic", "Inter", sans-serif' }
                        : undefined
                    }
                    className={`font-body leading-none ${
                      calendarMode === 'hijriah' ? 'text-[14px]' : 'text-[13px]'
                    }`}
                  >
                    {primaryLabel}
                  </span>
                  <span
                    style={
                      calendarMode === 'masehi'
                        ? { fontFamily: '"Noto Naskh Arabic", "Inter", sans-serif' }
                        : undefined
                    }
                    className={`text-[9px] leading-none mt-0.5 ${
                      isToday
                        ? 'text-on-primary/80'
                        : isSelected
                        ? 'text-primary/80'
                        : 'text-on-surface-muted/70'
                    }`}
                  >
                    {secondaryLabel}
                  </span>

                  {hasEvent && (
                    <span
                      aria-label="Ada kegiatan"
                      className={`absolute -top-1 -right-1 w-4 h-4 rounded-full flex items-center justify-center shadow-xs border border-surface ${
                        isToday ? 'bg-champagne-gold text-on-surface' : 'bg-primary text-on-primary'
                      }`}
                    >
                      <Pin className="w-2.5 h-2.5 rotate-45 fill-current" strokeWidth={1.75} />
                    </span>
                  )}
                </span>

                <span
                  className={`w-1 h-1 rounded-full mt-0.5 ${
                    hasEvent ? 'bg-primary' : hasHariBesar ? 'bg-champagne-gold' : 'bg-transparent'
                  }`}
                  aria-hidden="true"
                />
              </button>
            );
          })}
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center justify-between gap-x-md gap-y-1 pt-xs text-[11px] font-label text-on-surface-muted">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-4 h-4 rounded-full bg-primary text-on-primary inline-flex items-center justify-center">
            <Pin className="w-2.5 h-2.5 rotate-45 fill-current" strokeWidth={1.75} aria-hidden="true" />
          </span>
          Pin Kegiatan
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-champagne-gold" aria-hidden="true" />
          Hari Besar Islam
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-primary" aria-hidden="true" />
          Hari Ini
        </span>
      </div>

      {/* Selected Date Summary + Event Links */}
      <div className="pt-md border-t border-outline-subtle flex flex-col gap-md">
        <div className="flex flex-col gap-xs rounded-lg bg-surface-subtle/80 border border-outline-subtle px-sm py-xs">
          <div className="flex items-center justify-between gap-xs">
            <span className="font-label text-[12px] font-medium text-on-surface tabular-nums">
              {formatGregorianFullID(selectedIso)}
            </span>
            <span
              dir="rtl"
              lang="ar"
              style={{ fontFamily: '"Noto Naskh Arabic", "Inter", sans-serif' }}
              className="font-label text-[13px] font-semibold text-primary"
            >
              {formatHijriArabic(selectedHijri)}
            </span>
          </div>
          {selectedHariBesar && (
            <div className="flex items-center gap-xs">
              <span className="w-1.5 h-1.5 rounded-full bg-champagne-gold shrink-0" aria-hidden="true" />
              <span className="font-label text-[11px] font-medium text-warning">{selectedHariBesar}</span>
            </div>
          )}
          {onSelectFilterIso && selectedDateAgendas.length === 0 && (
            <span className="font-label text-[11px] text-on-surface-muted">
              Tidak ada kegiatan terjadwal pada tanggal ini.
            </span>
          )}
        </div>

        {(showAllLink || showPinnedQuickLinks) && displayedAgendas.length > 0 && (
          <div className="flex flex-col gap-sm">
            {showPinnedQuickLinks && (
              <span className="font-label text-[11px] font-medium uppercase tracking-wide text-on-surface-muted">
                {selectedDateAgendas.length > 0 ? 'Kegiatan Tanggal Dipilih' : 'Tanggal Terpin Terdekat'}
              </span>
            )}
            {displayedAgendas.map((item, idx) => {
              const agIso = extractAgendaIso(item.event_date);
              const agHijri = agIso ? gregorianToHijri(agIso, taqwim) : null;

              if (showPinnedQuickLinks) {
                const isPinnedActive = activeFilterIso === agIso;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => jumpToIso(agIso, !isPinnedActive)}
                    className={`w-full text-left flex items-start gap-sm p-xs rounded-lg border transition-colors ${
                      isPinnedActive
                        ? 'bg-primary-tint border-primary-border'
                        : 'border-transparent hover:bg-surface-subtle/70'
                    }`}
                  >
                    <Pin
                      className="w-3.5 h-3.5 text-primary rotate-45 fill-current mt-1 shrink-0"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    <div className="flex flex-col min-w-0">
                      <span className="font-label text-[13px] font-medium text-on-surface line-clamp-1">
                        {item.title}
                      </span>
                      <span className="font-label text-[11px] text-on-surface-muted tabular-nums">
                        {formatGregorianFullID(agIso)}
                        {agHijri ? (
                          <>
                            {' · '}
                            <span
                              dir="rtl"
                              lang="ar"
                              style={{ fontFamily: '"Noto Naskh Arabic", "Inter", sans-serif' }}
                            >
                              {formatHijriArabic(agHijri)}
                            </span>
                          </>
                        ) : null}
                      </span>
                    </div>
                  </button>
                );
              }

              return (
                <Link key={item.id} to={`/agenda/${item.slug}`} className="flex items-start gap-sm group">
                  <Pin
                    className={`w-3.5 h-3.5 rotate-45 fill-current mt-1 shrink-0 ${
                      idx === 0 ? 'text-primary' : 'text-champagne-gold'
                    }`}
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <div className="flex flex-col min-w-0">
                    <span className="font-label text-[13px] font-medium text-on-surface group-hover:text-primary transition-colors line-clamp-2">
                      {item.title}
                    </span>
                    <span className="font-label text-[12px] text-on-surface-muted tabular-nums">
                      {formatGregorianFullID(agIso)}
                      {agHijri ? (
                        <>
                          {' · '}
                          <span
                            dir="rtl"
                            lang="ar"
                            style={{ fontFamily: '"Noto Naskh Arabic", "Inter", sans-serif' }}
                          >
                            {formatHijriArabic(agHijri)}
                          </span>
                        </>
                      ) : null}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}

        {showAllLink && (
          <Link
            to="/agenda"
            className="inline-flex items-center gap-xs font-label text-[13px] font-medium text-primary hover:text-primary-hover w-fit pt-xs"
          >
            <span>Lihat Semua Agenda</span>
            <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
          </Link>
        )}
      </div>
    </article>
  );
}
