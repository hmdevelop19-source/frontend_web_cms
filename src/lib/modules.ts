/** Modul panel admin. `id` harus sama dengan Permission::MODULES di backend. */
export interface AdminModule {
  id: string;
  label: string;
  path: string;
  group: string;
  /** Hanya super admin; tidak bisa didelegasikan lewat matriks izin. */
  adminOnly?: boolean;
}

export const ADMIN_MODULES: AdminModule[] = [
  { id: 'posts', label: 'Berita & Artikel', path: '/admin/posts', group: 'PUBLIKASI & AGENDA' },
  { id: 'categories', label: 'Kategori Berita', path: '/admin/categories', group: 'PUBLIKASI & AGENDA' },
  { id: 'pengumumans', label: 'Pengumuman', path: '/admin/pengumumans', group: 'PUBLIKASI & AGENDA' },
  { id: 'agendas', label: 'Agenda Kegiatan', path: '/admin/agendas', group: 'PUBLIKASI & AGENDA' },
  { id: 'pages', label: 'Laman Statis', path: '/admin/pages', group: 'PROFIL LEMBAGA' },
  { id: 'leaders', label: 'Silsilah Pengasuh', path: '/admin/leaders', group: 'PROFIL LEMBAGA' },
  { id: 'testimonials', label: 'Testimoni Alumni', path: '/admin/testimonials', group: 'PROFIL LEMBAGA' },
  { id: 'facilities', label: 'Fasilitas Pesantren', path: '/admin/facilities', group: 'PROFIL LEMBAGA' },
  { id: 'recognitions', label: 'Recognition Pondok', path: '/admin/recognitions', group: 'PROFIL LEMBAGA' },
  { id: 'media', label: 'Pustaka Media', path: '/admin/media', group: 'MEDIA & VISUAL' },
  { id: 'videos', label: 'Video Dokumentasi', path: '/admin/videos', group: 'MEDIA & VISUAL' },
  { id: 'hero', label: 'Slider Beranda', path: '/admin/hero', group: 'MEDIA & VISUAL' },
  { id: 'contact-messages', label: 'Pesan Masuk', path: '/admin/contact-messages', group: 'INTERAKSI & PESAN' },
  { id: 'menus', label: 'Navigasi Utama', path: '/admin/menus', group: 'SISTEM' },
  { id: 'settings', label: 'Pengaturan Umum', path: '/admin/settings', group: 'SISTEM', adminOnly: true },
  { id: 'users', label: 'Manajemen Admin', path: '/admin/users', group: 'SISTEM', adminOnly: true },
  { id: 'permissions', label: 'Izin & Peranan', path: '/admin/permissions', group: 'SISTEM', adminOnly: true },
];

export const isAdminOnlyModule = (id: string) => ADMIN_MODULES.some((m) => m.id === id && m.adminOnly);

export const moduleForPath = (pathname: string) =>
  ADMIN_MODULES.find((m) => pathname === m.path || pathname.startsWith(`${m.path}/`));
