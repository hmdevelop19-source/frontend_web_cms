import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Building2,
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Globe,
  GraduationCap,
  Image as ImageIcon,
  Mail,
  MapPin,
  Phone,
  Play,
  Quote,
  User,
  Users,
  X,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import api from '../../lib/api';
import { useSettingsStore } from '../../store/settingsStore';
import { getImageUrl } from '../../lib/utils';
import SEO from '../../components/SEO';
import Skeleton from '../../components/ui/Skeleton';
import EditorialCover from '../../components/ui/EditorialCover';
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
import {
  AnimatedCounter,
  BentoReveal,
  BentoSpotlightCard,
  ParallaxFrame,
  TextMaskReveal,
} from '../../components/motion/ScrollEffects';
import type { Agenda, Announcement, HomeData, Post } from '../../types';

const getYouTubeID = (url: string): string | null => {
  if (!url) return null;
  const regExp = /^.*(?:youtu\.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  return match && match[1].length === 11 ? match[1] : null;
};

const SEEDED_PLACEHOLDER_EMAILS = ['info@pesantren.ac.id', 'info@lembaga.ac.id'];
const SEEDED_PLACEHOLDER_PHONES = ['+62 812 3456 789', '0812-3456-7890', '081234567890'];
const SEEDED_PLACEHOLDER_ADDRESSES = [
  'Jl. Pendidikan No. 123, Pamekasan, Jawa Timur',
  'Jl. PP. Miftahul Ulum Bettet Pamekasan, Jawa Timur',
];
const SEEDED_BANNER_TITLES = [
  'Membangun Masa Depan Berasaskan Wahyu',
  'Kurikulum Integrasi IPTEK & IMTAQ',
  'Pesantren Digital & Eco-Friendly',
];

const WEEKDAYS_ID = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

function stripHtml(html?: string): string {
  if (!html) return '';
  return html.replace(/<[^>]*>?/gm, '').trim();
}

function formatDateID(dateStr?: string): string {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function formatFullDateID(dateStr?: string): string {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
}

interface LeaderItem {
  id: number;
  name: string;
  photo: string;
  message?: string;
  sort_order: number;
}

interface TestimonialItem {
  id: number;
  name: string;
  content: string;
  avatar?: string;
  tahun_mondok?: string;
}

export default function Home() {
  const { settings } = useSettingsStore();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [activeVideoUrl, setActiveVideoUrl] = useState<string | null>(null);

  // Interactive dual calendar state (Masehi & Indonesian Hijriah - SIHAT Kemenag / MABIMS)
  const localTodayIso = useMemo(() => {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Jakarta',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date());
    return parts;
  }, []);

  const { data: hijriCalendarData } = useQuery<HijriCalendarApiResponse>({
    queryKey: ['public-hijri-calendar'],
    queryFn: async () => {
      const response = await api.get('/public/hijri-calendar');
      return response.data;
    },
    staleTime: 6 * 60 * 60 * 1000,
    retry: 1,
  });

  const todayIso = hijriCalendarData?.today_gregorian || localTodayIso;
  const taqwim = hijriCalendarData?.taqwim;
  const hariBesarList = useMemo(
    () => hijriCalendarData?.hari_besar ?? [],
    [hijriCalendarData?.hari_besar]
  );

  const [calendarMode, setCalendarMode] = useState<'masehi' | 'hijriah'>('masehi');
  const [manualSelectedIso, setManualSelectedIso] = useState<string | null>(null);
  const selectedIso = manualSelectedIso ?? todayIso;

  const initialGreg = useMemo(() => parseIsoDate(localTodayIso), [localTodayIso]);
  const [calendarMonth, setCalendarMonth] = useState(initialGreg.month0);
  const [calendarYear, setCalendarYear] = useState(initialGreg.year);

  const todayHijri = useMemo(
    () => gregorianToHijri(todayIso, taqwim),
    [todayIso, taqwim]
  );
  const [hijriViewOverride, setHijriViewOverride] = useState<{ year: number; month: number } | null>(null);
  const hijriYear = hijriViewOverride?.year ?? todayHijri.year;
  const hijriMonth = hijriViewOverride?.month ?? todayHijri.month;

  const { data: leadersData = [] } = useQuery<LeaderItem[]>({
    queryKey: ['public-leaders'],
    queryFn: async () => {
      const response = await api.get('/public/leaders');
      return response.data;
    },
  });

  const { data, isLoading } = useQuery<HomeData>({
    queryKey: ['home-data'],
    queryFn: async () => {
      const response = await api.get('/public/home');
      return response.data;
    },
  });

  const { data: testimonials = [] } = useQuery<TestimonialItem[]>({
    queryKey: ['public-testimonials'],
    queryFn: async () => {
      const response = await api.get('/public/testimonials');
      return response.data;
    },
  });

  const banners = useMemo(() => data?.banners ?? [], [data?.banners]);
  const posts: Post[] = useMemo(() => data?.latest_posts ?? [], [data?.latest_posts]);
  const agendas: Agenda[] = useMemo(() => data?.agendas ?? [], [data?.agendas]);
  const announcements: Announcement[] = useMemo(() => data?.announcements ?? [], [data?.announcements]);
  const video = data?.featured_video;
  const gallery = useMemo(() => data?.gallery ?? [], [data?.gallery]);
  const facilities = useMemo(() => data?.facilities ?? [], [data?.facilities]);

  useEffect(() => {
    if (banners.length > 1) {
      const timer = setInterval(() => {
        setCurrentSlide((prev) => (prev + 1) % banners.length);
      }, 7000);
      return () => clearInterval(timer);
    }
  }, [banners.length]);

  const activeBanner = banners[currentSlide] || banners[0];

  const agendaByDate = useMemo(() => {
    const map = new Map<string, Agenda[]>();
    agendas.forEach((ag) => {
      if (!ag.event_date) return;
      const d = new Date(ag.event_date);
      if (Number.isNaN(d.getTime())) return;
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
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

  // Build Masehi calendar grid with Hijri sub-dates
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

  // Build Hijriah calendar grid with Gregorian sub-dates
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

  // Compute secondary subtitle for month header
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
    const g = parseIsoDate(todayIso);
    const h = gregorianToHijri(todayIso, taqwim);
    setManualSelectedIso(null);
    setCalendarYear(g.year);
    setCalendarMonth(g.month0);
    setHijriViewOverride({ year: h.year, month: h.month });
  };

  const handlePrevMonth = () => {
    if (calendarMode === 'masehi') {
      const nextM = calendarMonth === 0 ? 11 : calendarMonth - 1;
      const nextY = calendarMonth === 0 ? calendarYear - 1 : calendarYear;
      setCalendarMonth(nextM);
      setCalendarYear(nextY);
      const t = parseIsoDate(todayIso);
      if (t.year === nextY && t.month0 === nextM) {
        setManualSelectedIso(null);
      } else {
        setManualSelectedIso(toIsoDate(nextY, nextM, 1));
      }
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
      if (t.year === nextY && t.month0 === nextM) {
        setManualSelectedIso(null);
      } else {
        setManualSelectedIso(toIsoDate(nextY, nextM, 1));
      }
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

  const selectedHijri = useMemo(
    () => gregorianToHijri(selectedIso, taqwim),
    [selectedIso, taqwim]
  );

  const selectedHariBesar = hariBesarMap.get(`${selectedHijri.month}-${selectedHijri.day}`);

  const displayedAgendas = useMemo(() => {
    if (agendaByDate.has(selectedIso)) {
      return agendaByDate.get(selectedIso)!;
    }
    return agendas.slice(0, 3);
  }, [selectedIso, agendaByDate, agendas]);

  const contactAddress =
    settings?.site_address && !SEEDED_PLACEHOLDER_ADDRESSES.includes(settings.site_address)
      ? settings.site_address
      : 'Jl. Raya Palengaan KM. 11';
  const contactPhone =
    settings?.contact_phone && !SEEDED_PLACEHOLDER_PHONES.includes(settings.contact_phone)
      ? settings.contact_phone
      : '+6281232060353';
  const contactEmail =
    settings?.contact_email && !SEEDED_PLACEHOLDER_EMAILS.includes(settings.contact_email)
      ? settings.contact_email
      : 'mediapanyeppen@gmail.com';

  const activeLeader = useMemo(() => {
    if (!leadersData.length) return null;
    return [...leadersData].sort((a, b) => {
      if (b.sort_order !== a.sort_order) return b.sort_order - a.sort_order;
      return b.id - a.id;
    })[0];
  }, [leadersData]);

  const organizationSchema = {
    '@context': 'https://schema.org',
    '@type': 'EducationalOrganization',
    name: settings?.site_name || 'PP. Miftahul Ulum Panyeppen',
    description:
      settings?.site_description ||
      'Portal Resmi PP. Miftahul Ulum Panyeppen — Otak Amerika Berhati Ka’bah.',
    url: window.location.origin,
    logo: settings?.site_logo ? getImageUrl(settings.site_logo) : undefined,
    address: {
      '@type': 'PostalAddress',
      streetAddress: contactAddress,
      addressLocality: 'Pamekasan',
      addressRegion: 'Jawa Timur',
      addressCountry: 'ID',
    },
  };

  if (isLoading) {
    return (
      <div className="bg-surface-canvas min-h-screen">
        <div className="max-w-[1200px] mx-auto px-md sm:px-xl pt-2xl pb-lg text-center space-y-md">
          <Skeleton width="120px" height="28px" className="mx-auto rounded-full" />
          <Skeleton width="82%" height="56px" className="mx-auto rounded-2xl" />
          <Skeleton width="58%" height="24px" className="mx-auto rounded-xl" />
          <div className="flex justify-center gap-md pt-sm">
            <Skeleton width="144px" height="44px" className="rounded-full" />
            <Skeleton width="144px" height="44px" className="rounded-full" />
          </div>
          <Skeleton height="420px" className="mt-xl rounded-2xl" />
        </div>
      </div>
    );
  }

  const statItems = [
    {
      val: settings?.stats_santri || (data?.stats?.santri && data.stats.santri !== '3.275' ? data.stats.santri : '1.589'),
      label: 'Santri Aktif',
      desc: 'Putra & Putri',
      icon: Users,
    },
    {
      val: settings?.stats_asatidz || (data?.stats?.asatidz && data.stats.asatidz !== '214' ? data.stats.asatidz : '120'),
      label: 'Asatidz',
      desc: 'Tenaga Pendidik',
      icon: GraduationCap,
    },
    {
      val: settings?.stats_alumni || data?.stats?.alumni || '12.4k',
      label: 'Alumni',
      desc: 'Tersebar Global',
      icon: Globe,
    },
    {
      val: settings?.stats_institusi || (data?.stats?.institusi && data.stats.institusi !== '6' ? data.stats.institusi : '5'),
      label: 'Institusi',
      desc: 'Unit Pendidikan',
      icon: Building2,
    },
  ];

  const isSeededBanner = activeBanner?.title && SEEDED_BANNER_TITLES.includes(activeBanner.title);
  const heroTitle =
    activeBanner?.title && !isSeededBanner
      ? activeBanner.title
      : 'PONDOK PESANTREN MIFTAHUL ULUM PANYEPPEN';
  const heroSubtitle =
    activeBanner?.subtitle && !isSeededBanner
      ? activeBanner.subtitle
      : 'Kami menerapkan sistem smart-campus dan pengelolaan lingkungan yang asri demi kenyamanan santri.';

  const rawVideoUrl = video?.youtube_url || video?.video_url || '';
  const rawVideoId = getYouTubeID(rawVideoUrl);
  const videoId = rawVideoId && rawVideoId !== 'dQw4w9WgXcQ' ? rawVideoId : null;
  const videoUrl = rawVideoId === 'dQw4w9WgXcQ' ? '' : rawVideoUrl;

  return (
    <div className="bg-surface-canvas w-full">
      <SEO
        title="Beranda"
        description={
          settings?.site_description ||
          'Portal Resmi PP. Miftahul Ulum Panyeppen — Otak Amerika Berhati Ka’bah.'
        }
        structuredData={organizationSchema}
      />

      {/* 2. Hero Section (Apple-style Editorial Framing + Text Masking + Parallax) */}
      <section id="beranda" className="bg-surface-canvas pt-xl sm:pt-2xl lg:pt-3xl pb-md">
        <div className="max-w-[1200px] mx-auto px-md sm:px-xl">
          <div className="max-w-[820px] mx-auto text-center flex flex-col items-center gap-md sm:gap-lg">
            {/* Eyebrow Badge */}
            <TextMaskReveal immediate delay={0}>
              <span
                role="status"
                className="inline-flex items-center gap-xs rounded-full bg-primary-tint border border-primary-border text-on-primary-tint px-md py-xs font-label text-[13px] font-medium"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" aria-hidden="true" />
                <span>Info Terkini</span>
              </span>
            </TextMaskReveal>

            {/* Masked Display Headline */}
            <TextMaskReveal immediate delay={80}>
              <h1 className="font-display text-[32px] leading-[38px] tracking-[-0.03em] sm:text-[44px] sm:leading-[50px] lg:text-[56px] lg:leading-[62px] font-semibold text-on-surface text-balance">
                {heroTitle}
              </h1>
            </TextMaskReveal>

            {/* Masked Subtitle */}
            <TextMaskReveal immediate delay={160}>
              <p className="font-body text-[15px] leading-[23px] sm:text-[18px] sm:leading-[28px] tracking-[-0.005em] text-on-surface-muted text-pretty max-w-[580px]">
                {heroSubtitle}
              </p>
            </TextMaskReveal>

            {/* Balanced Pill CTAs */}
            <TextMaskReveal immediate delay={220}>
              <div className="flex flex-wrap items-center justify-center gap-sm sm:gap-md pt-xs">
                {activeBanner?.link_url ? (
                  <Link
                    to={activeBanner.link_url}
                    className="inline-flex items-center justify-center rounded-full bg-primary text-on-primary px-xl py-2.5 sm:py-3 font-label text-[14px] font-medium hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 transition-all duration-150 active:scale-[0.98]"
                  >
                    Selengkapnya
                  </Link>
                ) : (
                  <Link
                    to="/publikasi"
                    className="inline-flex items-center justify-center rounded-full bg-primary text-on-primary px-xl py-2.5 sm:py-3 font-label text-[14px] font-medium hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 transition-all duration-150 active:scale-[0.98]"
                  >
                    Selengkapnya
                  </Link>
                )}

                <Link
                  to="/profil"
                  className="inline-flex items-center justify-center rounded-full bg-surface text-on-surface border border-outline px-xl py-2.5 sm:py-3 font-label text-[14px] font-medium hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20 transition-all duration-150 active:scale-[0.98]"
                >
                  Profil Kami
                </Link>
              </div>
            </TextMaskReveal>
          </div>

          {/* Rounded Full-Width Editorial Photographic Frame */}
          <div className="mt-xl sm:mt-2xl rounded-2xl overflow-hidden border border-outline-subtle shadow-[0_24px_60px_-20px_rgba(29,29,31,0.12)] bg-surface-subtle relative group">
            <div className="relative w-full h-[260px] sm:h-[380px] lg:h-[460px]">
              <img
                src={
                  activeBanner?.image_path &&
                  !activeBanner.image_path.includes('photo-1541339907198') &&
                  !activeBanner.image_path.includes('photo-1523050335392')
                    ? getImageUrl(activeBanner.image_path)
                    : '/hero-panyeppen.jpg'
                }
                alt={activeBanner?.title || 'Lingkungan PP. Miftahul Ulum Panyeppen'}
                onError={(e) => {
                  const img = e.currentTarget;
                  if (!img.src.endsWith('/hero-panyeppen.jpg')) {
                    img.src = '/hero-panyeppen.jpg';
                  }
                }}
                className="w-full h-full object-cover object-center block"
              />
            </div>

            {banners.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => setCurrentSlide((prev) => (prev - 1 + banners.length) % banners.length)}
                  aria-label="Slide sebelumnya"
                  className="hidden sm:inline-flex items-center justify-center w-9 h-9 rounded-full bg-surface/85 backdrop-blur-md border border-outline-subtle text-on-surface absolute left-4 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-150 hover:bg-surface"
                >
                  <ChevronLeft className="w-4 h-4" strokeWidth={1.5} />
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentSlide((prev) => (prev + 1) % banners.length)}
                  aria-label="Slide berikutnya"
                  className="hidden sm:inline-flex items-center justify-center w-9 h-9 rounded-full bg-surface/85 backdrop-blur-md border border-outline-subtle text-on-surface absolute right-4 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-150 hover:bg-surface"
                >
                  <ChevronRight className="w-4 h-4" strokeWidth={1.5} />
                </button>
                <div className="absolute bottom-4 sm:bottom-14 right-4 sm:right-6 z-20 flex items-center gap-1.5 rounded-full bg-surface/85 backdrop-blur-md border border-outline-subtle px-2.5 py-1.5">
                  {banners.map((b, idx) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => setCurrentSlide(idx)}
                      aria-label={`Pilih slide ${idx + 1}`}
                      className={`h-1.5 rounded-full transition-all duration-200 ${
                        idx === currentSlide ? 'w-5 bg-primary' : 'w-1.5 bg-on-surface-muted/40 hover:bg-on-surface-muted'
                      }`}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </section>

      {/* 3. Floating Bento Statistics Strip */}
      <section aria-label="Statistik Pesantren" className="relative z-10 -mt-10 sm:-mt-14 lg:-mt-2xl px-md sm:px-xl">
        <BentoReveal className="max-w-[1040px] mx-auto">
          <BentoSpotlightCard className="rounded-xl bg-surface/90 backdrop-blur-xl border border-outline-subtle shadow-[0_20px_50px_-15px_rgba(29,29,31,0.08)] py-lg sm:py-xl px-md sm:px-lg">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-y-lg lg:gap-y-0 lg:divide-x divide-outline-subtle">
              {statItems.map((stat, idx) => {
                const Icon = stat.icon;
                return (
                  <div
                    key={idx}
                    className="flex flex-col items-center text-center px-sm sm:px-lg py-xs gap-sm"
                  >
                    <div className="w-10 h-10 rounded-full bg-primary-tint border border-primary-border flex items-center justify-center text-primary">
                      <Icon className="w-5 h-5" strokeWidth={1.5} aria-hidden="true" />
                    </div>
                    <div className="flex flex-col items-center gap-0.5">
                      <span className="font-stat text-[28px] leading-[34px] sm:text-[36px] sm:leading-[42px] tracking-[-0.03em] font-semibold text-on-surface tabular-nums">
                        <AnimatedCounter value={stat.val} />
                      </span>
                      <span className="font-label text-[13px] font-medium text-on-surface">{stat.label}</span>
                      <span className="font-label text-[12px] font-medium text-on-surface-muted">{stat.desc}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </BentoSpotlightCard>
        </BentoReveal>
      </section>

      {/* 4. Asymmetric Bento Grid: Pengumuman & Layanan + Kalender Agenda */}
      <section className="max-w-[1200px] mx-auto px-md sm:px-xl pt-2xl sm:pt-3xl pb-2xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-xl items-start">
          {/* Left Column (~66%): Pengumuman & Layanan */}
          <div className="lg:col-span-8 flex flex-col gap-lg">
            <BentoReveal className="flex items-end justify-between gap-md">
              <div className="flex flex-col gap-xs">
                <h2 className="font-headline text-[24px] sm:text-[28px] leading-[34px] tracking-[-0.02em] font-semibold text-on-surface">
                  Pengumuman &amp; Layanan
                </h2>
                <span className="font-label text-[12px] font-medium text-on-surface-muted">
                  Updates &amp; Quick Links
                </span>
              </div>

              <Link
                to="/pengumuman"
                className="inline-flex items-center gap-xs rounded-full text-primary px-md py-xs font-label text-[13px] sm:text-[14px] font-medium hover:bg-primary-tint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20 transition-colors duration-150 shrink-0"
              >
                <span>Lihat Semua</span>
                <ChevronRight className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
              </Link>
            </BentoReveal>

            <BentoReveal delay={80}>
              <BentoSpotlightCard className="rounded-xl bg-surface border border-outline-subtle shadow-[0_12px_40px_-12px_rgba(29,29,31,0.05)] divide-y divide-outline-subtle overflow-hidden">
                {announcements.length > 0 ? (
                  announcements.slice(0, 3).map((item, idx) => {
                    const thumbImg = posts[idx]?.cover_image_obj?.file_path
                      ? getImageUrl(posts[idx].cover_image_obj!.file_path)
                      : posts[idx]?.cover_image
                      ? getImageUrl(posts[idx].cover_image!)
                      : null;

                    return (
                      <Link
                        key={item.id}
                        to={`/pengumuman/${item.slug}`}
                        className="group flex flex-col sm:flex-row items-start sm:items-center gap-md sm:gap-lg p-md sm:p-lg hover:bg-surface-subtle/50 transition-colors duration-150"
                      >
                        {thumbImg ? (
                          <img
                            src={thumbImg}
                            alt={item.title}
                            loading="lazy"
                            className="w-full sm:w-32 h-36 sm:h-24 rounded-md object-cover shrink-0 bg-surface-subtle transition-transform duration-500 group-hover:scale-[1.03]"
                          />
                        ) : (
                          <EditorialCover
                            compact
                            variant={idx}
                            className="w-full sm:w-32 h-24 rounded-md shrink-0"
                          />
                        )}

                        <div className="flex flex-col gap-xs flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-sm">
                            <span className="inline-flex items-center rounded-full bg-surface-subtle text-on-surface-muted px-sm py-0.5 font-label text-[12px] font-medium tabular-nums">
                              {formatDateID(item.created_at) || 'Terbaru'}
                            </span>
                            <span
                              className={`font-label text-[12px] font-medium ${
                                item.priority === 'high' ? 'text-champagne-gold' : 'text-primary'
                              }`}
                            >
                              {item.priority === 'high' ? 'Prioritas' : 'Informasi'}
                            </span>
                          </div>
                          <h3 className="font-title text-[16px] sm:text-[17px] leading-[24px] tracking-[-0.01em] font-semibold text-on-surface group-hover:text-primary transition-colors duration-150">
                            {item.title}
                          </h3>
                          <p className="font-body text-[13px] leading-[19px] text-on-surface-muted line-clamp-2">
                            {stripHtml(item.content) || 'Klik untuk membaca rincian informasi resmi pesantren.'}
                          </p>
                        </div>

                        <ChevronRight
                          className="hidden sm:block w-4 h-4 text-on-surface-muted group-hover:text-primary group-hover:translate-x-0.5 shrink-0 transition-all duration-150"
                          strokeWidth={1.5}
                          aria-hidden="true"
                        />
                      </Link>
                    );
                  })
                ) : (
                  <div className="p-xl text-center text-on-surface-muted font-body text-[14px]">
                    Belum ada pengumuman terbaru saat ini.
                  </div>
                )}
              </BentoSpotlightCard>
            </BentoReveal>
          </div>

          {/* Right Column (~34%): Interactive Sticky Apple Calendar Widget */}
          <div className="lg:col-span-4 lg:sticky lg:top-24 flex flex-col gap-lg">
            <BentoReveal className="flex flex-col gap-xs">
              <h2 className="font-headline text-[24px] sm:text-[28px] leading-[34px] tracking-[-0.02em] font-semibold text-on-surface">
                Kalender Agenda
              </h2>
              <span className="font-label text-[12px] font-medium text-on-surface-muted">
                Jadwal Kegiatan Santri
              </span>
            </BentoReveal>

            <BentoReveal delay={120}>
              <article className="rounded-xl bg-surface border border-outline-subtle p-lg shadow-[0_12px_40px_-12px_rgba(29,29,31,0.06)] flex flex-col gap-md">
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

                  {selectedIso !== todayIso && (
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
                        <span className="font-label text-[12px] text-on-surface-muted">
                          {calendarSubtitle}
                        </span>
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

                  <div className="grid grid-cols-7 text-center gap-y-1 tabular-nums">
                    {activeCells.map((cell, idx) => {
                      const isToday = cell.iso === todayIso;
                      const isSelected = cell.iso === selectedIso;
                      const hasEvent = agendaByDate.has(cell.iso);
                      const hasHariBesar =
                        calendarMode === 'hijriah'
                          ? hariBesarMap.has(`${cell.hijriMonth}-${cell.primaryDay}`)
                          : hariBesarMap.has(`${cell.hijriMonth}-${cell.secondaryDay}`);

                      const primaryLabel =
                        calendarMode === 'hijriah' ? toArabicIndic(cell.primaryDay) : cell.primaryDay;
                      const secondaryLabel =
                        calendarMode === 'masehi' ? toArabicIndic(cell.secondaryDay) : cell.secondaryDay;

                      return (
                        <button
                          key={`${cell.iso}-${idx}`}
                          type="button"
                          onClick={() => {
                            if (cell.iso === todayIso) {
                              handleSelectToday();
                              return;
                            }
                            setManualSelectedIso(cell.iso);
                            if (!cell.inMonth) {
                              if (calendarMode === 'masehi') {
                                const g = parseIsoDate(cell.iso);
                                setCalendarYear(g.year);
                                setCalendarMonth(g.month0);
                              } else {
                                setHijriViewOverride({ year: cell.hijriYear, month: cell.hijriMonth });
                              }
                            }
                          }}
                          className="flex flex-col items-center justify-center py-0.5 focus-visible:outline-none"
                        >
                          <span
                            className={`w-9 h-9 rounded-full flex flex-col items-center justify-center leading-none transition-colors duration-150 ${
                              !cell.inMonth
                                ? 'text-on-surface-muted/45 hover:bg-surface-subtle/60'
                                : isToday
                                ? 'bg-primary text-on-primary font-medium'
                                : isSelected
                                ? 'bg-primary-tint text-primary border border-primary-border font-medium'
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
                          </span>
                          <span
                            className={`w-1 h-1 rounded-full mt-0.5 ${
                              hasEvent
                                ? 'bg-primary'
                                : hasHariBesar
                                ? 'bg-champagne-gold'
                                : 'bg-transparent'
                            }`}
                            aria-hidden="true"
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Selected Date Summary + Upcoming / Selected Events List */}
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
                        <span className="font-label text-[11px] font-medium text-warning">
                          {selectedHariBesar}
                        </span>
                      </div>
                    )}
                  </div>

                  {displayedAgendas.length > 0 ? (
                    displayedAgendas.map((item, idx) => {
                      const agIso = item.event_date ? item.event_date.slice(0, 10) : '';
                      const agHijri = agIso ? gregorianToHijri(agIso, taqwim) : null;
                      return (
                        <Link
                          key={item.id}
                          to={`/agenda/${item.slug}`}
                          className="flex items-start gap-sm group"
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full mt-2 shrink-0 ${
                              idx === 0 ? 'bg-primary' : 'bg-champagne-gold'
                            }`}
                            aria-hidden="true"
                          />
                          <div className="flex flex-col min-w-0">
                            <span className="font-label text-[13px] font-medium text-on-surface group-hover:text-primary transition-colors line-clamp-2">
                              {item.title}
                            </span>
                            <span className="font-label text-[12px] text-on-surface-muted tabular-nums">
                              {formatFullDateID(item.event_date)}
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
                    })
                  ) : (
                    <p className="font-body text-[13px] text-on-surface-muted">
                      Belum ada agenda terjadwal.
                    </p>
                  )}

                  <Link
                    to="/agenda"
                    className="inline-flex items-center gap-xs font-label text-[13px] font-medium text-primary hover:text-primary-hover w-fit pt-xs"
                  >
                    <span>Lihat Semua Agenda</span>
                    <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                  </Link>
                </div>
              </article>
            </BentoReveal>
          </div>
        </div>
      </section>

      {/* Sambutan Pengasuh (Editorial Split Bento Card when CMS leader exists) */}
      {activeLeader && (
        <section className="max-w-[1200px] mx-auto px-md sm:px-xl py-2xl border-t border-outline-subtle">
          <BentoReveal>
            <BentoSpotlightCard className="rounded-2xl bg-surface border border-outline-subtle shadow-[0_12px_40px_-12px_rgba(29,29,31,0.06)] overflow-hidden">
              <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
                <div className="lg:col-span-4 relative min-h-[280px] sm:min-h-[340px] bg-surface-subtle overflow-hidden">
                  <ParallaxFrame speed={0.08} scaleRange={0.03} className="w-full h-full">
                    <img
                      src={getImageUrl(activeLeader.photo)}
                      alt={activeLeader.name}
                      className="w-full h-full object-cover object-top"
                    />
                  </ParallaxFrame>
                </div>

                <div className="lg:col-span-8 p-lg sm:p-2xl flex flex-col justify-center gap-md">
                  <span className="inline-flex items-center gap-xs rounded-full bg-primary-tint border border-primary-border text-primary px-md py-xs font-label text-[12px] font-medium w-fit">
                    Sambutan Pengasuh
                  </span>
                  <h2 className="font-headline text-[24px] sm:text-[28px] leading-[34px] tracking-[-0.02em] font-semibold text-on-surface">
                    {activeLeader.name}
                  </h2>
                  <p className="font-body text-[15px] sm:text-[17px] leading-[26px] text-on-surface-muted text-pretty">
                    “
                    {activeLeader.message ||
                      'Pesantren bukan sekadar tempat menimba ilmu, melainkan kawah candradimuka bagi pembentukan karakter dan akhlak mulia demi kejayaan umat.'}
                    ”
                  </p>
                  <div className="pt-xs">
                    <Link
                      to="/profil"
                      className="inline-flex items-center gap-xs font-label text-[14px] font-medium text-primary hover:text-primary-hover group"
                    >
                      <span>Baca Profil Lengkap</span>
                      <ArrowRight
                        className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-1"
                        strokeWidth={1.5}
                      />
                    </Link>
                  </div>
                </div>
              </div>
            </BentoSpotlightCard>
          </BentoReveal>
        </section>
      )}

      {/* Fasilitas Pesantren (Bento Grid / Mobile Horizontal Snap) */}
      {facilities.length > 0 && (
        <section className="max-w-[1200px] mx-auto px-md sm:px-xl py-2xl border-t border-outline-subtle">
          <BentoReveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-md mb-xl">
            <div className="flex flex-col gap-xs">
              <span className="font-label text-[12px] font-medium text-primary">Sarana &amp; Prasarana</span>
              <h2 className="font-headline text-[24px] sm:text-[28px] leading-[34px] tracking-[-0.02em] font-semibold text-on-surface">
                Fasilitas Pesantren
              </h2>
            </div>
            <Link
              to="/fasilitas"
              className="inline-flex items-center gap-xs rounded-full text-primary px-md py-xs font-label text-[14px] font-medium hover:bg-primary-tint w-fit transition-colors"
            >
              <span>Semua Fasilitas</span>
              <ChevronRight className="w-4 h-4" strokeWidth={1.5} />
            </Link>
          </BentoReveal>

          <div className="flex overflow-x-auto sm:grid sm:grid-cols-2 lg:grid-cols-3 gap-lg pb-sm sm:pb-0 -mx-md px-md sm:mx-0 sm:px-0 snap-x snap-mandatory scrollbar-hide">
            {facilities.slice(0, 6).map((facility, i) => (
              <BentoReveal key={facility.id} delay={i * 70} className="min-w-[82%] sm:min-w-0 snap-center">
                <BentoSpotlightCard className="rounded-xl bg-surface border border-outline-subtle shadow-[0_12px_40px_-12px_rgba(29,29,31,0.05)] overflow-hidden flex flex-col h-full group">
                  <div className="h-48 bg-surface-subtle relative overflow-hidden">
                    {facility.image_url ? (
                      <img
                        src={facility.image_url}
                        alt={facility.title}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-primary/25">
                        <Building2 className="w-12 h-12" strokeWidth={1.25} />
                      </div>
                    )}
                  </div>
                  <div className="p-lg flex flex-col flex-1 justify-between gap-sm">
                    <div className="flex flex-col gap-xs">
                      <h3 className="font-title text-[17px] font-semibold text-on-surface group-hover:text-primary transition-colors">
                        {facility.title}
                      </h3>
                      <p className="font-body text-[13px] leading-[19px] text-on-surface-muted line-clamp-2">
                        {facility.description ||
                          'Fasilitas penunjang kegiatan belajar dan kenyamanan santri.'}
                      </p>
                    </div>
                    <Link
                      to="/fasilitas"
                      className="inline-flex items-center gap-xs font-label text-[13px] font-medium text-primary w-fit pt-xs"
                    >
                      <span>Lihat Detail</span>
                      <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                    </Link>
                  </div>
                </BentoSpotlightCard>
              </BentoReveal>
            ))}
          </div>
        </section>
      )}

      {/* 5. Warta Pesantren & Sinema Pesantren */}
      <section id="publikasi" className="max-w-[1200px] mx-auto px-md sm:px-xl py-2xl border-t border-outline-subtle">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-xl items-start">
          {/* Left Column (~66%): Warta Pesantren */}
          <div className="lg:col-span-8 flex flex-col gap-lg">
            <BentoReveal className="flex items-end justify-between gap-md">
              <div className="flex flex-col gap-xs">
                <h2 className="font-headline text-[24px] sm:text-[28px] leading-[34px] tracking-[-0.02em] font-semibold text-on-surface">
                  Warta Pesantren
                </h2>
                <span className="font-label text-[12px] font-medium text-on-surface-muted">
                  Insight &amp; Achievement
                </span>
              </div>

              <Link
                to="/publikasi"
                className="inline-flex items-center gap-xs rounded-full text-primary px-md py-xs font-label text-[13px] sm:text-[14px] font-medium hover:bg-primary-tint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20 transition-colors duration-150 shrink-0"
              >
                <span>Lihat Semua Berita</span>
                <ChevronRight className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
              </Link>
            </BentoReveal>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-lg items-stretch">
              {posts.slice(0, 2).map((post, idx) => {
                const coverUrl = post.cover_image_obj
                  ? getImageUrl(post.cover_image_obj.file_path)
                  : post.cover_image
                  ? getImageUrl(post.cover_image)
                  : null;

                return (
                  <BentoReveal key={post.id} delay={idx * 80} className="h-full">
                    <BentoSpotlightCard className="h-full rounded-xl bg-surface border border-outline-subtle shadow-[0_12px_40px_-12px_rgba(29,29,31,0.05)] overflow-hidden">
                      <Link
                        to={`/berita/${post.slug}`}
                        className="group flex flex-col h-full hover:bg-surface-subtle/30 transition-colors duration-150"
                      >
                        <div className="relative overflow-hidden bg-surface-subtle h-48">
                          {coverUrl ? (
                            <img
                              src={coverUrl}
                              alt={post.title}
                              loading="lazy"
                              className="w-full h-full object-cover block"
                            />
                          ) : (
                            <EditorialCover
                              title={post.category?.name || 'Warta Pesantren'}
                              variant={idx}
                            />
                          )}
                          <span className="absolute top-md left-md inline-flex items-center rounded-full bg-surface/90 backdrop-blur-md border border-outline-subtle text-primary px-sm py-xs font-label text-[12px] font-medium">
                            {post.category?.name || 'News Pesantren'}
                          </span>
                        </div>
                        <div className="p-lg flex flex-col flex-1 justify-between gap-md">
                          <div className="flex flex-col gap-xs">
                            <div className="flex items-center gap-xs text-on-surface-muted">
                              <CalendarIcon className="w-3.5 h-3.5" strokeWidth={1.5} aria-hidden="true" />
                              <span className="font-label text-[12px] tabular-nums">
                                {formatDateID(post.published_at || post.created_at)}
                              </span>
                            </div>
                            <h3 className="font-title text-[17px] leading-[24px] tracking-[-0.01em] font-semibold text-on-surface group-hover:text-primary transition-colors duration-150 line-clamp-2">
                              {post.title}
                            </h3>
                          </div>
                          <span className="inline-flex items-center gap-xs font-label text-[13px] font-medium text-primary">
                            <span>Baca Selengkapnya</span>
                            <ArrowRight
                              className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-1"
                              strokeWidth={1.5}
                              aria-hidden="true"
                            />
                          </span>
                        </div>
                      </Link>
                    </BentoSpotlightCard>
                  </BentoReveal>
                );
              })}
            </div>
          </div>

          {/* Right Column (~34%): Sinema Pesantren */}
          <div className="lg:col-span-4 lg:sticky lg:top-24 flex flex-col gap-lg">
            <BentoReveal className="flex flex-col gap-xs">
              <h2 className="font-headline text-[24px] sm:text-[28px] leading-[34px] tracking-[-0.02em] font-semibold text-on-surface">
                Sinema Pesantren
              </h2>
              <span className="font-label text-[12px] font-medium text-on-surface-muted">
                Video &amp; Dokumentasi
              </span>
            </BentoReveal>

            <BentoReveal delay={120}>
              <article className="rounded-xl bg-surface border border-outline-subtle p-lg shadow-[0_12px_40px_-12px_rgba(29,29,31,0.06)] flex flex-col gap-md">
                <div className="relative rounded-md overflow-hidden bg-surface-subtle h-44 group">
                  {videoId ? (
                    <img
                      src={`https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`}
                      alt={video?.title || 'Sinema Pesantren'}
                      loading="lazy"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = `https://img.youtube.com/vi/${videoId}/mqdefault.jpg`;
                      }}
                      className="w-full h-full object-cover block transition-transform duration-700 group-hover:scale-105"
                    />
                  ) : (
                    <img
                      src="/hero-panyeppen.jpg"
                      alt={video?.title || 'Sinema Pesantren'}
                      loading="lazy"
                      className="w-full h-full object-cover block"
                    />
                  )}

                  {videoUrl && (
                    <button
                      type="button"
                      onClick={() => setActiveVideoUrl(videoId ? `https://www.youtube.com/embed/${videoId}?autoplay=1` : videoUrl)}
                      aria-label={`Putar video ${video?.title || 'Sinema Pesantren'}`}
                      className="absolute inset-0 m-auto w-12 h-12 rounded-full bg-surface/90 backdrop-blur-md border border-outline-subtle text-primary flex items-center justify-center shadow-[0_8px_24px_-4px_rgba(29,29,31,0.18)] hover:bg-surface hover:scale-105 active:scale-95 transition-all duration-150"
                    >
                      <Play className="w-5 h-5 ml-0.5" strokeWidth={1.5} aria-hidden="true" />
                    </button>
                  )}
                </div>

                <div className="flex flex-col gap-xs">
                  <h3 className="font-title text-[17px] font-semibold text-on-surface">
                    {video?.title || 'Dokumentasi Video Pesantren'}
                  </h3>
                  <p className="font-body text-[13px] leading-[19px] text-on-surface-muted text-pretty">
                    {video?.description || 'Cuplikan kegiatan dan kajian resmi PP. Miftahul Ulum Panyeppen.'}
                  </p>
                </div>

                <div className="pt-sm border-t border-outline-subtle flex items-center justify-between">
                  <div className="flex items-center gap-xs">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" aria-hidden="true" />
                    <span className="font-label text-[12px] font-medium text-on-surface-muted">
                      Live Updates
                    </span>
                  </div>
                  {videoUrl && (
                    <a
                      href={videoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="font-label text-[12px] font-medium text-primary hover:text-primary-hover"
                    >
                      Buka YouTube
                    </a>
                  )}
                </div>
              </article>
            </BentoReveal>
          </div>
        </div>
      </section>

      {/* Suara Alumni (Editorial Testimonials Bento if available) */}
      {testimonials.length > 0 && (
        <section className="bg-surface-subtle/70 border-t border-outline-subtle py-2xl">
          <div className="max-w-[1200px] mx-auto px-md sm:px-xl">
            <BentoReveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-md mb-xl">
              <div className="flex flex-col gap-xs">
                <span className="font-label text-[12px] font-medium text-champagne-gold">Suara Alumni</span>
                <h2 className="font-headline text-[24px] sm:text-[28px] leading-[34px] tracking-[-0.02em] font-semibold text-on-surface">
                  Jejak Alumni Panyeppen
                </h2>
              </div>
            </BentoReveal>

            <div className="flex overflow-x-auto md:grid md:grid-cols-3 gap-lg pb-sm md:pb-0 -mx-md px-md md:mx-0 md:px-0 snap-x snap-mandatory scrollbar-hide">
              {testimonials.slice(0, 3).map((item, idx) => (
                <BentoReveal key={item.id} delay={idx * 80} className="min-w-[84%] md:min-w-0 snap-center">
                  <BentoSpotlightCard className="h-full rounded-xl bg-surface border border-outline-subtle p-lg shadow-[0_12px_40px_-12px_rgba(29,29,31,0.05)] flex flex-col justify-between gap-lg">
                    <div className="flex flex-col gap-sm">
                      <Quote className="w-5 h-5 text-champagne-gold" strokeWidth={1.5} aria-hidden="true" />
                      <p className="font-body text-[14px] leading-[22px] text-on-surface-muted text-pretty">
                        “{item.content}”
                      </p>
                    </div>
                    <div className="pt-md border-t border-outline-subtle flex items-center gap-sm">
                      <div className="w-10 h-10 rounded-full bg-surface-subtle border border-outline-subtle overflow-hidden shrink-0 flex items-center justify-center text-on-surface-muted">
                        {item.avatar ? (
                          <img src={getImageUrl(item.avatar)} alt={item.name} className="w-full h-full object-cover" />
                        ) : (
                          <User className="w-4 h-4" strokeWidth={1.5} />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="font-title text-[14px] font-semibold text-on-surface truncate">
                          {item.name}
                        </div>
                        <div className="font-label text-[12px] text-on-surface-muted tabular-nums">
                          Mondok: {item.tahun_mondok}
                        </div>
                      </div>
                    </div>
                  </BentoSpotlightCard>
                </BentoReveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 6. Lensa Pesantren (Responsive Bento Gallery) */}
      <section id="galeri" className="max-w-[1200px] mx-auto px-md sm:px-xl py-2xl border-t border-outline-subtle">
        <BentoReveal className="text-center flex flex-col items-center gap-xs mb-xl">
          <h2 className="font-headline text-[28px] leading-[34px] md:text-[36px] md:leading-[42px] tracking-[-0.025em] font-semibold text-on-surface">
            Lensa Pesantren
          </h2>
          <span className="font-label text-[12px] font-medium text-on-surface-muted">
            Capture The Essence &amp; Vision
          </span>
        </BentoReveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-lg">
          {gallery.length > 0
            ? gallery.slice(0, 3).map((item, idx) => (
                <BentoReveal key={item.id} delay={idx * 70}>
                  <Link
                    to="/galeri"
                    className="group block rounded-xl overflow-hidden border border-outline-subtle bg-surface shadow-[0_12px_40px_-12px_rgba(29,29,31,0.05)] relative"
                  >
                    <img
                      src={getImageUrl(item.file_path)}
                      alt={item.alt_text || item.filename || 'Lensa Pesantren'}
                      loading="lazy"
                      onError={(e) => {
                        const img = e.currentTarget;
                        if (!img.src.endsWith('/hero-panyeppen.jpg')) {
                          img.src = '/hero-panyeppen.jpg';
                        }
                      }}
                      className="w-full h-60 object-cover block"
                    />
                  </Link>
                </BentoReveal>
              ))
            : banners.slice(0, 3).map((banner, idx) => (
                <BentoReveal key={banner.id} delay={idx * 70}>
                  <Link
                    to="/galeri"
                    className="group block rounded-xl overflow-hidden border border-outline-subtle bg-surface shadow-[0_12px_40px_-12px_rgba(29,29,31,0.05)]"
                  >
                    {banner.image_path ? (
                      <img
                        src={getImageUrl(banner.image_path)}
                        alt={banner.title || 'Lensa Pesantren'}
                        loading="lazy"
                        className="w-full h-60 object-cover block transition-transform duration-700 group-hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-60 bg-surface-subtle flex items-center justify-center text-on-surface-muted/40">
                        <ImageIcon className="w-10 h-10" strokeWidth={1.25} />
                      </div>
                    )}
                  </Link>
                </BentoReveal>
              ))}
        </div>

        <BentoReveal className="mt-xl flex justify-center">
          <Link
            to="/galeri"
            className="inline-flex items-center gap-xs rounded-full bg-primary text-on-primary px-xl py-2.5 sm:py-3 font-label text-[14px] font-medium hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 transition-all duration-150 active:scale-[0.98]"
          >
            <span>Galeri Lengkap</span>
            <ArrowRight className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
          </Link>
        </BentoReveal>
      </section>

      {/* 7. Lokasi Kami & Hubungi Kami */}
      <section id="kontak" className="max-w-[1200px] mx-auto px-md sm:px-xl py-2xl border-t border-outline-subtle">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-xl items-start">
          {/* Left: Lokasi Kami */}
          <div className="lg:col-span-7 flex flex-col gap-lg">
            <BentoReveal className="flex flex-col gap-xs">
              <h2 className="font-headline text-[24px] sm:text-[28px] leading-[34px] tracking-[-0.02em] font-semibold text-on-surface">
                Lokasi Kami
              </h2>
              <span className="font-label text-[12px] font-medium text-on-surface-muted">
                Kunjungi &amp; Silaturahmi
              </span>
            </BentoReveal>

            <BentoReveal delay={80}>
              <div className="relative rounded-xl overflow-hidden border border-outline-subtle bg-surface shadow-[0_12px_40px_-12px_rgba(29,29,31,0.06)]">
                {settings?.site_google_maps ? (
                  <div
                    className="w-full h-[280px] sm:h-[340px] [&>iframe]:w-full [&>iframe]:h-full [&>iframe]:border-0"
                    dangerouslySetInnerHTML={{ __html: settings.site_google_maps }}
                  />
                ) : (
                  <img
                    src="/panyeppen-map.png"
                    alt="Peta lokasi Pondok Pesantren Miftahul Ulum Panyeppen di Palengaan, Pamekasan"
                    loading="lazy"
                    className="w-full h-[260px] sm:h-[340px] object-cover block"
                  />
                )}
                <div className="p-lg bg-surface/90 backdrop-blur-xl border-t border-outline-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-md">
                  <div className="flex flex-col gap-xs">
                    <h3 className="font-title text-[17px] leading-[24px] tracking-[-0.01em] font-semibold text-on-surface">
                      Pon Pes Miftahul Ulum Panyeppen
                    </h3>
                    <p className="font-body text-[13px] leading-[19px] text-on-surface-muted">
                      Palengaan, Potoan Laok, Pamekasan, Jawa Timur 69362
                    </p>
                  </div>
                  <a
                    href={`https://maps.google.com/?q=${encodeURIComponent(
                      'Pondok Pesantren Miftahul Ulum Panyeppen Palengaan Pamekasan'
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-xs rounded-full bg-surface-subtle border border-outline text-on-surface px-md py-xs font-label text-[13px] font-medium hover:bg-primary-tint hover:border-primary-border hover:text-primary shrink-0 w-fit transition-colors duration-150"
                  >
                    <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.5} aria-hidden="true" />
                    <span>Buka di Maps</span>
                  </a>
                </div>
              </div>
            </BentoReveal>
          </div>

          {/* Right: Hubungi Kami */}
          <div className="lg:col-span-5 flex flex-col gap-lg">
            <BentoReveal className="flex flex-col gap-xs">
              <h2 className="font-headline text-[24px] sm:text-[28px] leading-[34px] tracking-[-0.02em] font-semibold text-on-surface">
                Hubungi Kami
              </h2>
              <span className="font-label text-[12px] font-medium text-on-surface-muted">
                Layanan &amp; Informasi
              </span>
            </BentoReveal>

            <div className="flex flex-col gap-md">
              <BentoReveal delay={60}>
                <BentoSpotlightCard className="rounded-xl bg-surface border border-outline-subtle p-lg shadow-[0_8px_24px_-12px_rgba(29,29,31,0.05)] flex items-center gap-md">
                  <div className="w-10 h-10 rounded-full bg-primary-tint border border-primary-border flex items-center justify-center text-primary shrink-0">
                    <MapPin className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="font-label text-[12px] text-on-surface-muted">Alamat Pusat</span>
                    <span className="font-title text-[16px] font-semibold text-on-surface">
                      {contactAddress}
                    </span>
                  </div>
                </BentoSpotlightCard>
              </BentoReveal>

              <BentoReveal delay={120}>
                <BentoSpotlightCard className="rounded-xl bg-surface border border-outline-subtle p-lg shadow-[0_8px_24px_-12px_rgba(29,29,31,0.05)] flex items-center gap-md">
                  <div className="w-10 h-10 rounded-full bg-primary-tint border border-primary-border flex items-center justify-center text-primary shrink-0">
                    <Phone className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="font-label text-[12px] text-on-surface-muted">Telepon / WhatsApp</span>
                    <span className="font-title text-[16px] font-semibold text-on-surface tabular-nums">
                      {contactPhone}
                    </span>
                  </div>
                </BentoSpotlightCard>
              </BentoReveal>

              <BentoReveal delay={180}>
                <BentoSpotlightCard className="rounded-xl bg-surface border border-outline-subtle p-lg shadow-[0_8px_24px_-12px_rgba(29,29,31,0.05)] flex items-center gap-md">
                  <div className="w-10 h-10 rounded-full bg-primary-tint border border-primary-border flex items-center justify-center text-primary shrink-0">
                    <Mail className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="font-label text-[12px] text-on-surface-muted">Email Resmi</span>
                    <span className="font-title text-[16px] font-semibold text-on-surface truncate">
                      {contactEmail}
                    </span>
                  </div>
                </BentoSpotlightCard>
              </BentoReveal>

              <BentoReveal delay={220}>
                <Link
                  to="/kontak"
                  className="mt-xs w-full sm:w-auto inline-flex items-center justify-center gap-xs rounded-full bg-primary text-on-primary px-xl py-3 font-label text-[14px] font-medium hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 transition-all duration-150 active:scale-[0.98]"
                >
                  <span>Kirim Pesan Sekarang</span>
                  <ArrowRight className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
                </Link>
              </BentoReveal>
            </div>
          </div>
        </div>
      </section>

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
