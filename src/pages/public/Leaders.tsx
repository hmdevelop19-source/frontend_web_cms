import { useEffect, useState } from 'react';
import { History, Users } from 'lucide-react';
import api from '../../lib/api';
import { getImageUrl } from '../../lib/utils';
import { useSeoMeta } from '../../hooks/useSeoMeta';
import { useSettingsStore } from '../../store/settingsStore';
import EditorialPageHeader from '../../components/ui/EditorialPageHeader';
import Skeleton from '../../components/ui/Skeleton';
import { BentoReveal, BentoSpotlightCard, ScrollGradientText } from '../../components/motion/ScrollEffects';

interface Leader {
  id: number;
  name: string;
  photo: string | null;
  period: string;
  sort_order: number;
}

export default function Leaders() {
  const [leaders, setLeaders] = useState<Leader[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { settings } = useSettingsStore();
  const siteName = settings?.site_name || 'PP. Miftahul Ulum Panyeppen';

  useSeoMeta({
    title: `Silsilah Pengasuh — ${siteName}`,
    description: `Mengenal silsilah kepemimpinan dan perjuangan para Masyayikh ${siteName} dari masa ke masa.`,
    type: 'website',
    siteName,
  });

  useEffect(() => {
    const fetchLeaders = async () => {
      try {
        const response = await api.get('/public/leaders');
        setLeaders(Array.isArray(response.data) ? response.data : []);
      } catch (error) {
        console.error('Error fetching leaders:', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchLeaders();
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="bg-surface-canvas w-full pb-section min-h-screen">
      <EditorialPageHeader
        eyebrow="Jejak Kepemimpinan"
        title="Silsilah Pengasuh"
        subtitle="Untaian sanad perjuangan dan kepemimpinan para Masyayikh yang telah mendedikasikan hidupnya demi tegaknya keilmuan dan adab."
        breadcrumbs={[{ label: 'Profil', path: '/profil' }, { label: 'Silsilah Pengasuh' }]}
      />

      <section className="max-w-[1200px] mx-auto px-md sm:px-xl pt-2xl">
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-xl">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} height="420px" className="rounded-2xl" />
            ))}
          </div>
        ) : leaders.length === 0 ? (
          <div className="rounded-2xl bg-surface border border-outline-subtle p-2xl text-center">
            <div className="w-16 h-16 rounded-full bg-surface-subtle flex items-center justify-center mx-auto mb-md text-on-surface-muted/40">
              <Users className="w-8 h-8" strokeWidth={1.5} />
            </div>
            <p className="font-body text-[15px] text-on-surface-muted">Data pengasuh belum tersedia.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-xl">
            {leaders.map((leader, idx) => (
              <BentoReveal key={leader.id} delay={idx * 70}>
                <BentoSpotlightCard className="rounded-2xl bg-surface border border-outline-subtle shadow-[0_12px_40px_-12px_rgba(29,29,31,0.06)] overflow-hidden group h-full flex flex-col">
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
                    <span className="absolute top-md right-md inline-flex items-center rounded-full bg-surface/90 backdrop-blur-md border border-outline-subtle px-md py-xs font-label text-[12px] font-medium text-primary tabular-nums">
                      Pengasuh Ke-{leader.sort_order || idx + 1}
                    </span>
                  </div>

                  <div className="p-lg flex flex-col gap-sm flex-1 justify-between">
                    <h2 className="font-headline text-[20px] leading-[26px] tracking-[-0.015em] font-semibold text-on-surface">
                      {leader.name}
                    </h2>
                    <div className="inline-flex items-center gap-xs font-label text-[12px] text-on-surface-muted bg-surface-subtle border border-outline-subtle px-sm py-xs rounded-full w-fit tabular-nums">
                      <History className="w-3.5 h-3.5 text-champagne-gold" strokeWidth={1.5} />
                      <span>Masa Khidmat: {leader.period}</span>
                    </div>
                  </div>
                </BentoSpotlightCard>
              </BentoReveal>
            ))}
          </div>
        )}

        <BentoReveal className="mt-2xl pt-2xl border-t border-outline-subtle text-center max-w-2xl mx-auto">
          <ScrollGradientText
            text="“Masyayikh adalah lentera yang takkan pernah padam cahayanya;"
            accentText="sanad ilmunya terus mengalir menjaga langkah para santri.”"
            className="font-display text-[20px] sm:text-[24px] leading-[32px] tracking-[-0.02em] font-semibold text-pretty"
          />
        </BentoReveal>
      </section>
    </div>
  );
}
