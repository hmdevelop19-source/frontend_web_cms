import type { Menu } from '../types';

/** Meniru Str::slug di backend supaya pratinjau alamat sama dengan hasil simpan. */
export const slugify = (text: string) => slugInput(text).replace(/^-+|-+$/g, '');

/** Versi saat mengetik: tanda hubung di ujung dibiarkan dulu. */
export const slugInput = (text: string) =>
  text
    .normalize('NFD')
    .toLowerCase()
    .replace(/[^a-z0-9\s_-]+/g, '')
    .replace(/[\s_-]+/g, '-');

export const pagePath = (slug: string) => `/profil/${slug}`;

/** Data menu yang dikirim bersama formulir laman. */
export interface PageMenuForm {
  show: boolean;
  label: string;
  parent_id: number | null;
}

/** Mencari menu (beserta induknya) yang menuju sebuah alamat; submenu didahulukan. */
export function findMenuByPath(menus: Menu[], path: string): { menu: Menu; parent?: Menu } | null {
  for (const parent of menus) {
    const child = parent.children?.find((c) => c.url === path);
    if (child) return { menu: child, parent };
  }
  const menu = menus.find((m) => m.url === path);
  return menu ? { menu } : null;
}
