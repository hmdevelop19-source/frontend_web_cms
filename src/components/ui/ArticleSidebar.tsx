import { useState } from 'react';
import { ArrowRight, Building2, Calendar, Globe, GraduationCap, Play, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import api from '../../lib/api';
import { getImageUrl, getYouTubeID } from '../../lib/utils';
import { useSettingsStore } from '../../store/settingsStore';
import { formatHijriArabic, gregorianToHijri, type HijriCalendarApiResponse } from '../../lib/hijriCalendar';
import EditorialCover from './EditorialCover';
import { BentoReveal } from '../motion/ScrollEffects';
import type { HomeData, PaginatedResponse, Post } from '../../types';

interface CategoryItem {
  id: number;
  name: string;
  slug: string;
}

interface ArticleSidebarProps {
  currentPostId?: number;
  onPlayVideo?: (embedUrl: string) => void;
}

/**
 * 4-card editorial article sidebar inspired by Thursina IIBS:
 * Categories, Popular/Recent tabbed posts, Upcoming Events, and Panyeppen Fact.
 */
export default function ArticleSidebar({ currentPostId, onPlayVideo }: ArticleSidebarProps) {
  const [activeTab, setActiveTab] = useState<'popular' | 'recent'>('popular');
  const { settings } = useSettingsStore();

  const { data: categories = [] } = useQuery<CategoryItem[]>({
    queryKey: ['public-categories'],
    queryFn: async () => {
      const response = await api.get('/public/categories');
      return response.data;
    },
  });

  const { data: postsData } = useQuery<PaginatedResponse<Post>>({
    queryKey: ['sidebar-posts', currentPostId],
    queryFn: async () => {
      const response = await api.get('/public/posts', { params: { page: 1 } });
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

  const { data: hijriCalendarData } = useQuery<HijriCalendarApiResponse>({
    queryKey: ['public-hijri-calendar'],
    queryFn: async () => {
      const response = await api.get('/public/hijri-calendar');
      return response.data;
    },
    staleTime: 6 * 60 * 60 * 1000,
  });

  const allPosts = (postsData?.data || []).filter((p) => p.id !== currentPostId);
  const popularPosts = allPosts.slice(0, 3);
  const recentPosts = [...allPosts].reverse().slice(0, 3);
  const displayedPosts = activeTab === 'popular' ? popularPosts : recentPosts;

  const agendas = homeData?.agendas || [];

  const stats = [
    {
      label: 'Santri Aktif',
      val:
        settings?.stats_santri ||
        (homeData?.stats?.santri && homeData.stats.santri !== '3.275' ? homeData.stats.santri : '1.589'),
      icon: Users,
    },
    {
      label: 'Asatidz',
      val:
        settings?.stats_asatidz ||
        (homeData?.stats?.asatidz && homeData.stats.asatidz !== '214' ? homeData.stats.asatidz : '120'),
      icon: GraduationCap,
    },
    {
      label: 'Alumni',
      val: settings?.stats_alumni || homeData?.stats?.alumni || '12.4k',
      icon: Globe,
    },
    {
      label: 'Institusi',
      val:
        settings?.stats_institusi ||
        (homeData?.stats?.institusi && homeData.stats.institusi !== '6' ? homeData.stats.institusi : '5'),
      icon: Building2,
    },
  ];

  const video = homeData?.featured_video;
  const rawVideoUrl = video?.youtube_url || video?.video_url || '';
  const rawVideoId = getYouTubeID(rawVideoUrl);
  const videoId = rawVideoId && rawVideoId !== 'dQw4w9WgXcQ' ? rawVideoId : null;
  const videoUrl = rawVideoId === 'dQw4w9WgXcQ' ? '' : rawVideoUrl;
  const embedUrl = videoId ? `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0` : videoUrl;

  return (
    <aside className="lg:col-span-4 lg:sticky lg:top-24 flex flex-col gap-lg">
      {/* 1. Categories Card */}
      <BentoReveal delay={40}>
        <section className="rounded-[24px] bg-surface border border-primary/14 p-6 shadow-[0_10px_30px_-16px_rgba(11,79,60,0.08)]">
          <h2 className="font-display text-[20px] font-extrabold text-primary mb-4">Kategori</h2>

          {categories.length > 0 ? (
            <div className="divide-y divide-primary/10">
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  to={`/publikasi?category=${cat.slug}`}
                  className="group flex items-center gap-3 py-3 text-[14px] font-medium text-primary hover:text-primary-hover transition-colors"
                >
                  <span className="w-6 h-6 rounded-full border border-champagne-gold/70 bg-champagne-gold/10 text-champagne-gold flex items-center justify-center shrink-0 group-hover:bg-champagne-gold group-hover:text-primary-deep transition-colors">
                    <ArrowRight className="w-3 h-3" strokeWidth={2.2} aria-hidden="true" />
                  </span>
                  <span className="truncate">{cat.name}</span>
                </Link>
              ))}
            </div>
          ) : (
            <p className="font-body text-[13px] text-on-surface-muted">Belum ada kategori tersedia.</p>
          )}
        </section>
      </BentoReveal>

      {/* 2. Popular Post / Recent Post Tabbed Card */}
      <BentoReveal delay={80}>
        <section className="rounded-[24px] bg-surface border border-primary/14 p-6 shadow-[0_10px_30px_-16px_rgba(11,79,60,0.08)] flex flex-col gap-5">
          <div className="flex items-center gap-2 border-b border-primary/10 pb-3">
            <button
              type="button"
              onClick={() => setActiveTab('popular')}
              className={`px-4 py-2 rounded-xl font-display text-[13px] font-bold transition-colors ${
                activeTab === 'popular'
                  ? 'bg-champagne-gold text-primary-deep shadow-xs'
                  : 'text-on-surface-muted hover:text-primary'
              }`}
            >
              Populer
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('recent')}
              className={`px-4 py-2 rounded-xl font-display text-[13px] font-bold transition-colors ${
                activeTab === 'recent'
                  ? 'bg-champagne-gold text-primary-deep shadow-xs'
                  : 'text-on-surface-muted hover:text-primary'
              }`}
            >
              Terbaru
            </button>
          </div>

          <div className="flex flex-col gap-4">
            {displayedPosts.length > 0 ? (
              displayedPosts.map((item, idx) => {
                const thumb = item.cover_image_obj?.file_path || item.cover_image;
                return (
                  <Link
                    key={item.id}
                    to={`/berita/${item.slug}`}
                    className="group flex items-start gap-3.5 rounded-xl hover:bg-surface-tinted/50 p-1 -m-1 transition-colors"
                  >
                    {thumb ? (
                      <img
                        src={getImageUrl(thumb)}
                        alt={item.title}
                        loading="lazy"
                        className="w-16 h-16 rounded-xl object-cover shrink-0 bg-surface-subtle"
                      />
                    ) : (
                      <EditorialCover compact variant={idx} className="w-16 h-16 rounded-xl shrink-0" />
                    )}

                    <div className="flex flex-col gap-1 min-w-0">
                      <h3 className="font-display text-[13px] leading-[19px] font-bold text-primary group-hover:text-primary-hover transition-colors line-clamp-2">
                        {item.title}
                      </h3>
                      <span className="font-label text-[12px] text-on-surface-muted tabular-nums">
                        {new Date(item.published_at || item.created_at).toLocaleDateString('id-ID', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </span>
                    </div>
                  </Link>
                );
              })
            ) : (
              <p className="font-body text-[13px] text-on-surface-muted">Belum ada artikel lainnya.</p>
            )}
          </div>
        </section>
      </BentoReveal>

      {/* 3. Upcoming Events (Agenda Mendatang) Card */}
      <BentoReveal delay={120}>
        <section className="rounded-[24px] bg-surface border border-primary/14 p-5 shadow-[0_10px_30px_-16px_rgba(11,79,60,0.08)] flex flex-col gap-4">
          <div className="w-full rounded-full bg-champagne-gold text-primary-deep py-2.5 px-4 text-center font-display text-[14px] font-extrabold tracking-tight">
            Agenda Mendatang
          </div>

          {agendas.length > 0 ? (
            <div className="divide-y divide-primary/10 px-1">
              {agendas.slice(0, 3).map((item) => {
                const iso = item.event_date ? item.event_date.slice(0, 10) : '';
                const hijri = iso ? gregorianToHijri(iso, hijriCalendarData?.taqwim) : null;

                return (
                  <Link
                    key={item.id}
                    to={`/agenda/${item.slug}`}
                    className="group block py-3 first:pt-1 last:pb-1"
                  >
                    <h3 className="font-display text-[14px] font-bold text-primary group-hover:text-primary-hover transition-colors leading-snug">
                      {item.title}
                    </h3>
                    <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 font-label text-[12px] text-on-surface-muted tabular-nums">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-champagne-gold" strokeWidth={1.75} aria-hidden="true" />
                        {new Date(item.event_date).toLocaleDateString('id-ID', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </span>
                      {hijri && (
                        <span
                          dir="rtl"
                          lang="ar"
                          style={{ fontFamily: '"Noto Naskh Arabic", "Inter", sans-serif' }}
                          className="text-[11px] text-primary/80"
                        >
                          · {formatHijriArabic(hijri)}
                        </span>
                      )}
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : (
            <Link
              to="/agenda"
              className="px-1 py-1 text-[13px] font-medium text-primary hover:underline text-center"
            >
              Lihat Kalender Agenda Pesantren &rarr;
            </Link>
          )}
        </section>
      </BentoReveal>

      {/* 4. Panyeppen Fact (Thursina Fact style) + Optional Sinema Video Card */}
      <BentoReveal delay={160}>
        <section className="rounded-[24px] bg-surface border border-primary/14 p-5 shadow-[0_10px_30px_-16px_rgba(11,79,60,0.08)] flex flex-col gap-4">
          <div className="w-full rounded-full bg-champagne-gold text-primary-deep py-2.5 px-4 text-center font-display text-[14px] font-extrabold tracking-tight">
            Fakta Panyeppen
          </div>

          <div className="grid grid-cols-2 gap-3 px-1">
            {stats.map((st) => {
              const Icon = st.icon;
              return (
                <div
                  key={st.label}
                  className="rounded-2xl bg-surface-tinted/70 border border-primary/10 p-3 flex flex-col gap-1"
                >
                  <div className="flex items-center gap-1.5 text-champagne-gold">
                    <Icon className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />
                    <span className="font-label text-[11px] font-medium text-on-surface-muted">{st.label}</span>
                  </div>
                  <span className="font-display text-[19px] font-extrabold text-primary tabular-nums">{st.val}</span>
                </div>
              );
            })}
          </div>

          {videoUrl && onPlayVideo && (
            <button
              type="button"
              onClick={() => onPlayVideo(embedUrl)}
              className="mt-1 w-full inline-flex items-center justify-center gap-2 rounded-xl bg-primary text-white py-2.5 px-4 font-display text-[13px] font-bold hover:bg-primary-hover transition-colors"
            >
              <Play className="w-3.5 h-3.5 fill-current text-champagne-gold" strokeWidth={1.75} aria-hidden="true" />
              <span>Tonton Sinema Pesantren</span>
            </button>
          )}
        </section>
      </BentoReveal>

      {/* 5. Banner promosi dari Pengaturan > Banner Sidebar */}
      {(settings?.sidebar_banner_image || settings?.sidebar_banner_title) && (
        <BentoReveal delay={200}>
          <a
            href={settings.header_button_url || '/kontak'}
            className="relative block min-h-[320px] rounded-[24px] overflow-hidden bg-primary-deep group"
          >
            {settings.sidebar_banner_image && (
              <img
                src={getImageUrl(settings.sidebar_banner_image)}
                alt=""
                loading="lazy"
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            )}
            <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/75 to-transparent" />
            <span className="absolute inset-x-0 bottom-0 p-6 flex flex-col gap-2">
              {settings.sidebar_banner_label && (
                <span className="font-label text-[12px] font-semibold text-champagne-gold">
                  {settings.sidebar_banner_label}
                </span>
              )}
              <span className="font-display text-[20px] leading-[26px] font-extrabold text-white">
                {settings.sidebar_banner_title}
              </span>
            </span>
          </a>
        </BentoReveal>
      )}
    </aside>
  );
}
