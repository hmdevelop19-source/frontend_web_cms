import { useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Calendar, Edit3, Plus } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import api from '../../lib/api';
import SEO from '../../components/SEO';
import EditorialPageHeader from '../../components/ui/EditorialPageHeader';
import Skeleton from '../../components/ui/Skeleton';
import { BentoReveal } from '../../components/motion/ScrollEffects';
import { useAuthStore } from '../../store/authStore';
import { findMenuByPath, pagePath } from '../../lib/pages';
import type { Menu, Page } from '../../types';

export default function PageDetail() {
  const { slug } = useParams<{ slug: string }>();

  const canEdit = useAuthStore((state) => state.canAccess)('pages');

  // Query yang sama dengan PublicLayout, jadi tidak ada permintaan tambahan
  const { data: menus = [] } = useQuery<Menu[]>({
    queryKey: ['public-menus'],
    queryFn: async () => (await api.get('/public/menus')).data,
  });

  const { data: page, isLoading, error } = useQuery<Page>({
    queryKey: ['public-page', slug],
    queryFn: async () => {
      const response = await api.get(`/public/pages/${slug}`);
      return response.data;
    },
    retry: (count, err) => (err as { response?: { status?: number } }).response?.status !== 404 && count < 2,
  });

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  if (isLoading) {
    return (
      <div className="bg-surface min-h-screen pb-section">
        <div className="px-3 sm:px-6 pt-3 sm:pt-5">
          <div className="rounded-[24px] sm:rounded-[34px] h-56 bg-primary animate-pulse" />
        </div>
        <div className="max-w-[960px] mx-auto px-md sm:px-xl py-2xl space-y-lg">
          <Skeleton height="360px" className="rounded-2xl" />
        </div>
      </div>
    );
  }

  if (error || !page) {
    return (
      <div className="bg-surface min-h-screen pb-section">
        <div className="h-24 bg-primary w-full" aria-hidden="true" />
        <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-md py-3xl">
          <h1 className="font-headline text-[28px] font-semibold text-on-surface mb-sm">Halaman Tidak Ditemukan</h1>
          <p className="font-body text-[15px] text-on-surface-muted mb-lg">
            Halaman profil yang Anda cari tidak tersedia.
          </p>
          <div className="flex flex-wrap justify-center gap-sm">
            <Link
              to="/profil"
              className="inline-flex items-center gap-xs rounded-xl bg-primary text-on-primary px-xl py-2.5 font-display text-[14px] font-bold hover:bg-primary-hover transition-colors"
            >
              <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
              <span>Kembali ke Profil</span>
            </Link>
            {canEdit && (
              <Link
                to={`/admin/pages/create?slug=${encodeURIComponent(slug ?? '')}`}
                className="inline-flex items-center gap-xs rounded-xl border border-primary-border text-primary px-xl py-2.5 font-display text-[14px] font-bold hover:bg-primary-tint transition-colors"
              >
                <Plus className="w-4 h-4" strokeWidth={1.5} />
                <span>Buat Laman Ini</span>
              </Link>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Judul kecil, breadcrumb, dan laman terkait mengikuti susunan Manajemen Navigasi
  const placement = findMenuByPath(menus, pagePath(page.slug));
  const parent = placement?.parent;
  const currentLabel = placement?.menu.label ?? page.title;
  const siblings = parent?.children ?? placement?.menu.children ?? [];

  const pageSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: page.title,
    description: page.meta_description || page.content?.replace(/<[^>]+>/g, '').slice(0, 160),
    publisher: {
      '@type': 'Organization',
      name: 'PP. Miftahul Ulum Panyeppen',
    },
  };

  return (
    <div className="bg-surface-canvas min-h-screen pb-section">
      <SEO
        title={page.meta_title || page.title}
        description={page.meta_description || page.content?.replace(/<[^>]+>/g, '').slice(0, 160)}
        image={page.image_url}
        type="article"
        structuredData={pageSchema}
      />

      <EditorialPageHeader
        eyebrow={parent?.label ?? (placement ? currentLabel : 'Profil Lembaga')}
        title={page.title}
        breadcrumbs={[
          ...(parent
            ? [{ label: parent.label, path: parent.url }]
            : placement
              ? []
              : [{ label: 'Profil Lembaga', path: '/profil' }]),
          { label: currentLabel },
        ]}
        align="left"
      >
        {canEdit && (
          <Link
            to={`/admin/pages/edit/${page.id}`}
            className="inline-flex items-center gap-xs rounded-xl bg-white/12 hover:bg-white/20 border border-white/20 text-white px-lg py-2 font-label text-[13px] font-semibold transition-colors"
          >
            <Edit3 className="w-3.5 h-3.5" strokeWidth={1.75} />
            <span>Edit Laman</span>
          </Link>
        )}
      </EditorialPageHeader>

      <section className="max-w-[960px] mx-auto px-md sm:px-xl pt-xl">
        {siblings.length > 1 && (
          <nav aria-label={parent?.label ?? currentLabel} className="flex flex-wrap gap-xs mb-lg">
            {siblings.map((item) => {
              const isCurrent = item.url === pagePath(page.slug);
              return (
                <Link
                  key={item.id}
                  to={item.url}
                  aria-current={isCurrent ? 'page' : undefined}
                  className={`px-lg py-2 rounded-full border font-label text-[13px] font-semibold transition-colors ${
                    isCurrent
                      ? 'bg-primary text-on-primary border-primary'
                      : 'bg-surface text-on-surface-muted border-outline-subtle hover:text-primary hover:border-primary-border'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        )}

        {page.image_url && (
          <BentoReveal className="mb-xl rounded-2xl overflow-hidden border border-outline-subtle shadow-[0_20px_50px_-15px_rgba(29,29,31,0.1)]">
            <img src={page.image_url} alt={page.title} className="w-full max-h-[420px] object-cover block" />
          </BentoReveal>
        )}

        <BentoReveal>
          <div className="rounded-2xl bg-surface border border-outline-subtle p-lg sm:p-2xl shadow-[0_12px_40px_-12px_rgba(29,29,31,0.05)]">
            <article className="prose prose-lg max-w-none">
              <div dangerouslySetInnerHTML={{ __html: page.content }} />
            </article>

            <div className="mt-2xl pt-lg border-t border-outline-subtle flex flex-col sm:flex-row items-start sm:items-center justify-between gap-md">
              <Link
                to={parent?.url ?? '/profil'}
                className="inline-flex items-center gap-xs font-label text-[14px] font-medium text-primary hover:text-primary-hover"
              >
                <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
                <span>Kembali ke {parent?.label ?? 'Profil'}</span>
              </Link>

              <div className="inline-flex items-center gap-xs font-label text-[12px] text-on-surface-muted tabular-nums">
                <Calendar className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>
                  Diperbarui{' '}
                  {new Date(page.updated_at).toLocaleDateString('id-ID', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </span>
              </div>
            </div>
          </div>
        </BentoReveal>
      </section>
    </div>
  );
}
