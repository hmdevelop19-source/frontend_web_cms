import { ArrowRight, Calendar, User } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Post } from '../../types';
import { getImageUrl } from '../../lib/utils';
import EditorialCover from './EditorialCover';
import { BentoReveal } from '../motion/ScrollEffects';

interface PublicationCardProps {
  post: Post;
  index: number;
  basePath?: string;
}

/**
 * Editorial publication card for the 3-column News Pesantren / Publikasi listing grid.
 */
export default function PublicationCard({ post, index, basePath = '/berita' }: PublicationCardProps) {
  const imgPath = post.cover_image_obj?.file_path || post.cover_image;
  const categoryLabel = post.category?.name || 'News Pesantren';
  const excerpt =
    post.excerpt ||
    post.content?.replace(/<[^>]*>?/gm, '').slice(0, 120) ||
    'Klik untuk membaca detail selengkapnya mengenai kabar terbaru pesantren.';

  return (
    <BentoReveal delay={index * 30} className="h-full">
      <Link
        to={`${basePath}/${post.slug}`}
        className="group rounded-2xl bg-surface border border-outline-subtle shadow-[0_12px_36px_-12px_rgba(29,29,31,0.06)] hover:shadow-[0_18px_44px_-12px_rgba(11,79,60,0.12)] hover:-translate-y-0.5 overflow-hidden flex flex-col h-full transition-all duration-150"
      >
        <div className="image-shine relative overflow-hidden bg-surface-subtle h-52">
          {imgPath ? (
            <img
              src={getImageUrl(imgPath)}
              alt={post.title}
              loading="lazy"
              className="w-full h-full object-cover block transition-transform duration-300 ease-out group-hover:scale-[1.03]"
            />
          ) : (
            <EditorialCover title={categoryLabel} variant={index} />
          )}
          <span className="absolute top-md left-md inline-flex items-center rounded-full bg-champagne-gold text-primary-deep px-md py-1 font-label text-[11px] font-bold tracking-wide uppercase shadow-sm">
            {categoryLabel}
          </span>
        </div>

        <div className="p-lg flex flex-col flex-1 justify-between gap-md">
          <div className="flex flex-col gap-xs">
            <div className="flex flex-wrap items-center gap-x-md gap-y-1 font-label text-[12px] font-medium text-on-surface-muted tabular-nums">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-champagne-gold" strokeWidth={1.75} aria-hidden="true" />
                {new Date(post.published_at || post.created_at).toLocaleDateString('id-ID', {
                  day: '2-digit',
                  month: 'short',
                  year: 'numeric',
                })}
              </span>
              <span className="inline-flex items-center gap-1.5 truncate">
                <User className="w-3.5 h-3.5 text-champagne-gold" strokeWidth={1.75} aria-hidden="true" />
                {post.user?.name || 'Redaksi'}
              </span>
            </div>

            <h2 className="font-display text-[17px] sm:text-[18px] leading-[24px] tracking-[-0.015em] font-bold text-primary group-hover:text-primary-hover transition-colors line-clamp-2">
              {post.title}
            </h2>

            <p className="font-body text-[13px] leading-[20px] text-on-surface-muted line-clamp-2">{excerpt}</p>
          </div>

          <span className="inline-flex items-center gap-xs font-label text-[13px] font-bold text-champagne-gold pt-xs">
            <span>Baca Selengkapnya</span>
            <span className="w-5 h-5 rounded-full bg-champagne-gold/15 inline-flex items-center justify-center transition-transform duration-150 group-hover:translate-x-1">
              <ArrowRight className="w-3 h-3" strokeWidth={2} aria-hidden="true" />
            </span>
          </span>
        </div>
      </Link>
    </BentoReveal>
  );
}
