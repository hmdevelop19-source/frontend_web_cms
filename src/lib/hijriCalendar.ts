export interface HijriDateInfo {
  date: string; // YYYY-MM-DD (Hijri)
  day: number;
  month: number; // 1..12
  monthName: string;
  year: number;
}

export interface HariBesarItem {
  bulan: number;
  hari: number;
  nama: string;
  catatan?: string;
  libur?: boolean;
}

export interface HijriCalendarApiResponse {
  source: string;
  today_gregorian: string;
  today_hijri?: {
    date: string;
    day: number;
    month: number;
    month_name: string;
    year: number;
    weekday?: string;
  } | null;
  taqwim: Record<string, string>;
  hari_besar: HariBesarItem[];
}

export const HIJRI_MONTH_NAMES = [
  'Muharram',
  'Safar',
  'Rabiulawal',
  'Rabiulakhir',
  'Jumadilawal',
  'Jumadilakhir',
  'Rajab',
  'Syakban',
  'Ramadan',
  'Syawal',
  'Zulkaidah',
  'Zulhijah',
];

export const HIJRI_MONTH_NAMES_AR = [
  'محرم',
  'صفر',
  'ربيع الأول',
  'ربيع الآخر',
  'جمادى الأولى',
  'جمادى الآخرة',
  'رجب',
  'شعبان',
  'رمضان',
  'شوال',
  'ذو القعدة',
  'ذو الحجة',
];

export const HIJRI_WEEKDAYS_AR = [
  'أحد',
  'إثنين',
  'ثلاثاء',
  'أربعاء',
  'خميس',
  'جمعة',
  'سبت',
];

const ARABIC_INDIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

export function toArabicIndic(value: number | string): string {
  return String(value).replace(/\d/g, (d) => ARABIC_INDIC_DIGITS[Number(d)] ?? d);
}

export const GREGORIAN_MONTH_NAMES_ID = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

export function toIsoDate(year: number, monthIndex0: number, day: number): string {
  return `${year}-${String(monthIndex0 + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export function parseIsoDate(iso: string): { year: number; month0: number; day: number } {
  const [y, m, d] = iso.split('-').map(Number);
  return { year: y, month0: m - 1, day: d };
}

export function addDaysIso(iso: string, deltaDays: number): string {
  const { year, month0, day } = parseIsoDate(iso);
  const utc = Date.UTC(year, month0, day + deltaDays);
  const dt = new Date(utc);
  return toIsoDate(dt.getUTCFullYear(), dt.getUTCMonth(), dt.getUTCDate());
}

export function diffDaysIso(aIso: string, bIso: string): number {
  const a = parseIsoDate(aIso);
  const b = parseIsoDate(bIso);
  const utcA = Date.UTC(a.year, a.month0, a.day);
  const utcB = Date.UTC(b.year, b.month0, b.day);
  return Math.round((utcA - utcB) / 86400000);
}

export function getWeekdayIso(iso: string): number {
  const { year, month0, day } = parseIsoDate(iso);
  return new Date(Date.UTC(year, month0, day)).getUTCDay();
}

export function prevHijriMonth(year: number, month: number): { year: number; month: number } {
  return month === 1 ? { year: year - 1, month: 12 } : { year, month: month - 1 };
}

export function nextHijriMonth(year: number, month: number): { year: number; month: number } {
  return month === 12 ? { year: year + 1, month: 1 } : { year, month: month + 1 };
}

/**
 * Fallback Islamic conversion via browser Intl API (umm al-qura) when outside SIHAT taqwimDb range.
 */
function fallbackGregorianToHijri(iso: string): HijriDateInfo {
  const { year, month0, day } = parseIsoDate(iso);
  const dt = new Date(Date.UTC(year, month0, day, 12, 0, 0));
  try {
    const parts = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', {
      day: 'numeric',
      month: 'numeric',
      year: 'numeric',
      timeZone: 'UTC',
    }).formatToParts(dt);
    const hDay = parseInt(parts.find((p) => p.type === 'day')?.value || '1', 10);
    const hMonth = parseInt(parts.find((p) => p.type === 'month')?.value || '1', 10);
    const hYear = parseInt(parts.find((p) => p.type === 'year')?.value || '1448', 10);
    return {
      date: `${hYear}-${String(hMonth).padStart(2, '0')}-${String(hDay).padStart(2, '0')}`,
      day: hDay,
      month: hMonth,
      monthName: HIJRI_MONTH_NAMES[hMonth - 1] || '',
      year: hYear,
    };
  } catch {
    return {
      date: '1448-07-01',
      day: 1,
      month: 7,
      monthName: 'Rajab',
      year: 1448,
    };
  }
}

/**
 * Converts a Gregorian YYYY-MM-DD date to Indonesian Hijri using SIHAT Kemenag taqwimDb when in range.
 */
export function gregorianToHijri(iso: string, taqwim?: Record<string, string>): HijriDateInfo {
  if (taqwim && Object.keys(taqwim).length > 0) {
    let matchedKey: string | null = null;
    let matchedStart: string | null = null;

    for (const [key, startIso] of Object.entries(taqwim)) {
      if (startIso <= iso && (!matchedStart || startIso > matchedStart)) {
        matchedStart = startIso;
        matchedKey = key;
      }
    }

    if (matchedKey && matchedStart) {
      const [hYear, hMonth] = matchedKey.split('-').map(Number);
      const day = diffDaysIso(iso, matchedStart) + 1;
      if (day >= 1 && day <= 30) {
        return {
          date: `${hYear}-${String(hMonth).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
          day,
          month: hMonth,
          monthName: HIJRI_MONTH_NAMES[hMonth - 1] || '',
          year: hYear,
        };
      }
    }
  }

  return fallbackGregorianToHijri(iso);
}

/**
 * Computes the start Gregorian ISO date and length (29 or 30 days) for a Hijri month.
 */
export function getHijriMonthSpan(
  hYear: number,
  hMonth: number,
  taqwim?: Record<string, string>
): { startIso: string; length: number } {
  const key = `${hYear}-${hMonth}`;
  const nxt = nextHijriMonth(hYear, hMonth);
  const nextKey = `${nxt.year}-${nxt.month}`;

  if (taqwim && taqwim[key]) {
    const startIso = taqwim[key];
    let length = 30;
    if (taqwim[nextKey]) {
      const diff = diffDaysIso(taqwim[nextKey], startIso);
      if (diff === 29 || diff === 30) length = diff;
    } else {
      // Estimate 29 or 30 via Intl when next month isn't in table yet
      const day30Iso = addDaysIso(startIso, 29);
      const probe = fallbackGregorianToHijri(day30Iso);
      length = probe.month === hMonth ? 30 : 29;
    }
    return { startIso, length };
  }

  // Approximate start Gregorian date outside taqwimDb via tabular epoch + Intl scan
  const approxDays = Math.round((hYear - 1) * 354.36667 + (hMonth - 1) * 29.53059);
  const approxIso = addDaysIso('0622-07-19', approxDays);
  let cursor = approxIso;
  for (let i = -5; i <= 5; i++) {
    const probeIso = addDaysIso(approxIso, i);
    const h = fallbackGregorianToHijri(probeIso);
    if (h.year === hYear && h.month === hMonth && h.day === 1) {
      cursor = probeIso;
      break;
    }
  }

  // Check if day 30 still falls in the same Hijri month
  const day30Probe = fallbackGregorianToHijri(addDaysIso(cursor, 29));
  const length = day30Probe.month === hMonth ? 30 : 29;
  return { startIso: cursor, length };
}

export function formatHijriFull(info: HijriDateInfo): string {
  return `${info.day} ${info.monthName} ${info.year} H`;
}

export function formatHijriArabic(info: HijriDateInfo): string {
  const monthAr = HIJRI_MONTH_NAMES_AR[info.month - 1] || info.monthName;
  return `${toArabicIndic(info.day)} ${monthAr} ${toArabicIndic(info.year)} هـ`;
}

export function formatGregorianFullID(iso: string): string {
  const { year, month0, day } = parseIsoDate(iso);
  return `${day} ${GREGORIAN_MONTH_NAMES_ID[month0]} ${year}`;
}
