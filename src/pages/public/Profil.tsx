import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Compass, ShieldCheck, Target, Users } from 'lucide-react';
import api from '../../lib/api';
import { useSeoMeta } from '../../hooks/useSeoMeta';
import { useSettingsStore } from '../../store/settingsStore';
import { getImageUrl } from '../../lib/utils';
import EditorialPageHeader from '../../components/ui/EditorialPageHeader';
import Skeleton from '../../components/ui/Skeleton';
import { BentoReveal, BentoSpotlightCard, ParallaxFrame, ScrollGradientText } from '../../components/motion/ScrollEffects';

interface PageContent {
  title?: string;
  content?: string;
  image_url?: string | null;
}

interface Leader {
  id: number;
  name: string;
  photo: string | null;
  period: string;
  sort_order: number;
}

export default function Profil() {
  const [sejarah, setSejarah] = useState<PageContent | null>(null);
  const [visiMisi, setVisiMisi] = useState<PageContent | null>(null);
  const [misiStrategis, setMisiStrategis] = useState<PageContent | null>(null);
  const [leaders, setLeaders] = useState<Leader[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { settings } = useSettingsStore();
  const siteName = settings?.site_name || 'PP. Miftahul Ulum Panyeppen';

  useSeoMeta({
    title: `Profil Lembaga — ${siteName}`,
    description:
      settings?.site_description ||
      `Mengenal lebih dekat sejarah, visi, misi, dan nilai-nilai unggulan ${siteName}.`,
    type: 'website',
    siteName,
    keywords: `profil pesantren, sejarah, visi misi, ${siteName}`,
  });

  useEffect(() => {
    const fetchPages = async () => {
      try {
        const [sejRes, vmRes, misiRes, leadersRes] = await Promise.all([
          api.get('/public/pages/sejarah').catch(() => ({ data: null })),
          api.get('/public/pages/visi-misi').catch(() => ({ data: null })),
          api.get('/public/pages/misi-strategis').catch(() => ({ data: null })),
          api.get('/public/leaders').catch(() => ({ data: [] })),
        ]);
        setSejarah(sejRes.data);
        setVisiMisi(vmRes.data);
        setMisiStrategis(misiRes.data);
        setLeaders(Array.isArray(leadersRes.data) ? leadersRes.data : []);
      } catch (error) {
        console.error('Error fetching profil pages:', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchPages();
    window.scrollTo(0, 0);
  }, []);

  if (isLoading) {
    return (
      <div className="bg-surface-canvas min-h-screen py-2xl">
        <div className="max-w-[1200px] mx-auto px-md sm:px-xl space-y-xl">
          <Skeleton height="180px" className="rounded-2xl" />
          <Skeleton height="360px" className="rounded-2xl" />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-xl">
            <Skeleton height="300px" className="rounded-xl" />
            <Skeleton height="300px" className="rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-surface-canvas w-full pb-section">
      <EditorialPageHeader
        eyebrow="Tentang Kami"
        title="Jejak & Visi Pesantren"
        subtitle="Mengenal lebih dekat sejarah, visi keilmuan, dan misi strategis PP. Miftahul Ulum Panyeppen dalam membentuk generasi rabbani."
        breadcrumbs={[{ label: 'Profil Lembaga' }]}
      />

      <section className="max-w-[1200px] mx-auto px-md sm:px-xl pt-2xl space-y-2xl">
        {/* Sejarah Singkat */}
        <BentoReveal>
          <BentoSpotlightCard className="rounded-2xl bg-surface border border-outline-subtle shadow-[0_12px_40px_-12px_rgba(29,29,31,0.06)] overflow-hidden">
            <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
              <div className="lg:col-span-6 p-lg sm:p-2xl flex flex-col justify-center gap-md">
                <span className="inline-flex items-center gap-xs font-label text-[12px] font-medium text-primary">
                  <BookOpen className="w-4 h-4 text-champagne-gold" strokeWidth={1.5} />
                  <span>Sejarah Institusi</span>
                </span>

                <h2 className="font-headline text-[24px] sm:text-[32px] leading-[1.2] tracking-[-0.025em] font-semibold text-on-surface">
                  {sejarah?.title || 'Pusat Pendidikan & Peradaban Umat'}
                </h2>

                <div className="font-body text-[15px] leading-[24px] text-on-surface-muted line-clamp-5">
                  {sejarah?.content ? (
                    <div dangerouslySetInnerHTML={{ __html: sejarah.content }} />
                  ) : (
                    <p>
                      Berangkat dari keyakinan kuat bahwa kedalaman turats dan kemajuan IPTEK modern berjalan selaras,
                      PP. Miftahul Ulum Panyeppen mendedikasikan diri untuk melahirkan santri yang beradab, cerdas,
                      dan siap menjawab tantangan zaman.
                    </p>
                  )}
                </div>

                <div className="pt-xs">
                  <Link
                    to="/profil/sejarah"
                    className="inline-flex items-center gap-xs rounded-full bg-primary text-on-primary px-lg py-2.5 font-label text-[13px] font-medium hover:bg-primary-hover transition-colors duration-150 group"
                  >
                    <span>Timeline Perjalanan</span>
                    <ArrowRight
                      className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-1"
                      strokeWidth={1.5}
                    />
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-6 bg-surface-subtle min-h-[280px] sm:min-h-[380px] relative overflow-hidden">
                <ParallaxFrame speed={0.08} scaleRange={0.03} className="w-full h-full">
                  {sejarah?.image_url ? (
                    <img
                      src={sejarah.image_url}
                      alt={sejarah.title || 'Sejarah Pesantren'}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center gap-sm bg-gradient-to-br from-primary-tint via-surface-subtle to-outline-subtle">
                      <div className="w-16 h-16 rounded-full bg-surface border border-outline-subtle flex items-center justify-center text-primary">
                        <BookOpen className="w-7 h-7" strokeWidth={1.5} />
                      </div>
                      <span className="font-label text-[12px] text-on-surface-muted">Arsip Sejarah Panyeppen</span>
                    </div>
                  )}
                </ParallaxFrame>
              </div>
            </div>
          </BentoSpotlightCard>
        </BentoReveal>

        {/* Visi & Misi */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-xl items-stretch">
          <BentoReveal delay={60}>
            <BentoSpotlightCard className="h-full rounded-2xl bg-surface border border-primary-border p-lg sm:p-2xl shadow-[0_12px_40px_-12px_rgba(11,79,60,0.08)] flex flex-col gap-lg">
              <div className="w-12 h-12 rounded-full bg-primary-tint border border-primary-border flex items-center justify-center text-primary">
                <Target className="w-5 h-5" strokeWidth={1.5} />
              </div>
              <div className="flex flex-col gap-xs">
                <span className="font-label text-[12px] font-medium text-champagne-gold">Arah &amp; Tujuan</span>
                <h2 className="font-headline text-[24px] sm:text-[28px] leading-[34px] tracking-[-0.02em] font-semibold text-on-surface">
                  Visi Utama
                </h2>
              </div>
              <div className="font-body text-[16px] sm:text-[18px] leading-[28px] text-on-surface-muted">
                {visiMisi?.content ? (
                  <div dangerouslySetInnerHTML={{ __html: visiMisi.content }} className="prose max-w-none" />
                ) : (
                  <p>
                    “Menjadi pusat pendidikan dan pengabdian institusi terkemuka yang berwawasan Islam Ahlussunnah wal
                    Jama’ah dalam memadukan kedalaman ilmu agama dan penguasaan IPTEKS demi kemaslahatan umat.”
                  </p>
                )}
              </div>
            </BentoSpotlightCard>
          </BentoReveal>

          <BentoReveal delay={120}>
            <BentoSpotlightCard className="h-full rounded-2xl bg-surface border border-outline-subtle p-lg sm:p-2xl shadow-[0_12px_40px_-12px_rgba(29,29,31,0.05)] flex flex-col gap-lg">
              <div className="w-12 h-12 rounded-full bg-surface-subtle border border-outline-subtle flex items-center justify-center text-primary">
                <Compass className="w-5 h-5" strokeWidth={1.5} />
              </div>
              <div className="flex flex-col gap-xs">
                <span className="font-label text-[12px] font-medium text-primary">Langkah Nyata</span>
                <h2 className="font-headline text-[24px] sm:text-[28px] leading-[34px] tracking-[-0.02em] font-semibold text-on-surface">
                  Misi Strategis
                </h2>
              </div>
              {misiStrategis?.content ? (
                <div
                  dangerouslySetInnerHTML={{ __html: misiStrategis.content }}
                  className="prose prose-sm text-on-surface-muted max-w-none"
                />
              ) : (
                <ul className="space-y-md">
                  {[
                    'Menyelenggarakan pendidikan Islam terpadu berbasis sanad turats dan kompetensi abad 21.',
                    'Menerapkan tata kelola pesantren yang transparan, amanah, dan berkelanjutan.',
                    'Membentuk karakter santri yang beradab mulia, mandiri, serta peduli lingkungan.',
                    'Mengembangkan sinergi keilmuan dan pengabdian masyarakat di tingkat lokal hingga global.',
                  ].map((misi, i) => (
                    <li key={i} className="flex items-start gap-md">
                      <div className="w-8 h-8 rounded-full bg-primary-tint border border-primary-border flex items-center justify-center text-primary shrink-0 mt-0.5">
                        <ShieldCheck className="w-4 h-4" strokeWidth={1.5} />
                      </div>
                      <span className="font-body text-[14px] leading-[22px] text-on-surface-muted">{misi}</span>
                    </li>
                  ))}
                </ul>
              )}
            </BentoSpotlightCard>
          </BentoReveal>
        </div>

        {/* Minimalist Scroll-Illuminated Philosophy Statement */}
        <div className="py-xl text-center max-w-[820px] mx-auto">
          <ScrollGradientText
            text="Menjembatani kearifan klasik dan kemajuan teknologi modern"
            accentText="demi terwujudnya peradaban santri yang beradab dan unggul."
            className="font-display text-[22px] sm:text-[30px] leading-[1.3] tracking-[-0.025em] font-semibold"
          />
        </div>

        {/* Silsilah Pengasuh */}
        {leaders.length > 0 && (
          <div className="pt-2xl border-t border-outline-subtle">
            <BentoReveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-md mb-xl">
              <div className="flex flex-col gap-xs">
                <span className="font-label text-[12px] font-medium text-champagne-gold">Masa ke Masa</span>
                <h2 className="font-headline text-[24px] sm:text-[32px] leading-[1.2] tracking-[-0.025em] font-semibold text-on-surface">
                  Silsilah Pengasuh
                </h2>
                <p className="font-body text-[14px] text-on-surface-muted max-w-xl">
                  Mengenang jasa dan perjuangan para Masyayikh yang telah mendedikasikan hidupnya bagi perkembangan
                  pesantren.
                </p>
              </div>

              <Link
                to="/silsilah-pengasuh"
                className="inline-flex items-center gap-xs rounded-full bg-primary text-on-primary px-lg py-2.5 font-label text-[13px] font-medium hover:bg-primary-hover transition-colors w-fit shrink-0"
              >
                <span>Lihat Silsilah Lengkap</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
              </Link>
            </BentoReveal>

            <div className="flex overflow-x-auto sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-lg pb-sm sm:pb-0 -mx-md px-md sm:mx-0 sm:px-0 snap-x snap-mandatory scrollbar-hide">
              {leaders.map((leader, idx) => (
                <BentoReveal key={leader.id} delay={idx * 70} className="min-w-[78%] sm:min-w-0 snap-center">
                  <BentoSpotlightCard className="rounded-xl bg-surface border border-outline-subtle shadow-[0_12px_40px_-12px_rgba(29,29,31,0.05)] overflow-hidden group">
                    <div className="aspect-[3/4] bg-surface-subtle relative overflow-hidden">
                      {leader.photo ? (
                        <img
                          src={getImageUrl(leader.photo)}
                          alt={leader.name}
                          loading="lazy"
                          className="w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-on-surface-muted/30">
                          <Users className="w-16 h-16" strokeWidth={1.25} />
                        </div>
                      )}
                      <span className="absolute top-md left-md inline-flex items-center rounded-full bg-surface/90 backdrop-blur-md border border-outline-subtle text-primary px-sm py-xs font-label text-[11px] font-medium tabular-nums">
                        Pengasuh Ke-{leader.sort_order || idx + 1}
                      </span>
                    </div>
                    <div className="p-md sm:p-lg">
                      <h3 className="font-title text-[16px] font-semibold text-on-surface leading-snug">
                        {leader.name}
                      </h3>
                      <p className="font-label text-[12px] text-on-surface-muted mt-1 tabular-nums">
                        {leader.period}
                      </p>
                    </div>
                  </BentoSpotlightCard>
                </BentoReveal>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
