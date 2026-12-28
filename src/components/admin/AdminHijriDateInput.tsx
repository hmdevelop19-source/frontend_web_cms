import { useMemo, useState } from 'react';
import { CalendarDays } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import api from '../../lib/api';
import {
  addDaysIso,
  formatGregorianFullID,
  formatHijriArabic,
  formatHijriFull,
  getHijriMonthSpan,
  gregorianToHijri,
  HIJRI_MONTH_NAMES,
  HIJRI_MONTH_NAMES_AR,
  toArabicIndic,
  type HijriCalendarApiResponse,
} from '../../lib/hijriCalendar';

interface AdminHijriDateInputProps {
  value: string;
  onChange: (gregorianIso: string) => void;
}

/**
 * Dual Masehi & Indonesian Hijriah (SIHAT Kemenag) date selector for admin forms.
 * Outputs canonical YYYY-MM-DD Gregorian ISO strings while allowing direct entry in either calendar.
 */
export default function AdminHijriDateInput({ value, onChange }: AdminHijriDateInputProps) {
  const [mode, setMode] = useState<'masehi' | 'hijriah'>('masehi');

  const { data: hijriCalendarData } = useQuery<HijriCalendarApiResponse>({
    queryKey: ['public-hijri-calendar'],
    queryFn: async () => {
      const response = await api.get('/public/hijri-calendar');
      return response.data;
    },
    staleTime: 6 * 60 * 60 * 1000,
  });

  const taqwim = hijriCalendarData?.taqwim;
  const isoValue = value ? value.slice(0, 10) : '';
  const todayIso = useMemo(
    () =>
      hijriCalendarData?.today_gregorian ||
      new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Asia/Jakarta',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      }).format(new Date()),
    [hijriCalendarData?.today_gregorian]
  );

  const effectiveIso = isoValue || todayIso;
  const hijriInfo = useMemo(() => gregorianToHijri(effectiveIso, taqwim), [effectiveIso, taqwim]);

  const hijriYearOptions = useMemo(() => {
    const base = hijriInfo.year || 1448;
    return Array.from({ length: 11 }, (_, i) => base - 3 + i);
  }, [hijriInfo.year]);

  const monthLength = useMemo(
    () => getHijriMonthSpan(hijriInfo.year, hijriInfo.month, taqwim).length,
    [hijriInfo.year, hijriInfo.month, taqwim]
  );

  const hariBesarName = useMemo(() => {
    const found = hijriCalendarData?.hari_besar?.find(
      (hb) => hb.bulan === hijriInfo.month && hb.hari === hijriInfo.day
    );
    return found?.nama;
  }, [hijriCalendarData?.hari_besar, hijriInfo.month, hijriInfo.day]);

  const handleHijriChange = (nextYear: number, nextMonth: number, nextDay: number) => {
    const span = getHijriMonthSpan(nextYear, nextMonth, taqwim);
    const clampedDay = Math.min(Math.max(1, nextDay), span.length);
    const convertedIso = addDaysIso(span.startIso, clampedDay - 1);
    onChange(convertedIso);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <label className="text-xs font-medium text-on-surface-muted flex items-center gap-1.5">
          <CalendarDays className="w-3.5 h-3.5 text-primary" />
          Tanggal Pelaksanaan <span className="text-red-500">*</span>
        </label>

        <div className="inline-grid grid-cols-2 rounded-full bg-surface-subtle p-0.5 border border-outline-subtle">
          <button
            type="button"
            onClick={() => setMode('masehi')}
            className={`px-3 py-1 rounded-full text-[11px] font-medium transition-colors ${
              mode === 'masehi' ? 'bg-surface text-on-surface shadow-xs' : 'text-on-surface-muted hover:text-on-surface'
            }`}
          >
            Masehi
          </button>
          <button
            type="button"
            onClick={() => {
              if (!isoValue) onChange(todayIso);
              setMode('hijriah');
            }}
            className={`px-3 py-1 rounded-full text-[11px] font-medium transition-colors ${
              mode === 'hijriah' ? 'bg-surface text-primary shadow-xs' : 'text-on-surface-muted hover:text-on-surface'
            }`}
          >
            Hijriah
          </button>
        </div>
      </div>

      {mode === 'masehi' ? (
        <input
          type="date"
          value={isoValue}
          onChange={(e) => onChange(e.target.value)}
          className="w-full border border-outline bg-surface-subtle/40 rounded-xl px-3.5 py-2.5 text-sm font-medium text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
        />
      ) : (
        <div className="grid grid-cols-12 gap-2">
          <select
            aria-label="Tanggal Hijriah"
            value={hijriInfo.day}
            onChange={(e) => handleHijriChange(hijriInfo.year, hijriInfo.month, Number(e.target.value))}
            className="col-span-3 border border-outline bg-surface-subtle/40 rounded-xl px-2.5 py-2.5 text-sm font-medium text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
          >
            {Array.from({ length: monthLength }, (_, i) => i + 1).map((d) => (
              <option key={d} value={d}>
                {toArabicIndic(d)} ({d})
              </option>
            ))}
          </select>

          <select
            aria-label="Bulan Hijriah"
            value={hijriInfo.month}
            onChange={(e) => handleHijriChange(hijriInfo.year, Number(e.target.value), hijriInfo.day)}
            className="col-span-5 border border-outline bg-surface-subtle/40 rounded-xl px-2.5 py-2.5 text-sm font-medium text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
          >
            {HIJRI_MONTH_NAMES.map((name, idx) => (
              <option key={name} value={idx + 1}>
                {HIJRI_MONTH_NAMES_AR[idx]} · {name}
              </option>
            ))}
          </select>

          <select
            aria-label="Tahun Hijriah"
            value={hijriInfo.year}
            onChange={(e) => handleHijriChange(Number(e.target.value), hijriInfo.month, hijriInfo.day)}
            className="col-span-4 border border-outline bg-surface-subtle/40 rounded-xl px-2.5 py-2.5 text-sm font-medium text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
          >
            {hijriYearOptions.map((yr) => (
              <option key={yr} value={yr}>
                {toArabicIndic(yr)} ({yr})
              </option>
            ))}
          </select>
        </div>
      )}

      {isoValue && (
        <div className="rounded-xl bg-primary-tint/70 border border-primary-border px-3.5 py-2.5 space-y-1">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-medium text-on-surface tabular-nums">{formatGregorianFullID(isoValue)}</span>
            <span
              dir="rtl"
              lang="ar"
              style={{ fontFamily: '"Noto Naskh Arabic", "Inter", sans-serif' }}
              className="font-semibold text-primary text-[13px]"
            >
              {formatHijriArabic(hijriInfo)}
            </span>
          </div>
          <p className="text-[11px] text-on-surface-muted">{formatHijriFull(hijriInfo)} (SIHAT Kemenag)</p>
          {hariBesarName && (
            <p className="text-[11px] font-medium text-warning flex items-center gap-1.5 pt-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-champagne-gold shrink-0" />
              {hariBesarName}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
