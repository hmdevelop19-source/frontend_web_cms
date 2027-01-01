import { useQuery } from '@tanstack/react-query';
import { ChevronDown, Link2, Lock, Navigation } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../../lib/api';
import { slugInput, slugify, type PageMenuForm } from '../../lib/pages';
import type { Menu } from '../../types';

const inputClass =
  'w-full px-4 py-2.5 bg-surface-subtle/40 border border-outline rounded-xl text-sm text-on-surface focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none disabled:opacity-60';

interface PageSlugFieldProps {
  /** Kosong berarti mengikuti judul. */
  slug: string;
  title: string;
  onChange: (slug: string) => void;
  locked?: boolean;
  /** Alamat yang sudah tersimpan; dipakai untuk memperingatkan perubahan. */
  savedSlug?: string;
}

export function PageSlugField({ slug, title, onChange, locked, savedSlug }: PageSlugFieldProps) {
  return (
    <div className="px-6 py-4 border-b border-outline-subtle space-y-1.5">
      <label htmlFor="page-slug" className="text-xs font-medium text-on-surface-muted flex items-center gap-1.5">
        {locked ? <Lock className="w-3.5 h-3.5" /> : <Link2 className="w-3.5 h-3.5" />} Alamat Laman
      </label>
      <div className="flex items-center rounded-xl border border-outline bg-surface-subtle/40 focus-within:ring-2 focus-within:ring-primary/20 focus-within:border-primary">
        <span className="pl-4 text-sm text-on-surface-muted shrink-0">/profil/</span>
        <input
          id="page-slug"
          type="text"
          value={slug}
          disabled={locked}
          placeholder={slugify(title) || 'judul-laman'}
          onChange={(e) => onChange(slugInput(e.target.value))}
          onBlur={() => onChange(slugify(slug))}
          className="w-full min-w-0 pr-4 py-2.5 bg-transparent text-sm text-on-surface outline-none border-none focus:ring-0 disabled:opacity-60"
        />
      </div>
      <p className="text-[11px] text-on-surface-muted">
        {locked
          ? 'Alamat ini dipakai halaman Profil, jadi tidak bisa diubah.'
          : savedSlug && slug !== savedSlug
            ? 'Menu navigasi akan ikut berubah, tetapi tautan lama yang sudah dibagikan tidak berlaku lagi.'
            : 'Kosongkan untuk mengikuti judul laman.'}
      </p>
    </div>
  );
}

interface PageMenuCardProps {
  value: PageMenuForm;
  onChange: (value: PageMenuForm) => void;
  title: string;
  isDraft: boolean;
  /** Menu yang sedang terhubung dengan laman ini. */
  menuId?: number;
}

export function PageMenuCard({ value, onChange, title, isDraft, menuId }: PageMenuCardProps) {
  const { data: menus = [] } = useQuery<Menu[]>({
    queryKey: ['admin-menus'],
    queryFn: async () => (await api.get('/menus')).data,
  });

  const current = menus.find((m) => m.id === menuId);
  const hasChildren = Boolean(current?.children?.length);
  const parent = menus.find((m) => m.id === value.parent_id);

  return (
    <div className="bg-surface border border-outline-subtle shadow-[0_8px_30px_-12px_rgba(29,29,31,0.05)] rounded-2xl overflow-hidden text-left">
      <div className="border-b border-outline-subtle px-5 py-3.5 bg-surface-subtle/40">
        <h2 className="text-xs font-semibold text-on-surface uppercase tracking-wider flex items-center gap-2">
          <Navigation className="w-3.5 h-3.5 text-primary" /> Menu Navigasi
        </h2>
      </div>
      <div className="p-5 space-y-4">
        <label className="flex items-center justify-between gap-3 cursor-pointer">
          <span className="text-sm font-medium text-on-surface">Tampilkan di menu situs</span>
          <input
            type="checkbox"
            role="switch"
            checked={value.show}
            onChange={(e) => onChange({ ...value, show: e.target.checked })}
            className="sr-only peer"
          />
          <span
            aria-hidden="true"
            className="relative w-11 h-6 shrink-0 rounded-full bg-outline transition-colors peer-checked:bg-primary peer-focus-visible:ring-2 peer-focus-visible:ring-primary/40 after:absolute after:top-0.5 after:left-0.5 after:w-5 after:h-5 after:rounded-full after:bg-white after:transition-transform peer-checked:after:translate-x-5"
          />
        </label>

        {value.show && (
          <>
            <div className="space-y-2">
              <label htmlFor="menu-label" className="text-xs font-medium text-on-surface-muted block">
                Nama di menu
              </label>
              <input
                id="menu-label"
                type="text"
                value={value.label}
                maxLength={255}
                placeholder={title || 'Mengikuti judul laman'}
                onChange={(e) => onChange({ ...value, label: e.target.value })}
                className={inputClass}
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="menu-parent" className="text-xs font-medium text-on-surface-muted block">
                Letak
              </label>
              <div className="relative">
                <select
                  id="menu-parent"
                  value={value.parent_id ?? ''}
                  disabled={hasChildren}
                  onChange={(e) => onChange({ ...value, parent_id: e.target.value ? Number(e.target.value) : null })}
                  className={`${inputClass} appearance-none pr-10`}
                >
                  <option value="">Menu utama</option>
                  {menus
                    .filter((m) => m.id !== menuId)
                    .map((m) => (
                      <option key={m.id} value={m.id}>
                        Di bawah “{m.label}”{m.is_active ? '' : ' (nonaktif)'}
                      </option>
                    ))}
                </select>
                <ChevronDown className="w-4 h-4 text-on-surface-muted absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
              {hasChildren && (
                <p className="text-[11px] text-on-surface-muted">Menu ini punya submenu, jadi tetap di menu utama.</p>
              )}
            </div>
            {(isDraft || (parent && !parent.is_active)) && (
              <p className="text-[11px] text-warning">
                {isDraft ? 'Menu baru terlihat setelah laman diterbitkan.' : 'Menu induknya nonaktif, jadi belum terlihat.'}
              </p>
            )}
          </>
        )}

        <Link to="/admin/menus" className="inline-block text-xs font-medium text-primary hover:underline">
          Atur urutan di Manajemen Navigasi
        </Link>
      </div>
    </div>
  );
}
