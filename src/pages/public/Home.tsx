import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Award,
  BookOpen,
  Building2,
  Calendar as CalendarIcon,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  Globe,
  GraduationCap,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Play,
  Send,
  Star,
  User,
  Users,
  X,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import api from '../../lib/api';
import { useSettingsStore } from '../../store/settingsStore';
import { getImageUrl } from '../../lib/utils';
import {
  DEFAULT_PHILOSOPHY_SECTION,
  DEFAULT_QUICK_SECTION,
  DEFAULT_RECOGNITION_SECTION,
  DEFAULT_WHY_SECTION,
  getHomeIcon,
  parsePhilosophyCards,
  parseQuickLinks,
} from '../../lib/homeDefaults';
import SEO from '../../components/SEO';
import Skeleton from '../../components/ui/Skeleton';
import EditorialCover from '../../components/ui/EditorialCover';
import DualAgendaCalendar from '../../components/ui/DualAgendaCalendar';
import {
  AnimatedCounter,
  BentoReveal,
  BentoSpotlightCard,
  CurtainReveal,
  ParallaxFrame,
  SplitTextReveal,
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
  const [shouldLoadAmbientVideo, setShouldLoadAmbientVideo] = useState(false);
  const heroRef = useRef<HTMLElement>(null);
  const heroVideoRef = useRef<HTMLVideoElement>(null);

  // Quick Contact Form state (synced directly to /api/public/contact)
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    subject: 'Informasi Pendaftaran',
    message: '',
  });
  const [isSendingContact, setIsSendingContact] = useState(false);
  const [contactSuccess, setContactSuccess] = useState(false);
  const [contactError, setContactError] = useState<string | null>(null);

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
  const recognitions = useMemo(() => data?.recognitions ?? [], [data?.recognitions]);

  useEffect(() => {
    if (banners.length > 1) {
      const timer = setInterval(() => {
        setCurrentSlide((prev) => (prev + 1) % banners.length);
      }, 5000);
      return () => clearInterval(timer);
    }
  }, [banners.length]);

  const activeBanner = banners[currentSlide] || banners[0];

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

  const ctaLabel =
    settings?.header_button_label && settings.header_button_label !== 'Portal Admin'
      ? settings.header_button_label
      : 'Daftar Sekarang';
  const ctaUrl = settings?.header_button_url || '/kontak';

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

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSendingContact(true);
    setContactError(null);
    setContactSuccess(false);
    try {
      await api.post('/public/contact', contactForm);
      setContactSuccess(true);
      setContactForm({ name: '', email: '', subject: 'Informasi Pendaftaran', message: '' });
    } catch (err: unknown) {
      const responseErr = err as { response?: { data?: { errors?: Record<string, string[]>; message?: string } } };
      const errors = responseErr?.response?.data?.errors;
      if (errors) {
        const firstError = Object.values(errors).flat()[0];
        setContactError(firstError || 'Gagal mengirim pesan.');
      } else {
        setContactError(responseErr?.response?.data?.message || 'Gagal mengirim pesan. Pastikan pesan minimal 10 karakter.');
      }
    } finally {
      setIsSendingContact(false);
    }
  };

  const rawVideoUrl = video?.youtube_url || video?.video_url || '';
  const rawVideoId = getYouTubeID(rawVideoUrl);
  const videoId = rawVideoId && rawVideoId !== 'dQw4w9WgXcQ' ? rawVideoId : null;
  const videoUrl = rawVideoId === 'dQw4w9WgXcQ' ? '' : rawVideoUrl;
  const isDirectVideoFile = Boolean(videoUrl && /\.(mp4|webm|ogg)(\?|$)/i.test(videoUrl));
  const ambientVideoSrc = isDirectVideoFile ? videoUrl : '/hero-ambient.mp4';
  const modalVideoEmbedUrl = videoId
    ? `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`
    : videoUrl;

  // Defer ambient MP4 video hydration after initial paint & respect data-saver/viewport visibility
  useEffect(() => {
    if (!ambientVideoSrc || typeof window === 'undefined') return;
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (conn?.saveData || reduced) return;

    const timer = window.setTimeout(() => setShouldLoadAmbientVideo(true), 600);
    return () => window.clearTimeout(timer);
  }, [ambientVideoSrc]);

  useEffect(() => {
    const el = heroRef.current;
    const vid = heroVideoRef.current;
    if (!el || !vid || !shouldLoadAmbientVideo) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          vid.play().catch(() => {});
        } else {
          vid.pause();
        }
      },
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [shouldLoadAmbientVideo]);

  if (isLoading) {
    return (
      <div className="bg-surface min-h-screen px-3 sm:px-6 pt-3 sm:pt-5 pb-2xl">
        <div className="rounded-[26px] sm:rounded-[36px] min-h-[640px] sm:min-h-[740px] lg:min-h-[calc(100vh-36px)] xl:min-h-[820px] bg-[#0B4F3C] flex flex-col items-center justify-center p-lg gap-md animate-pulse">
          <div className="w-40 h-4 rounded-full bg-white/15" />
          <div className="w-3/4 max-w-xl h-12 rounded-2xl bg-white/15" />
          <div className="w-1/2 max-w-md h-5 rounded-xl bg-white/10" />
        </div>
        <div className="max-w-[1260px] mx-auto px-md sm:px-xl pt-2xl grid grid-cols-1 md:grid-cols-3 gap-lg">
          <Skeleton height="320px" className="rounded-2xl" />
          <Skeleton height="320px" className="rounded-2xl" />
          <Skeleton height="320px" className="rounded-2xl" />
        </div>
      </div>
    );
  }

  const statItems = [
    {
      val: settings?.stats_santri || (data?.stats?.santri && data.stats.santri !== '3.275' ? data.stats.santri : '1.589'),
      label: 'Santri Aktif',
      desc: settings?.home_stat_santri_desc || DEFAULT_WHY_SECTION.santri_desc,
      icon: Users,
    },
    {
      val: settings?.stats_asatidz || (data?.stats?.asatidz && data.stats.asatidz !== '214' ? data.stats.asatidz : '120'),
      label: 'Asatidz',
      desc: settings?.home_stat_asatidz_desc || DEFAULT_WHY_SECTION.asatidz_desc,
      icon: GraduationCap,
    },
    {
      val: settings?.stats_alumni || data?.stats?.alumni || '12.4k',
      label: 'Alumni',
      desc: settings?.home_stat_alumni_desc || DEFAULT_WHY_SECTION.alumni_desc,
      icon: Globe,
    },
    {
      val: settings?.stats_institusi || (data?.stats?.institusi && data.stats.institusi !== '6' ? data.stats.institusi : '5'),
      label: 'Institusi',
      desc: settings?.home_stat_institusi_desc || DEFAULT_WHY_SECTION.institusi_desc,
      icon: Building2,
    },
  ];

  const whyEyebrow = settings?.home_why_eyebrow || DEFAULT_WHY_SECTION.eyebrow;
  const whyTitle = settings?.home_why_title || DEFAULT_WHY_SECTION.title;
  const whySubtitle = settings?.home_why_subtitle || DEFAULT_WHY_SECTION.subtitle;

  const isSeededBanner = activeBanner?.title && SEEDED_BANNER_TITLES.includes(activeBanner.title);
  const heroTitle =
    activeBanner?.title && !isSeededBanner
      ? activeBanner.title
      : 'PONDOK PESANTREN MIFTAHUL ULUM PANYEPPEN';
  const heroSubtitle =
    activeBanner?.subtitle && !isSeededBanner
      ? activeBanner.subtitle
      : 'Memadukan kedalaman tradisi kitab klasik (turats) dengan tata kelola smart-campus dan lingkungan yang asri.';

  const heroImageUrl =
    activeBanner?.image_path &&
    !activeBanner.image_path.includes('photo-1541339907198') &&
    !activeBanner.image_path.includes('photo-1523050335392')
      ? getImageUrl(activeBanner.image_path)
      : '/hero-panyeppen.jpg';

  const photoOne = gallery[0]?.file_path
    ? getImageUrl(gallery[0].file_path)
    : facilities[0]?.image_url || '/hero-panyeppen.jpg';
  const photoTwo = gallery[1]?.file_path
    ? getImageUrl(gallery[1].file_path)
    : facilities[1]?.image_url || '/hero-panyeppen.jpg';

  const philosophyEyebrow = settings?.home_philosophy_eyebrow || DEFAULT_PHILOSOPHY_SECTION.eyebrow;
  const philosophyTitle = settings?.home_philosophy_title || DEFAULT_PHILOSOPHY_SECTION.title;
  const philosophySubtitle = settings?.home_philosophy_subtitle || DEFAULT_PHILOSOPHY_SECTION.subtitle;
  const fallbackPhilosophyImgs = [
    photoOne,
    photoTwo,
    gallery[2]?.file_path ? getImageUrl(gallery[2].file_path) : facilities[2]?.image_url || '/hero-panyeppen.jpg',
    activeLeader?.photo ? getImageUrl(activeLeader.photo) : '/hero-panyeppen.jpg',
  ];
  const philosophyCards = parsePhilosophyCards(settings?.home_philosophy_cards).map((card, idx) => ({
    ...card,
    img: card.image_path ? getImageUrl(card.image_path) : fallbackPhilosophyImgs[idx % fallbackPhilosophyImgs.length],
    iconComponent: getHomeIcon(card.icon, BookOpen),
  }));

  const quickEyebrow = settings?.home_quick_eyebrow || DEFAULT_QUICK_SECTION.eyebrow;
  const quickTitle = settings?.home_quick_title || DEFAULT_QUICK_SECTION.title;
  const quickLaunchItems = parseQuickLinks(settings?.home_quick_links).map((item) => ({
    ...item,
    iconComponent: getHomeIcon(item.icon, CalendarIcon),
  }));

  const recognitionEyebrow = settings?.home_recognition_eyebrow || DEFAULT_RECOGNITION_SECTION.eyebrow;
  const recognitionTitle = settings?.home_recognition_title || DEFAULT_RECOGNITION_SECTION.title;
  const recognitionSubtitle = settings?.home_recognition_subtitle || DEFAULT_RECOGNITION_SECTION.subtitle;

  return (
    <div className="bg-surface w-full">
      <SEO
        title="Beranda"
        description={
          settings?.site_description ||
          'Portal Resmi PP. Miftahul Ulum Panyeppen — Otak Amerika Berhati Ka’bah.'
        }
        structuredData={organizationSchema}
      />

      {/* 1. Inset Rounded Full-Bleed Hero Banner (Thursina-Inspired Video & Cursor Showcase) */}
      <div id="beranda" className="px-3 sm:px-6 pt-3 sm:pt-5 bg-surface">
        <section
          ref={heroRef}
          data-cursor={modalVideoEmbedUrl ? 'play' : undefined}
          onClick={() => {
            if (modalVideoEmbedUrl) setActiveVideoUrl(modalVideoEmbedUrl);
          }}
          className={`relative rounded-[26px] sm:rounded-[36px] overflow-hidden min-h-[640px] sm:min-h-[740px] lg:min-h-[calc(100vh-36px)] xl:min-h-[820px] flex items-center justify-center bg-[#073A2C] shadow-[0_28px_70px_-24px_rgba(11,79,60,0.45)] group ${
            modalVideoEmbedUrl ? 'cursor-pointer' : ''
          }`}
        >
          {/* Poster always renders first for instant LCP; lightweight GPU aerial drift runs at 0 JS cost */}
          <img
            src={heroImageUrl}
            alt={activeBanner?.title || 'Lingkungan PP. Miftahul Ulum Panyeppen'}
            fetchPriority="high"
            loading="eager"
            onError={(e) => {
              const img = e.currentTarget;
              if (!img.src.endsWith('/hero-panyeppen.jpg')) {
                img.src = '/hero-panyeppen.jpg';
              }
            }}
            className="hero-aerial-drift absolute inset-0 w-full h-full object-cover object-center"
          />

          {/* Deferred ambient MP4 background (auto-pauses when scrolled offscreen) */}
          {ambientVideoSrc && shouldLoadAmbientVideo && (
            <video
              ref={heroVideoRef}
              src={ambientVideoSrc}
              poster={heroImageUrl}
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              aria-hidden="true"
              className="absolute inset-0 w-full h-full object-cover object-center"
            />
          )}

          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-b from-[#041F17]/42 via-[#073A2C]/18 to-[#041F17]/52"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(4,31,23,0.36)_0%,rgba(4,31,23,0.10)_55%,transparent_82%)]"
          />

          {/* Centered Editorial Content */}
          <div className="relative z-10 max-w-[900px] mx-auto px-md sm:px-xl pt-28 sm:pt-32 pb-20 sm:pb-24 text-center flex flex-col items-center gap-md sm:gap-lg">
            <TextMaskReveal immediate delay={0}>
              <span
                role="status"
                className="inline-flex items-center gap-2 font-label text-[12px] sm:text-[13px] font-bold tracking-[0.16em] uppercase text-champagne-gold"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-champagne-gold animate-pulse" aria-hidden="true" />
                <span>Portal Resmi Pesantren</span>
              </span>
            </TextMaskReveal>

            <SplitTextReveal
              as="h1"
              text={heroTitle}
              immediate
              delay={30}
              className="font-display text-[32px] leading-[38px] sm:text-[48px] sm:leading-[54px] lg:text-[62px] lg:leading-[68px] tracking-[-0.03em] font-extrabold text-white text-balance drop-shadow-sm"
            />

            <TextMaskReveal immediate delay={80}>
              <p className="font-body text-[15px] leading-[23px] sm:text-[17px] sm:leading-[27px] text-white/85 text-pretty max-w-[640px]">
                {heroSubtitle}
              </p>
            </TextMaskReveal>

            <TextMaskReveal immediate delay={120}>
              <div
                onClick={(e) => e.stopPropagation()}
                className="flex flex-wrap items-center justify-center gap-sm sm:gap-md pt-xs"
              >
                <Link
                  to={activeBanner?.link_url || '/publikasi'}
                  className="btn-thursina group/btn inline-flex items-center justify-center gap-2.5 rounded-xl bg-champagne-gold text-[#073A2C] px-7 py-3.5 font-display text-[14px] sm:text-[15px] font-bold shadow-[0_14px_30px_-10px_rgba(197,160,71,0.5)]"
                >
                  <span>Selengkapnya</span>
                  <ArrowRight
                    className="w-4 h-4 transition-transform duration-150 group-hover/btn:translate-x-1"
                    strokeWidth={2.2}
                    aria-hidden="true"
                  />
                </Link>

                <Link
                  to="/profil"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-white/12 backdrop-blur-md border border-white/25 text-white px-7 py-3.5 font-display text-[14px] sm:text-[15px] font-semibold hover:bg-white/20 transition-colors duration-150"
                >
                  <span>Profil Lembaga</span>
                </Link>

                {modalVideoEmbedUrl && (
                  <button
                    type="button"
                    onClick={() => setActiveVideoUrl(modalVideoEmbedUrl)}
                    aria-label="Putar Video Profil Pesantren"
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-white/15 backdrop-blur-md border border-white/30 text-white px-5 py-3.5 font-display text-[14px] font-semibold hover:bg-white hover:text-[#073A2C] transition-colors duration-150"
                  >
                    <Play className="w-4 h-4 fill-current" strokeWidth={1.75} aria-hidden="true" />
                    <span>Putar Video</span>
                  </button>
                )}
              </div>
            </TextMaskReveal>
          </div>

          {/* Banner Slider Controls */}
          {banners.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setCurrentSlide((prev) => (prev - 1 + banners.length) % banners.length);
                }}
                aria-label="Slide sebelumnya"
                className="hidden sm:inline-flex items-center justify-center w-10 h-10 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-white absolute left-6 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 hover:bg-champagne-gold hover:text-[#073A2C] z-20"
              >
                <ChevronLeft className="w-5 h-5" strokeWidth={1.75} />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setCurrentSlide((prev) => (prev + 1) % banners.length);
                }}
                aria-label="Slide berikutnya"
                className="hidden sm:inline-flex items-center justify-center w-10 h-10 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-white absolute right-6 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 hover:bg-champagne-gold hover:text-[#073A2C] z-20"
              >
                <ChevronRight className="w-5 h-5" strokeWidth={1.75} />
              </button>
              <div
                onClick={(e) => e.stopPropagation()}
                className="absolute bottom-6 inset-x-0 z-20 flex items-center justify-center gap-2"
              >
                {banners.map((b, idx) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setCurrentSlide(idx)}
                    aria-label={`Pilih slide ${idx + 1}`}
                    className={`h-2 rounded-full transition-all duration-200 ${
                      idx === currentSlide ? 'w-7 bg-champagne-gold' : 'w-2 bg-white/45 hover:bg-white/80'
                    }`}
                  />
                ))}
              </div>
            </>
          )}
        </section>
      </div>

      {/* 2. Latest News / Warta Pesantren (#FFFFFF — 3-Column Thursina News Cards) */}
      <section id="publikasi" className="bg-surface py-2xl sm:py-3xl">
        <div className="max-w-[1260px] mx-auto px-md sm:px-xl">
          <BentoReveal className="text-center max-w-[760px] mx-auto flex flex-col items-center gap-sm mb-xl sm:mb-2xl">
            <span className="font-label text-[12px] sm:text-[13px] font-bold tracking-[0.14em] uppercase text-on-surface/80">
              Kabar &amp; Prestasi Terkini
            </span>
            <SplitTextReveal
              as="h2"
              text="Warta Pesantren"
              className="font-display text-[32px] sm:text-[46px] leading-[1.12] tracking-[-0.03em] font-extrabold text-primary"
            />
            <p className="font-body text-[15px] sm:text-[16px] leading-[25px] text-on-surface-muted text-pretty">
              Ikuti kabar terbaru, prestasi santri, kajian ilmiah, dan perkembangan kegiatan di PP. Miftahul Ulum Panyeppen.
            </p>
          </BentoReveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-lg items-stretch">
            {posts.slice(0, 3).map((post, idx) => {
              const coverUrl = post.cover_image_obj
                ? getImageUrl(post.cover_image_obj.file_path)
                : post.cover_image
                ? getImageUrl(post.cover_image)
                : null;
              const excerpt =
                post.excerpt ||
                stripHtml(post.content).slice(0, 115) ||
                'Klik untuk membaca selengkapnya mengenai kabar terbaru pesantren.';

              return (
                <BentoReveal key={post.id} delay={idx * 40} className="h-full">
                  <Link
                    to={`/berita/${post.slug}`}
                    className="group h-full rounded-[22px] bg-surface border border-[#0B4F3C]/12 p-4 sm:p-5 shadow-[0_10px_30px_-15px_rgba(11,79,60,0.08)] hover:shadow-[0_18px_40px_-14px_rgba(11,79,60,0.14)] hover:-translate-y-1 transition-all duration-150 flex flex-col gap-md"
                  >
                    <div className="image-shine rounded-2xl overflow-hidden bg-surface-subtle aspect-[16/10] relative">
                      <CurtainReveal delay={idx * 40} className="w-full h-full">
                        {coverUrl ? (
                          <img
                            src={coverUrl}
                            alt={post.title}
                            loading="lazy"
                            className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-105"
                          />
                        ) : (
                          <EditorialCover title={post.category?.name || 'Warta Pesantren'} variant={idx} />
                        )}
                      </CurtainReveal>
                      <span className="absolute top-3 left-3 inline-flex items-center rounded-full bg-champagne-gold text-[#073A2C] px-3 py-1 font-label text-[11px] font-bold uppercase tracking-wide shadow-sm">
                        {post.category?.name || 'News Pesantren'}
                      </span>
                    </div>

                    <div className="flex flex-col flex-1 justify-between gap-md px-1 pb-1">
                      <div className="flex flex-col gap-xs">
                        <div className="flex items-center gap-1.5 text-on-surface-muted font-label text-[12px] font-medium tabular-nums">
                          <Clock className="w-3.5 h-3.5 text-champagne-gold" strokeWidth={1.75} aria-hidden="true" />
                          <span>{formatDateID(post.published_at || post.created_at)}</span>
                        </div>
                        <h3 className="font-display text-[18px] leading-[25px] tracking-[-0.015em] font-bold text-primary group-hover:text-primary-hover transition-colors line-clamp-2">
                          {post.title}
                        </h3>
                        <p className="font-body text-[14px] leading-[21px] text-on-surface-muted line-clamp-2">
                          {excerpt}
                        </p>
                      </div>

                      <span className="inline-flex items-center gap-2 font-display text-[14px] font-bold text-champagne-gold">
                        <span>Baca Selengkapnya</span>
                        <span className="w-5 h-5 rounded-full bg-champagne-gold/15 inline-flex items-center justify-center transition-transform duration-200 group-hover:translate-x-1">
                          <ArrowRight className="w-3 h-3" strokeWidth={2.2} aria-hidden="true" />
                        </span>
                      </span>
                    </div>
                  </Link>
                </BentoReveal>
              );
            })}
          </div>

          <BentoReveal className="mt-xl sm:mt-2xl flex justify-center">
            <Link
              to="/publikasi"
              className="btn-thursina group/btn inline-flex items-center gap-2.5 rounded-xl bg-champagne-gold text-[#073A2C] px-8 py-3.5 font-display text-[14px] sm:text-[15px] font-bold shadow-sm"
            >
              <span>Lihat Semua Warta</span>
              <ArrowRight
                className="w-4 h-4 transition-transform duration-200 group-hover/btn:translate-x-1"
                strokeWidth={2.2}
                aria-hidden="true"
              />
            </Link>
          </BentoReveal>
        </div>
      </section>

      {/* 3. Fakta & Keunggulan (3x2 Checkerboard Bento Grid on Soft Blueprint Tint) */}
      <section aria-label="Fakta Pesantren" className="bg-blueprint-pattern py-2xl sm:py-3xl">
        <div className="max-w-[1260px] mx-auto px-md sm:px-xl">
          <BentoReveal className="text-center max-w-[760px] mx-auto flex flex-col items-center gap-sm mb-xl sm:mb-2xl">
            <span className="font-label text-[12px] sm:text-[13px] font-bold tracking-[0.14em] uppercase text-on-surface/80">
              {whyEyebrow}
            </span>
            <SplitTextReveal
              as="h2"
              text={whyTitle}
              className="font-display text-[30px] sm:text-[44px] leading-[1.12] tracking-[-0.03em] font-extrabold text-primary"
            />
            <p className="font-body text-[15px] sm:text-[16px] leading-[25px] text-on-surface-muted text-pretty">
              {whySubtitle}
            </p>
          </BentoReveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-lg">
            {/* Tile 1: Stat Santri */}
            {(() => {
              const s = statItems[0];
              const Icon = s.icon;
              return (
                <BentoReveal delay={0}>
                  <BentoSpotlightCard className="h-full rounded-[24px] bg-surface border border-[#0B4F3C]/12 p-lg sm:p-xl flex flex-col justify-between gap-lg shadow-[0_12px_32px_-16px_rgba(11,79,60,0.08)]">
                    <div className="flex flex-col gap-sm">
                      <div className="w-12 h-12 rounded-2xl bg-champagne-gold/15 border border-champagne-gold/30 flex items-center justify-center text-champagne-gold">
                        <Icon className="w-6 h-6" strokeWidth={1.75} aria-hidden="true" />
                      </div>
                      <h3 className="font-display text-[20px] font-extrabold text-primary">{s.label}</h3>
                      <p className="font-body text-[13px] leading-[20px] text-on-surface-muted">{s.desc}</p>
                    </div>
                    <div className="pt-md border-t border-[#0B4F3C]/12">
                      <span className="font-display text-[42px] sm:text-[48px] leading-none font-extrabold text-primary tracking-[-0.03em] tabular-nums">
                        <AnimatedCounter value={s.val} />
                      </span>
                    </div>
                  </BentoSpotlightCard>
                </BentoReveal>
              );
            })()}

            {/* Tile 2: Campus Visual Photo */}
            <CurtainReveal delay={40}>
              <div className="image-shine group h-full min-h-[240px] rounded-[24px] overflow-hidden border border-[#0B4F3C]/12 bg-surface">
                <img
                  src={photoOne}
                  alt="Aktivitas Santri PP. Miftahul Ulum Panyeppen"
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-105"
                />
              </div>
            </CurtainReveal>

            {/* Tile 3: Stat Asatidz */}
            {(() => {
              const s = statItems[1];
              const Icon = s.icon;
              return (
                <BentoReveal delay={80}>
                  <BentoSpotlightCard className="h-full rounded-[24px] bg-surface border border-[#0B4F3C]/12 p-lg sm:p-xl flex flex-col justify-between gap-lg shadow-[0_12px_32px_-16px_rgba(11,79,60,0.08)]">
                    <div className="flex flex-col gap-sm">
                      <div className="w-12 h-12 rounded-2xl bg-champagne-gold/15 border border-champagne-gold/30 flex items-center justify-center text-champagne-gold">
                        <Icon className="w-6 h-6" strokeWidth={1.75} aria-hidden="true" />
                      </div>
                      <h3 className="font-display text-[20px] font-extrabold text-primary">{s.label}</h3>
                      <p className="font-body text-[13px] leading-[20px] text-on-surface-muted">{s.desc}</p>
                    </div>
                    <div className="pt-md border-t border-[#0B4F3C]/12">
                      <span className="font-display text-[42px] sm:text-[48px] leading-none font-extrabold text-primary tracking-[-0.03em] tabular-nums">
                        <AnimatedCounter value={s.val} />
                      </span>
                    </div>
                  </BentoSpotlightCard>
                </BentoReveal>
              );
            })()}

            {/* Tile 4: Campus Visual Photo 2 */}
            <CurtainReveal delay={100}>
              <div className="image-shine group h-full min-h-[240px] rounded-[24px] overflow-hidden border border-[#0B4F3C]/12 bg-surface">
                <img
                  src={photoTwo}
                  alt="Lingkungan Asri PP. Miftahul Ulum Panyeppen"
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-105"
                />
              </div>
            </CurtainReveal>

            {/* Tile 5: Stat Alumni */}
            {(() => {
              const s = statItems[2];
              const Icon = s.icon;
              return (
                <BentoReveal delay={120}>
                  <BentoSpotlightCard className="h-full rounded-[24px] bg-surface border border-[#0B4F3C]/12 p-lg sm:p-xl flex flex-col justify-between gap-lg shadow-[0_12px_32px_-16px_rgba(11,79,60,0.08)]">
                    <div className="flex flex-col gap-sm">
                      <div className="w-12 h-12 rounded-2xl bg-champagne-gold/15 border border-champagne-gold/30 flex items-center justify-center text-champagne-gold">
                        <Icon className="w-6 h-6" strokeWidth={1.75} aria-hidden="true" />
                      </div>
                      <h3 className="font-display text-[20px] font-extrabold text-primary">{s.label}</h3>
                      <p className="font-body text-[13px] leading-[20px] text-on-surface-muted">{s.desc}</p>
                    </div>
                    <div className="pt-md border-t border-[#0B4F3C]/12">
                      <span className="font-display text-[42px] sm:text-[48px] leading-none font-extrabold text-primary tracking-[-0.03em] tabular-nums">
                        <AnimatedCounter value={s.val} />
                      </span>
                    </div>
                  </BentoSpotlightCard>
                </BentoReveal>
              );
            })()}

            {/* Tile 6: Stat Institusi */}
            {(() => {
              const s = statItems[3];
              const Icon = s.icon;
              return (
                <BentoReveal delay={220}>
                  <BentoSpotlightCard className="h-full rounded-[24px] bg-surface border border-[#0B4F3C]/12 p-lg sm:p-xl flex flex-col justify-between gap-lg shadow-[0_12px_32px_-16px_rgba(11,79,60,0.08)]">
                    <div className="flex flex-col gap-sm">
                      <div className="w-12 h-12 rounded-2xl bg-champagne-gold/15 border border-champagne-gold/30 flex items-center justify-center text-champagne-gold">
                        <Icon className="w-6 h-6" strokeWidth={1.75} aria-hidden="true" />
                      </div>
                      <h3 className="font-display text-[20px] font-extrabold text-primary">{s.label}</h3>
                      <p className="font-body text-[13px] leading-[20px] text-on-surface-muted">{s.desc}</p>
                    </div>
                    <div className="pt-md border-t border-[#0B4F3C]/12">
                      <span className="font-display text-[42px] sm:text-[48px] leading-none font-extrabold text-primary tracking-[-0.03em] tabular-nums">
                        <AnimatedCounter value={s.val} />
                      </span>
                    </div>
                  </BentoSpotlightCard>
                </BentoReveal>
              );
            })()}
          </div>
        </div>
      </section>

      {/* 4. Asymmetric Split: Pengumuman & Layanan + Kalender Agenda Hijriah/Masehi (#FFFFFF) */}
      <section className="bg-surface py-2xl sm:py-3xl">
        <div className="max-w-[1260px] mx-auto px-md sm:px-xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-xl items-start">
            {/* Left Column (~58%): Pengumuman & Layanan */}
            <div className="lg:col-span-7 flex flex-col gap-lg">
              <BentoReveal className="flex items-end justify-between gap-md">
                <div className="flex flex-col gap-xs">
                  <span className="font-label text-[12px] font-bold tracking-[0.14em] uppercase text-champagne-gold">
                    Informasi Resmi
                  </span>
                  <SplitTextReveal
                    as="h2"
                    text="Pengumuman & Maklumat"
                    className="font-display text-[28px] sm:text-[36px] leading-[1.15] tracking-[-0.025em] font-extrabold text-primary"
                  />
                </div>

                <Link
                  to="/pengumuman"
                  className="inline-flex items-center gap-xs rounded-full text-primary px-md py-xs font-display text-[13px] sm:text-[14px] font-bold hover:bg-primary-tint transition-colors shrink-0"
                >
                  <span>Lihat Semua</span>
                  <ChevronRight className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
                </Link>
              </BentoReveal>

              <BentoReveal delay={70}>
                <BentoSpotlightCard className="rounded-[22px] bg-surface border border-[#0B4F3C]/12 shadow-[0_12px_36px_-16px_rgba(11,79,60,0.08)] divide-y divide-outline-subtle overflow-hidden">
                  {announcements.length > 0 ? (
                    announcements.slice(0, 4).map((item, idx) => {
                      const thumbImg = posts[idx]?.cover_image_obj?.file_path
                        ? getImageUrl(posts[idx].cover_image_obj!.file_path)
                        : posts[idx]?.cover_image
                        ? getImageUrl(posts[idx].cover_image!)
                        : null;

                      return (
                        <Link
                          key={item.id}
                          to={`/pengumuman/${item.slug}`}
                          className="group flex flex-col sm:flex-row items-start sm:items-center gap-md sm:gap-lg p-md sm:p-lg hover:bg-surface-tinted/60 transition-colors duration-150"
                        >
                          {thumbImg ? (
                            <div className="image-shine w-full sm:w-28 h-32 sm:h-20 rounded-xl overflow-hidden shrink-0 bg-surface-subtle">
                              <img
                                src={thumbImg}
                                alt={item.title}
                                loading="lazy"
                                className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-105"
                              />
                            </div>
                          ) : (
                            <EditorialCover compact variant={idx} className="w-full sm:w-28 h-20 rounded-xl shrink-0" />
                          )}

                          <div className="flex flex-col gap-xs flex-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-sm">
                              <span className="inline-flex items-center rounded-full bg-surface-subtle text-on-surface-muted px-sm py-0.5 font-label text-[11px] font-medium tabular-nums">
                                {formatDateID(item.created_at) || 'Terbaru'}
                              </span>
                              <span
                                className={`font-label text-[11px] font-bold uppercase tracking-wide ${
                                  item.priority === 'high' ? 'text-champagne-gold' : 'text-primary'
                                }`}
                              >
                                {item.priority === 'high' ? 'Prioritas' : 'Informasi'}
                              </span>
                            </div>
                            <h3 className="font-display text-[16px] sm:text-[17px] leading-[23px] tracking-[-0.01em] font-bold text-primary group-hover:text-primary-hover transition-colors">
                              {item.title}
                            </h3>
                            <p className="font-body text-[13px] leading-[19px] text-on-surface-muted line-clamp-2">
                              {stripHtml(item.content) || 'Klik untuk membaca rincian informasi resmi pesantren.'}
                            </p>
                          </div>

                          <ChevronRight
                            className="hidden sm:block w-4 h-4 text-champagne-gold group-hover:translate-x-1 shrink-0 transition-transform duration-150"
                            strokeWidth={2}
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

            {/* Right Column (~42%): Sticky Masehi & Hijriah Agenda Calendar */}
            <div className="lg:col-span-5 lg:sticky lg:top-24 flex flex-col gap-lg">
              <BentoReveal className="flex flex-col gap-xs">
                <span className="font-label text-[12px] font-bold tracking-[0.14em] uppercase text-champagne-gold">
                  Masehi &amp; Hijriah
                </span>
                <SplitTextReveal
                  as="h2"
                  text="Kalender Agenda"
                  className="font-display text-[28px] sm:text-[36px] leading-[1.15] tracking-[-0.025em] font-extrabold text-primary"
                />
              </BentoReveal>

              <BentoReveal delay={100}>
                <DualAgendaCalendar agendas={agendas} showAllLink />
              </BentoReveal>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Fondasi Keilmuan / Our Philosophy (4-Column Portrait Image Cards) */}
      <section className="bg-surface py-2xl sm:py-3xl border-t border-outline-subtle">
        <div className="max-w-[1260px] mx-auto px-md sm:px-xl">
          <BentoReveal className="text-center max-w-[760px] mx-auto flex flex-col items-center gap-sm mb-xl sm:mb-2xl">
            <span className="font-label text-[12px] sm:text-[13px] font-bold tracking-[0.14em] uppercase text-on-surface/80">
              {philosophyEyebrow}
            </span>
            <SplitTextReveal
              as="h2"
              text={philosophyTitle}
              className="font-display text-[32px] sm:text-[46px] leading-[1.12] tracking-[-0.03em] font-extrabold text-primary"
            />
            <p className="font-body text-[15px] sm:text-[16px] leading-[25px] text-on-surface-muted text-pretty">
              {philosophySubtitle}
            </p>
          </BentoReveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-lg">
            {philosophyCards.map((card, idx) => {
              const Icon = card.iconComponent;
              return (
                <CurtainReveal key={`${card.to}-${idx}`} delay={idx * 40}>
                  <Link
                    to={card.to}
                    data-cursor="view"
                    className="image-shine group relative block h-[340px] sm:h-[380px] rounded-[24px] overflow-hidden bg-[#073A2C] shadow-[0_18px_40px_-18px_rgba(11,79,60,0.28)]"
                  >
                    <img
                      src={card.img}
                      alt={card.title}
                      loading="lazy"
                      className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-300 ease-out group-hover:scale-105"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#041F17]/95 via-[#073A2C]/45 to-transparent"
                    />
                    <div className="relative z-10 h-full p-lg flex flex-col justify-between">
                      <div className="w-10 h-10 rounded-full bg-white/15 backdrop-blur-md border border-white/25 flex items-center justify-center text-champagne-gold">
                        <Icon className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
                      </div>
                      <div className="flex flex-col gap-xs">
                        <h3 className="font-display text-[21px] font-extrabold text-white leading-tight">
                          {card.title}
                        </h3>
                        <p className="font-body text-[13px] leading-[19px] text-white/80 line-clamp-2">
                          {card.subtitle}
                        </p>
                        <span className="inline-flex items-center gap-1.5 font-display text-[13px] font-bold text-champagne-gold pt-xs">
                          <span>Selengkapnya</span>
                          <ArrowRight
                            className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-1"
                            strokeWidth={2}
                            aria-hidden="true"
                          />
                        </span>
                      </div>
                    </div>
                  </Link>
                </CurtainReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. Recognition Pondok (Thursina Our Recognition Band on Soft Blueprint Tint) */}
      {recognitions.length > 0 && (
        <section className="bg-blueprint-pattern py-2xl sm:py-3xl">
          <div className="max-w-[1260px] mx-auto px-md sm:px-xl">
            <BentoReveal className="text-center max-w-[760px] mx-auto flex flex-col items-center gap-sm mb-xl sm:mb-2xl">
              <span className="font-label text-[12px] sm:text-[13px] font-bold tracking-[0.14em] uppercase text-on-surface/80">
                {recognitionEyebrow}
              </span>
              <SplitTextReveal
                as="h2"
                text={recognitionTitle}
                className="font-display text-[30px] sm:text-[44px] leading-[1.12] tracking-[-0.03em] font-extrabold text-primary"
              />
              <p className="font-body text-[15px] sm:text-[16px] leading-[25px] text-on-surface-muted text-pretty">
                {recognitionSubtitle}
              </p>
            </BentoReveal>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-lg">
              {recognitions.map((item, idx) => {
                const logoSrc = item.logo_url || (item.logo_path ? getImageUrl(item.logo_path) : '');
                const cardInner = (
                  <BentoSpotlightCard className="h-full rounded-[24px] bg-surface border border-[#0B4F3C]/12 p-6 shadow-[0_12px_32px_-16px_rgba(11,79,60,0.08)] hover:shadow-[0_18px_40px_-14px_rgba(11,79,60,0.14)] hover:-translate-y-1 transition-all duration-150 flex flex-col items-center text-center justify-between gap-4 group">
                    <div className="image-shine w-full h-24 rounded-2xl bg-surface-tinted/70 border border-[#0B4F3C]/10 flex items-center justify-center p-4 overflow-hidden">
                      {logoSrc ? (
                        <img
                          src={logoSrc}
                          alt={item.title}
                          loading="lazy"
                          className="max-h-full max-w-full object-contain transition-transform duration-300 ease-out group-hover:scale-105"
                        />
                      ) : (
                        <div className="w-14 h-14 rounded-2xl bg-champagne-gold/15 border border-champagne-gold/30 flex items-center justify-center text-champagne-gold">
                          <Award className="w-7 h-7" strokeWidth={1.75} aria-hidden="true" />
                        </div>
                      )}
                    </div>
                    <div className="flex flex-col gap-1">
                      <h3 className="font-display text-[17px] font-extrabold text-primary leading-snug">
                        {item.title}
                      </h3>
                      {item.subtitle && (
                        <span className="font-label text-[12px] font-medium text-on-surface-muted">
                          {item.subtitle}
                        </span>
                      )}
                    </div>
                  </BentoSpotlightCard>
                );

                return (
                  <BentoReveal key={item.id} delay={idx * 60}>
                    {item.link_url ? (
                      item.link_url.startsWith('http') ? (
                        <a href={item.link_url} target="_blank" rel="noreferrer" className="block h-full">
                          {cardInner}
                        </a>
                      ) : (
                        <Link to={item.link_url} className="block h-full">
                          {cardInner}
                        </Link>
                      )
                    ) : (
                      cardInner
                    )}
                  </BentoReveal>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* 7. Fasilitas & Akses Cepat Portal (#FFFFFF Band) */}
      <section className="bg-surface py-2xl sm:py-3xl border-t border-outline-subtle">
        <div className="max-w-[1260px] mx-auto px-md sm:px-xl space-y-2xl">
          {facilities.length > 0 && (
            <div>
              <BentoReveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-md mb-xl">
                <div className="flex flex-col gap-xs">
                  <span className="font-label text-[12px] font-bold tracking-[0.14em] uppercase text-on-surface/80">
                    Sarana &amp; Prasarana
                  </span>
                  <SplitTextReveal
                    as="h2"
                    text="Fasilitas Pesantren"
                    className="font-display text-[28px] sm:text-[38px] leading-[1.15] tracking-[-0.025em] font-extrabold text-primary"
                  />
                </div>
                <Link
                  to="/fasilitas"
                  className="btn-thursina group/btn inline-flex items-center gap-2 rounded-xl bg-champagne-gold text-[#073A2C] px-6 py-2.5 font-display text-[13px] font-bold w-fit"
                >
                  <span>Semua Fasilitas</span>
                  <ArrowRight
                    className="w-4 h-4 transition-transform duration-200 group-hover/btn:translate-x-1"
                    strokeWidth={2}
                  />
                </Link>
              </BentoReveal>

              <div className="flex overflow-x-auto sm:grid sm:grid-cols-2 lg:grid-cols-3 gap-lg pb-sm sm:pb-0 -mx-md px-md sm:mx-0 sm:px-0 snap-x snap-mandatory scrollbar-hide">
                {facilities.slice(0, 6).map((facility, i) => (
                  <BentoReveal key={facility.id} delay={i * 40} className="min-w-[82%] sm:min-w-0 snap-center">
                    <BentoSpotlightCard className="rounded-[22px] bg-surface border border-[#0B4F3C]/12 shadow-[0_12px_32px_-16px_rgba(11,79,60,0.08)] overflow-hidden flex flex-col h-full group p-4">
                      <div className="image-shine h-48 rounded-2xl bg-surface-subtle relative overflow-hidden">
                        <CurtainReveal delay={i * 40} className="w-full h-full">
                          {facility.image_url ? (
                            <img
                              src={facility.image_url}
                              alt={facility.title}
                              loading="lazy"
                              className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-105"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-primary/25">
                              <Building2 className="w-12 h-12" strokeWidth={1.25} />
                            </div>
                          )}
                        </CurtainReveal>
                      </div>
                      <div className="pt-md px-1 pb-1 flex flex-col flex-1 justify-between gap-sm">
                        <div className="flex flex-col gap-xs">
                          <h3 className="font-display text-[18px] font-bold text-primary group-hover:text-primary-hover transition-colors">
                            {facility.title}
                          </h3>
                          <p className="font-body text-[13px] leading-[20px] text-on-surface-muted line-clamp-2">
                            {facility.description || 'Fasilitas penunjang kegiatan belajar dan kenyamanan santri.'}
                          </p>
                        </div>
                        <Link
                          to="/fasilitas"
                          className="inline-flex items-center gap-1.5 font-display text-[13px] font-bold text-champagne-gold w-fit pt-xs"
                        >
                          <span>Lihat Detail</span>
                          <ArrowRight className="w-3.5 h-3.5" strokeWidth={2} />
                        </Link>
                      </div>
                    </BentoSpotlightCard>
                  </BentoReveal>
                ))}
              </div>
            </div>
          )}

          {/* Quick Launch App Tiles (Thursina-Inspired Quick Access Strip) */}
          <div>
            <BentoReveal className="text-center max-w-[680px] mx-auto mb-xl">
              <span className="font-label text-[12px] font-bold tracking-[0.14em] uppercase text-on-surface/75">
                {quickEyebrow}
              </span>
              <SplitTextReveal
                as="h2"
                text={quickTitle}
                className="font-display text-[26px] sm:text-[34px] leading-[1.15] tracking-[-0.025em] font-extrabold text-primary mt-1"
              />
            </BentoReveal>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-md">
              {quickLaunchItems.map((item, idx) => {
                const Icon = item.iconComponent;
                const tileContent = (
                  <>
                    <div className="w-12 h-12 rounded-2xl bg-white/12 border border-white/15 flex items-center justify-center text-champagne-gold group-hover:bg-champagne-gold group-hover:text-[#073A2C] transition-colors duration-200">
                      <Icon className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
                    </div>
                    <div className="flex flex-col gap-0.5">
                      <span className="font-display text-[14px] font-bold leading-tight">{item.label}</span>
                      <span className="font-label text-[11px] text-white/70">{item.desc}</span>
                    </div>
                  </>
                );

                return (
                  <BentoReveal key={`${item.to}-${idx}`} delay={idx * 40}>
                    {item.to.startsWith('http') ? (
                      <a
                        href={item.to}
                        target="_blank"
                        rel="noreferrer"
                        className="group h-full rounded-[20px] bg-primary hover:bg-primary-hover text-white p-5 flex flex-col items-center text-center justify-center gap-sm shadow-[0_12px_28px_-12px_rgba(11,79,60,0.35)] hover:-translate-y-1 transition-all duration-200"
                      >
                        {tileContent}
                      </a>
                    ) : (
                      <Link
                        to={item.to}
                        className="group h-full rounded-[20px] bg-primary hover:bg-primary-hover text-white p-5 flex flex-col items-center text-center justify-center gap-sm shadow-[0_12px_28px_-12px_rgba(11,79,60,0.35)] hover:-translate-y-1 transition-all duration-200"
                      >
                        {tileContent}
                      </Link>
                    )}
                  </BentoReveal>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 7. Full-Width Deep Emerald CTA & Sambutan Pengasuh Band (Thursina .cta-box style) */}
      <section className="relative bg-[#0B4F3C] text-white overflow-hidden py-2xl sm:py-3xl">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_85%_20%,rgba(197,160,71,0.35),transparent_55%)]"
        />
        <div className="relative z-10 max-w-[1260px] mx-auto px-md sm:px-xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-xl items-center">
            <div className="lg:col-span-7 flex flex-col gap-md">
              <BentoReveal>
                <span className="font-label text-[12px] sm:text-[13px] font-bold tracking-[0.14em] uppercase text-champagne-gold">
                  {activeLeader ? 'Sambutan Pengasuh' : 'Penerimaan & Layanan Santri'}
                </span>
                <SplitTextReveal
                  as="h2"
                  text={
                    activeLeader
                      ? activeLeader.name
                      : 'Bergabung Bersama Generasi Berakhlak & Berdaya Saing'
                  }
                  className="font-display text-[30px] sm:text-[44px] leading-[1.12] tracking-[-0.03em] font-extrabold text-white mt-2"
                />
                <p className="font-body text-[15px] sm:text-[17px] leading-[27px] text-white/85 mt-md max-w-[600px]">
                  “
                  {activeLeader?.message ||
                    'Pesantren bukan sekadar tempat menimba ilmu, melainkan kawah candradimuka bagi pembentukan karakter, akhlak mulia, dan wawasan kebangsaan.'}
                  ”
                </p>
                <div className="flex flex-wrap items-center gap-md pt-lg">
                  <Link
                    to={ctaUrl.startsWith('http') ? '/kontak' : ctaUrl}
                    className="btn-thursina btn-thursina-emerald group/btn inline-flex items-center gap-2 rounded-xl bg-champagne-gold text-[#073A2C] px-7 py-3.5 font-display text-[14px] sm:text-[15px] font-bold"
                  >
                    <span>{ctaLabel}</span>
                    <ArrowRight
                      className="w-4 h-4 transition-transform duration-200 group-hover/btn:translate-x-1"
                      strokeWidth={2.2}
                      aria-hidden="true"
                    />
                  </Link>
                  <Link
                    to="/profil"
                    className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 text-white px-7 py-3.5 font-display text-[14px] sm:text-[15px] font-semibold hover:bg-white/20 transition-colors"
                  >
                    <span>Jelajahi Profil</span>
                  </Link>
                </div>
              </BentoReveal>
            </div>

            <div className="lg:col-span-5">
              <CurtainReveal delay={60}>
                <div className="rounded-[28px] overflow-hidden border border-white/15 bg-[#073A2C] shadow-[0_24px_60px_-20px_rgba(0,0,0,0.45)] aspect-[4/3] lg:aspect-[5/4]">
                  <ParallaxFrame speed={0.08} scaleRange={0.03} className="w-full h-full">
                    <img
                      src={activeLeader?.photo ? getImageUrl(activeLeader.photo) : '/hero-panyeppen.jpg'}
                      alt={activeLeader?.name || 'PP. Miftahul Ulum Panyeppen'}
                      className="w-full h-full object-cover object-top"
                    />
                  </ParallaxFrame>
                </div>
              </CurtainReveal>
            </div>
          </div>
        </div>
      </section>

      {/* 8. Suara Alumni (Testimonials) & Sinema / Lensa Pesantren (#FFFFFF) */}
      <section className="bg-surface py-2xl sm:py-3xl">
        <div className="max-w-[1260px] mx-auto px-md sm:px-xl space-y-3xl">
          {/* Suara Alumni */}
          {testimonials.length > 0 && (
            <div>
              <BentoReveal className="text-center max-w-[740px] mx-auto flex flex-col items-center gap-sm mb-xl">
                <span className="font-label text-[12px] sm:text-[13px] font-bold tracking-[0.14em] uppercase text-on-surface/80">
                  Testimoni &amp; Jejak Alumni
                </span>
                <SplitTextReveal
                  as="h2"
                  text="Suara Alumni Panyeppen"
                  className="font-display text-[30px] sm:text-[44px] leading-[1.12] tracking-[-0.03em] font-extrabold text-primary"
                />
              </BentoReveal>

              <div className="flex overflow-x-auto md:grid md:grid-cols-3 gap-lg pb-sm md:pb-0 -mx-md px-md md:mx-0 md:px-0 snap-x snap-mandatory scrollbar-hide">
                {testimonials.slice(0, 3).map((item, idx) => (
                  <BentoReveal key={item.id} delay={idx * 70} className="min-w-[84%] md:min-w-0 snap-center">
                    <BentoSpotlightCard className="h-full rounded-[22px] bg-surface border border-[#0B4F3C]/12 p-lg shadow-[0_12px_32px_-16px_rgba(11,79,60,0.08)] flex flex-col justify-between gap-lg">
                      <div className="flex flex-col gap-md">
                        <div className="flex items-center gap-1 text-champagne-gold" aria-label="Rating 5 bintang">
                          {Array.from({ length: 5 }).map((_, starIdx) => (
                            <Star key={starIdx} className="w-4 h-4 fill-current" strokeWidth={1.5} />
                          ))}
                        </div>
                        <p className="font-body text-[14px] leading-[23px] text-on-surface-muted text-pretty">
                          “{item.content}”
                        </p>
                      </div>

                      <div className="pt-md border-t border-[#0B4F3C]/12 flex items-center gap-sm">
                        <div className="w-11 h-11 rounded-full bg-surface-subtle border border-outline-subtle overflow-hidden shrink-0 flex items-center justify-center text-on-surface-muted">
                          {item.avatar ? (
                            <img src={getImageUrl(item.avatar)} alt={item.name} className="w-full h-full object-cover" />
                          ) : (
                            <User className="w-4 h-4" strokeWidth={1.5} />
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="font-display text-[15px] font-bold text-primary truncate">{item.name}</div>
                          <div className="font-label text-[12px] text-on-surface-muted tabular-nums">
                            Alumni • {item.tahun_mondok}
                          </div>
                        </div>
                      </div>
                    </BentoSpotlightCard>
                  </BentoReveal>
                ))}
              </div>
            </div>
          )}

          {/* Sinema Pesantren & Lensa Galeri */}
          <div id="galeri" className="grid grid-cols-1 lg:grid-cols-12 gap-xl items-start">
            {/* Sinema Pesantren Video Card */}
            <div className="lg:col-span-5 flex flex-col gap-md">
              <BentoReveal className="flex flex-col gap-xs">
                <span className="font-label text-[12px] font-bold tracking-[0.14em] uppercase text-champagne-gold">
                  Video Profil &amp; Kajian
                </span>
                <SplitTextReveal
                  as="h2"
                  text="Sinema Pesantren"
                  className="font-display text-[26px] sm:text-[32px] leading-[1.15] tracking-[-0.025em] font-extrabold text-primary"
                />
              </BentoReveal>

              <BentoReveal delay={80}>
                <article className="rounded-[22px] bg-surface border border-[#0B4F3C]/12 p-lg shadow-[0_12px_32px_-16px_rgba(11,79,60,0.08)] flex flex-col gap-md">
                  <div
                    data-cursor={videoUrl ? 'play' : undefined}
                    onClick={() => {
                      if (videoUrl) setActiveVideoUrl(modalVideoEmbedUrl);
                    }}
                    className={`relative rounded-2xl overflow-hidden bg-surface-subtle h-52 group ${
                      videoUrl ? 'cursor-pointer' : ''
                    }`}
                  >
                    {videoId ? (
                      <img
                        src={`https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`}
                        alt={video?.title || 'Sinema Pesantren'}
                        loading="lazy"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = `https://img.youtube.com/vi/${videoId}/mqdefault.jpg`;
                        }}
                        className="w-full h-full object-cover block transition-transform duration-300 ease-out group-hover:scale-105"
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
                        onClick={() =>
                          setActiveVideoUrl(videoId ? `https://www.youtube.com/embed/${videoId}?autoplay=1` : videoUrl)
                        }
                        aria-label={`Putar video ${video?.title || 'Sinema Pesantren'}`}
                        className="absolute inset-0 m-auto w-14 h-14 rounded-full bg-champagne-gold text-[#073A2C] flex items-center justify-center shadow-xl hover:scale-105 active:scale-95 transition-transform duration-150"
                      >
                        <Play className="w-5 h-5 ml-0.5 fill-current" strokeWidth={1.5} aria-hidden="true" />
                      </button>
                    )}
                  </div>

                  <div className="flex flex-col gap-xs">
                    <h3 className="font-display text-[18px] font-bold text-primary">
                      {video?.title || 'Dokumentasi Video Pesantren'}
                    </h3>
                    <p className="font-body text-[13px] leading-[20px] text-on-surface-muted text-pretty">
                      {video?.description || 'Cuplikan kegiatan dan kajian resmi PP. Miftahul Ulum Panyeppen.'}
                    </p>
                  </div>

                  <div className="pt-sm border-t border-outline-subtle flex items-center justify-between">
                    <span className="inline-flex items-center gap-xs font-label text-[12px] font-medium text-on-surface-muted">
                      <span className="w-2 h-2 rounded-full bg-primary animate-pulse" aria-hidden="true" />
                      Saluran Dokumentasi
                    </span>
                    {videoUrl && (
                      <a
                        href={videoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="font-display text-[12px] font-bold text-champagne-gold hover:underline"
                      >
                        Buka YouTube &rarr;
                      </a>
                    )}
                  </div>
                </article>
              </BentoReveal>
            </div>

            {/* Lensa Pesantren 3-Tile Showcase */}
            <div className="lg:col-span-7 flex flex-col gap-md">
              <BentoReveal className="flex items-end justify-between gap-md">
                <div className="flex flex-col gap-xs">
                  <span className="font-label text-[12px] font-bold tracking-[0.14em] uppercase text-champagne-gold">
                    Dokumentasi Visual
                  </span>
                  <SplitTextReveal
                    as="h2"
                    text="Lensa Pesantren"
                    className="font-display text-[26px] sm:text-[32px] leading-[1.15] tracking-[-0.025em] font-extrabold text-primary"
                  />
                </div>

                <Link
                  to="/galeri"
                  className="inline-flex items-center gap-xs rounded-full text-primary px-md py-xs font-display text-[13px] sm:text-[14px] font-bold hover:bg-primary-tint transition-colors shrink-0"
                >
                  <span>Galeri Lengkap</span>
                  <ChevronRight className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
                </Link>
              </BentoReveal>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-md">
                {(gallery.length > 0 ? gallery.slice(0, 3) : banners.slice(0, 3)).map((item, idx) => {
                  const imgUrl =
                    'file_path' in item
                      ? getImageUrl(item.file_path)
                      : item.image_path
                      ? getImageUrl(item.image_path)
                      : '/hero-panyeppen.jpg';

                  return (
                    <CurtainReveal key={item.id} delay={idx * 40}>
                      <Link
                        to="/galeri"
                        data-cursor="view"
                        className="image-shine group block rounded-[20px] overflow-hidden border border-[#0B4F3C]/12 bg-surface-subtle h-56 sm:h-[290px]"
                      >
                        <img
                          src={imgUrl}
                          alt={'filename' in item ? item.filename || 'Lensa Pesantren' : item.title || 'Lensa Pesantren'}
                          loading="lazy"
                          onError={(e) => {
                            const img = e.currentTarget;
                            if (!img.src.endsWith('/hero-panyeppen.jpg')) {
                              img.src = '/hero-panyeppen.jpg';
                            }
                          }}
                          className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-105"
                        />
                      </Link>
                    </CurtainReveal>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 9. Hubungi Kami & Peta Lokasi (Thursina Split Card on Tinted Backdrop) */}
      <section id="kontak" className="bg-blueprint-pattern py-2xl sm:py-3xl">
        <div className="max-w-[1260px] mx-auto px-md sm:px-xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-xl items-stretch">
            {/* Left Info & Map Card (#0B4F3C) */}
            <BentoReveal className="lg:col-span-5">
              <div className="h-full rounded-[28px] bg-[#0B4F3C] text-white overflow-hidden shadow-[0_24px_60px_-20px_rgba(11,79,60,0.38)] flex flex-col justify-between">
                <div className="p-lg sm:p-xl space-y-lg">
                  <div>
                    <span className="font-label text-[12px] font-bold tracking-[0.14em] uppercase text-champagne-gold">
                      Lokasi &amp; Call Center
                    </span>
                    <SplitTextReveal
                      as="h2"
                      text="Kunjungi & Silaturahmi"
                      className="font-display text-[26px] font-extrabold text-white mt-1"
                    />
                  </div>

                  <div className="space-y-md">
                    <div className="flex items-start gap-sm">
                      <Phone className="w-4 h-4 text-champagne-gold mt-1 shrink-0" strokeWidth={1.75} />
                      <div>
                        <span className="block font-label text-[11px] uppercase tracking-wider text-white/60">
                          Telepon / WhatsApp
                        </span>
                        <span className="font-display text-[15px] font-bold tabular-nums">{contactPhone}</span>
                      </div>
                    </div>

                    <div className="flex items-start gap-sm">
                      <Mail className="w-4 h-4 text-champagne-gold mt-1 shrink-0" strokeWidth={1.75} />
                      <div>
                        <span className="block font-label text-[11px] uppercase tracking-wider text-white/60">
                          Email Resmi
                        </span>
                        <span className="font-display text-[15px] font-bold break-all">{contactEmail}</span>
                      </div>
                    </div>

                    <div className="flex items-start gap-sm">
                      <MapPin className="w-4 h-4 text-champagne-gold mt-1 shrink-0" strokeWidth={1.75} />
                      <div>
                        <span className="block font-label text-[11px] uppercase tracking-wider text-white/60">
                          Alamat Pesantren
                        </span>
                        <span className="font-body text-[14px] text-white/90">{contactAddress}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Embedded Map / Preview Strip */}
                <div className="relative h-52 sm:h-60 border-t border-white/15 bg-[#073A2C]">
                  {settings?.site_google_maps ? (
                    <div
                      className="w-full h-full [&>iframe]:w-full [&>iframe]:h-full [&>iframe]:border-0"
                      dangerouslySetInnerHTML={{ __html: settings.site_google_maps }}
                    />
                  ) : (
                    <img
                      src="/panyeppen-map.png"
                      alt="Peta lokasi Pondok Pesantren Miftahul Ulum Panyeppen"
                      loading="lazy"
                      className="w-full h-full object-cover opacity-85"
                    />
                  )}
                  <a
                    href={`https://maps.google.com/?q=${encodeURIComponent(
                      'Pondok Pesantren Miftahul Ulum Panyeppen Palengaan Pamekasan'
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-xl bg-champagne-gold text-[#073A2C] px-3.5 py-2 font-display text-[12px] font-bold shadow-lg hover:brightness-105 transition"
                  >
                    <ExternalLink className="w-3.5 h-3.5" strokeWidth={2} />
                    <span>Buka di Maps</span>
                  </a>
                </div>
              </div>
            </BentoReveal>

            {/* Right Minimal Underline Contact Form Card (#FFFFFF) */}
            <BentoReveal delay={90} className="lg:col-span-7">
              <div className="h-full rounded-[28px] bg-surface border border-[#0B4F3C]/12 p-lg sm:p-2xl shadow-[0_16px_44px_-18px_rgba(11,79,60,0.1)] flex flex-col justify-center">
                <span className="font-label text-[12px] font-bold tracking-[0.14em] uppercase text-on-surface/80">
                  Hubungi Kami
                </span>
                <SplitTextReveal
                  as="h2"
                  text="Kirim Pesan Langsung"
                  className="font-display text-[28px] sm:text-[38px] leading-[1.15] tracking-[-0.03em] font-extrabold text-primary mt-1"
                />
                <p className="font-body text-[14px] sm:text-[15px] text-on-surface-muted mt-xs mb-xl">
                  Sampaikan pertanyaan pendaftaran, jadwal kunjungan, atau informasi layanan pesantren.
                </p>

                {contactSuccess && (
                  <div className="mb-lg rounded-2xl bg-primary-tint border border-primary-border p-md flex items-center gap-sm text-primary">
                    <CheckCircle2 className="w-5 h-5 shrink-0" strokeWidth={1.75} />
                    <span className="font-body text-[14px] font-medium">
                      Pesan Anda berhasil terkirim. Tim sekretariat akan segera menindaklanjuti.
                    </span>
                  </div>
                )}

                {contactError && (
                  <div className="mb-lg rounded-2xl bg-red-50 border border-red-200 p-md flex items-center gap-sm text-error">
                    <AlertCircle className="w-5 h-5 shrink-0" strokeWidth={1.75} />
                    <span className="font-body text-[14px] font-medium">{contactError}</span>
                  </div>
                )}

                <form onSubmit={handleContactSubmit} className="space-y-lg">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-lg">
                    <input
                      type="text"
                      required
                      placeholder="Nama Lengkap"
                      value={contactForm.name}
                      onChange={(e) => setContactForm((p) => ({ ...p, name: e.target.value }))}
                      className="thursina-underline-input"
                    />
                    <input
                      type="email"
                      required
                      placeholder="Alamat Email"
                      value={contactForm.email}
                      onChange={(e) => setContactForm((p) => ({ ...p, email: e.target.value }))}
                      className="thursina-underline-input"
                    />
                  </div>

                  <input
                    type="text"
                    placeholder="Subjek Pesan"
                    value={contactForm.subject}
                    onChange={(e) => setContactForm((p) => ({ ...p, subject: e.target.value }))}
                    className="thursina-underline-input"
                  />

                  <textarea
                    required
                    rows={3}
                    placeholder="Tuliskan pesan atau pertanyaan Anda (minimal 10 karakter)..."
                    value={contactForm.message}
                    onChange={(e) => setContactForm((p) => ({ ...p, message: e.target.value }))}
                    className="thursina-underline-input resize-none"
                  />

                  <div className="pt-sm flex flex-wrap items-center justify-between gap-md">
                    <button
                      type="submit"
                      disabled={isSendingContact}
                      className="btn-thursina group/btn inline-flex items-center gap-2 rounded-xl bg-champagne-gold text-[#073A2C] px-8 py-3.5 font-display text-[14px] sm:text-[15px] font-bold disabled:opacity-60"
                    >
                      {isSendingContact ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Mengirim...</span>
                        </>
                      ) : (
                        <>
                          <Send className="w-4 h-4" strokeWidth={2} />
                          <span>Kirim Pesan</span>
                        </>
                      )}
                    </button>

                    <Link
                      to="/kontak"
                      className="font-display text-[13px] font-bold text-primary hover:text-primary-hover"
                    >
                      Buka Halaman Kontak Lengkap &rarr;
                    </Link>
                  </div>
                </form>
              </div>
            </BentoReveal>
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
            {/\.(mp4|webm|ogg)(\?|$)/i.test(activeVideoUrl) ? (
              <video src={activeVideoUrl} controls autoPlay playsInline className="w-full h-full object-contain" />
            ) : (
              <iframe
                src={activeVideoUrl}
                title={video?.title || 'Sinema Pesantren'}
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
