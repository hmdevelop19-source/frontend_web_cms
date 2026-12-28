import {
  Award,
  BookOpen,
  Building2,
  Calendar,
  Compass,
  Globe,
  GraduationCap,
  History,
  Image as ImageIcon,
  Megaphone,
  Newspaper,
  Phone,
  ShieldCheck,
  Sparkles,
  Target,
  Users,
  type LucideIcon,
} from 'lucide-react';

export interface PhilosophyCardConfig {
  title: string;
  subtitle: string;
  to: string;
  image_path?: string;
  icon?: string;
}

export interface QuickLaunchItemConfig {
  label: string;
  desc: string;
  to: string;
  icon?: string;
}

export const HOME_ICON_MAP: Record<string, LucideIcon> = {
  BookOpen,
  Target,
  Compass,
  History,
  Newspaper,
  Calendar,
  Megaphone,
  Building2,
  Image: ImageIcon,
  Phone,
  Award,
  GraduationCap,
  Globe,
  Users,
  ShieldCheck,
  Sparkles,
};

export const HOME_ICON_OPTIONS = Object.keys(HOME_ICON_MAP);

export function getHomeIcon(name?: string, fallback: LucideIcon = BookOpen): LucideIcon {
  if (!name) return fallback;
  return HOME_ICON_MAP[name] || fallback;
}

export const DEFAULT_WHY_SECTION = {
  eyebrow: 'Panyeppen Dalam Angka',
  title: 'Mengapa Memilih Kami',
  subtitle:
    'Komitmen berkelanjutan dalam menjaga sanad keilmuan Islam, pembinaan adab, serta layanan pendidikan modern.',
  santri_desc: 'Putra & Putri mukim dalam pembinaan adab & kitab.',
  asatidz_desc: 'Tenaga pendidik berdedikasi di bidang turats & sains.',
  alumni_desc: 'Berkiprah di perguruan tinggi & pengabdian masyarakat.',
  institusi_desc: 'Unit pendidikan terpadu dari tingkat dasar hingga tinggi.',
};

export const DEFAULT_PHILOSOPHY_SECTION = {
  eyebrow: 'Filosofi Pesantren',
  title: 'Fondasi Keunggulan & Adab',
  subtitle:
    'Mewarisi tradisi keilmuan salafush shalih sembari menatap peradaban masa depan dengan visi yang terukur.',
};

export const DEFAULT_PHILOSOPHY_CARDS: PhilosophyCardConfig[] = [
  {
    title: 'Sejarah Institusi',
    subtitle: 'Sanad perjuangan & dedikasi lintas generasi.',
    to: '/profil/sejarah',
    image_path: '',
    icon: 'BookOpen',
  },
  {
    title: 'Visi Utama',
    subtitle: 'Mencetak insan berilmu, beradab, dan berwawasan global.',
    to: '/profil/visi-misi',
    image_path: '',
    icon: 'Target',
  },
  {
    title: 'Misi Strategis',
    subtitle: 'Otak Amerika, Berhati Ka’bah dalam kurikulum terpadu.',
    to: '/profil/misi-strategis',
    image_path: '',
    icon: 'Compass',
  },
  {
    title: 'Silsilah Pengasuh',
    subtitle: 'Jejak kepemimpinan para Masyayikh dari masa ke masa.',
    to: '/silsilah-pengasuh',
    image_path: '',
    icon: 'History',
  },
];

export const DEFAULT_QUICK_SECTION = {
  eyebrow: 'Ekosistem Informasi',
  title: 'Akses Cepat Portal',
};

export const DEFAULT_QUICK_LINKS: QuickLaunchItemConfig[] = [
  { label: 'News Pesantren', desc: 'Berita & Prestasi', to: '/news-pesantren', icon: 'Newspaper' },
  { label: 'Kalender Agenda', desc: 'Masehi & Hijriah', to: '/agenda', icon: 'Calendar' },
  { label: 'Pengumuman', desc: 'Maklumat Resmi', to: '/pengumuman', icon: 'Megaphone' },
  { label: 'Fasilitas Kampus', desc: 'Sarana Santri', to: '/fasilitas', icon: 'Building2' },
  { label: 'Lensa Galeri', desc: 'Dokumentasi Foto', to: '/galeri', icon: 'Image' },
  { label: 'Layanan Kontak', desc: 'Pendaftaran & Info', to: '/kontak', icon: 'Phone' },
];

export const DEFAULT_RECOGNITION_SECTION = {
  eyebrow: 'Pengakuan & Akreditasi',
  title: 'Recognition Pondok',
  subtitle:
    'Legalitas lembaga, pengakuan mutu pendidikan, serta jaringan kemitraan keilmuan di tingkat nasional dan global.',
};

export function parsePhilosophyCards(raw?: string): PhilosophyCardConfig[] {
  if (!raw) return DEFAULT_PHILOSOPHY_CARDS;
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
  } catch {
    // fallback cleanly
  }
  return DEFAULT_PHILOSOPHY_CARDS;
}

export function parseQuickLinks(raw?: string): QuickLaunchItemConfig[] {
  if (!raw) return DEFAULT_QUICK_LINKS;
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
  } catch {
    // fallback cleanly
  }
  return DEFAULT_QUICK_LINKS;
}
