import { useQuery } from '@tanstack/react-query';
import { Building2 } from 'lucide-react';
import * as LucideIcons from 'lucide-react';
import api from '../../lib/api';
import Skeleton from '../../components/ui/Skeleton';
import SEO from '../../components/SEO';
import EditorialPageHeader from '../../components/ui/EditorialPageHeader';
import { BentoReveal, BentoSpotlightCard, ScrollGradientText } from '../../components/motion/ScrollEffects';

interface Facility {
  id: number;
  title: string;
  slug: string;
  description: string;
  image_url: string | null;
  icon: string | null;
}

export default function Fasilitas() {
  const { data: facilities = [], isLoading } = useQuery<Facility[]>({
    queryKey: ['public-facilities'],
    queryFn: async () => {
      const response = await api.get('/public/facilities');
      return response.data;
    },
  });

  const getIcon = (iconName: string | null) => {
    if (!iconName) return <Building2 className="w-5 h-5" strokeWidth={1.5} />;
    const IconComponent = (LucideIcons as unknown as Record<string, React.ComponentType<{ className?: string; strokeWidth?: number }>>)[iconName];
    return IconComponent ? <IconComponent className="w-5 h-5" strokeWidth={1.5} /> : <Building2 className="w-5 h-5" strokeWidth={1.5} />;
  };

  return (
    <div className="bg-surface-canvas min-h-screen pb-section">
      <SEO
        title="Fasilitas Pesantren"
        description="Jelajahi berbagai sarana dan prasarana modern yang mendukung proses belajar mengajar dan kenyamanan santri di pesantren kami."
      />

      <EditorialPageHeader
        eyebrow="Sarana & Prasarana"
        title="Fasilitas Pesantren"
        subtitle="Lingkungan belajar yang aman, asri, dan terpadu untuk mendukung pertumbuhan keilmuan serta kenyamanan santri."
        breadcrumbs={[{ label: 'Profil', path: '/profil' }, { label: 'Fasilitas' }]}
      />

      <section className="max-w-[1200px] mx-auto px-md sm:px-xl pt-2xl">
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-lg">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="space-y-sm">
                <Skeleton height="220px" className="rounded-xl" />
                <Skeleton width="60%" height="22px" />
                <Skeleton width="90%" height="16px" />
              </div>
            ))}
          </div>
        ) : facilities.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-lg">
            {facilities.map((facility, idx) => (
              <BentoReveal key={facility.id} delay={idx * 70}>
                <BentoSpotlightCard className="h-full rounded-xl bg-surface border border-outline-subtle shadow-[0_12px_40px_-12px_rgba(29,29,31,0.05)] overflow-hidden flex flex-col group">
                  <div className="relative h-56 bg-surface-subtle overflow-hidden">
                    {facility.image_url ? (
                      <img
                        src={facility.image_url}
                        alt={facility.title}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-primary/20">
                        <Building2 className="w-16 h-16" strokeWidth={1.25} />
                      </div>
                    )}
                    <div className="absolute bottom-md left-md w-10 h-10 rounded-full bg-surface/90 backdrop-blur-md border border-outline-subtle flex items-center justify-center text-primary shadow-sm">
                      {getIcon(facility.icon)}
                    </div>
                  </div>

                  <div className="p-lg flex-1 flex flex-col gap-xs">
                    <h2 className="font-title text-[17px] font-semibold text-on-surface group-hover:text-primary transition-colors">
                      {facility.title}
                    </h2>
                    <p className="font-body text-[14px] leading-[22px] text-on-surface-muted line-clamp-3">
                      {facility.description}
                    </p>
                  </div>
                </BentoSpotlightCard>
              </BentoReveal>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl bg-surface border border-outline-subtle p-2xl text-center">
            <Building2 className="w-12 h-12 text-on-surface-muted/30 mx-auto mb-md" strokeWidth={1.25} />
            <p className="font-body text-[15px] text-on-surface-muted">Belum ada data fasilitas yang dipublikasikan.</p>
          </div>
        )}

        <div className="mt-2xl pt-2xl border-t border-outline-subtle text-center max-w-[780px] mx-auto">
          <ScrollGradientText
            text="Setiap sudut pesantren dirancang untuk ketenangan beribadah"
            accentText="dan fokus menuntut ilmu tanpa meninggalkan nilai kepesantrenan."
            className="font-display text-[22px] sm:text-[28px] leading-[1.3] tracking-[-0.025em] font-semibold"
          />
        </div>
      </section>
    </div>
  );
}
