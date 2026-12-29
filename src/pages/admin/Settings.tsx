import { Loader2, Save, CheckCircle2, Image as ImageIcon, Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../lib/api';
import { useAuthStore } from '../../store/authStore';
import { getImageUrl } from '../../lib/utils';
import MediaSelector, { type MediaLibraryItem } from '../../components/admin/MediaSelector';
import HomeContentTab from '../../components/admin/HomeContentTab';
import {
  DEFAULT_PHILOSOPHY_CARDS,
  DEFAULT_PHILOSOPHY_SECTION,
  DEFAULT_QUICK_LINKS,
  DEFAULT_QUICK_SECTION,
  DEFAULT_RECOGNITION_SECTION,
  DEFAULT_WHY_SECTION,
  parsePhilosophyCards,
} from '../../lib/homeDefaults';

interface SettingsData {
  site_name: string;
  site_tagline: string;
  primary_color: string;
  secondary_color: string;
  contact_email: string;
  contact_phone: string;
  site_logo: string;
  site_address?: string;
  facebook_url?: string;
  instagram_url?: string;
  youtube_url?: string;
  twitter_url?: string;
  stats_santri?: string;
  stats_asatidz?: string;
  stats_alumni?: string;
  stats_institusi?: string;
  site_description?: string;
  site_full_name: string;
  site_favicon: string;
  header_right_text: string;
  hide_top_bar: string;
  sidebar_banner_label: string;
  sidebar_banner_title: string;
  sidebar_banner_image: string;
  site_google_maps?: string;
  header_logo_style: 'logo_name' | 'landscape';
  site_logo_landscape: string;
  header_button_label: string;
  header_button_url: string;
  login_bg_image: string;
  home_why_eyebrow: string;
  home_why_title: string;
  home_why_subtitle: string;
  home_stat_santri_desc: string;
  home_stat_asatidz_desc: string;
  home_stat_alumni_desc: string;
  home_stat_institusi_desc: string;
  home_philosophy_eyebrow: string;
  home_philosophy_title: string;
  home_philosophy_subtitle: string;
  home_philosophy_cards: string;
  home_quick_eyebrow: string;
  home_quick_title: string;
  home_quick_links: string;
  home_recognition_eyebrow: string;
  home_recognition_title: string;
  home_recognition_subtitle: string;
  preloader_enabled: string;
  preloader_min_ms: string;
  preloader_max_ms: string;
  preloader_text: string;
  hero_slide_interval_ms: string;
}

const DEFAULT_SETTINGS: SettingsData = {
  site_name: '',
  site_tagline: '',
  primary_color: '#0B4F3C',
  secondary_color: '#C5A047',
  contact_email: '',
  contact_phone: '',
  site_logo: '',
  site_address: '',
  facebook_url: '',
  instagram_url: '',
  youtube_url: '',
  twitter_url: '',
  stats_santri: '1.589',
  stats_asatidz: '120',
  stats_alumni: '12.4k',
  stats_institusi: '5',
  site_description: '',
  site_full_name: '',
  site_favicon: '',
  header_right_text: '',
  hide_top_bar: 'false',
  sidebar_banner_label: 'PP. Miftahul Ulum Panyeppen',
  sidebar_banner_title: 'Membangun Masa Depan Berbasis Tradisi',
  sidebar_banner_image: '',
  site_google_maps: '',
  header_logo_style: 'logo_name',
  site_logo_landscape: '',
  header_button_label: 'Daftar',
  header_button_url: '/kontak',
  login_bg_image: '',
  home_why_eyebrow: DEFAULT_WHY_SECTION.eyebrow,
  home_why_title: DEFAULT_WHY_SECTION.title,
  home_why_subtitle: DEFAULT_WHY_SECTION.subtitle,
  home_stat_santri_desc: DEFAULT_WHY_SECTION.santri_desc,
  home_stat_asatidz_desc: DEFAULT_WHY_SECTION.asatidz_desc,
  home_stat_alumni_desc: DEFAULT_WHY_SECTION.alumni_desc,
  home_stat_institusi_desc: DEFAULT_WHY_SECTION.institusi_desc,
  home_philosophy_eyebrow: DEFAULT_PHILOSOPHY_SECTION.eyebrow,
  home_philosophy_title: DEFAULT_PHILOSOPHY_SECTION.title,
  home_philosophy_subtitle: DEFAULT_PHILOSOPHY_SECTION.subtitle,
  home_philosophy_cards: JSON.stringify(DEFAULT_PHILOSOPHY_CARDS),
  home_quick_eyebrow: DEFAULT_QUICK_SECTION.eyebrow,
  home_quick_title: DEFAULT_QUICK_SECTION.title,
  home_quick_links: JSON.stringify(DEFAULT_QUICK_LINKS),
  home_recognition_eyebrow: DEFAULT_RECOGNITION_SECTION.eyebrow,
  home_recognition_title: DEFAULT_RECOGNITION_SECTION.title,
  home_recognition_subtitle: DEFAULT_RECOGNITION_SECTION.subtitle,
  preloader_enabled: 'true',
  preloader_min_ms: '400',
  preloader_max_ms: '3200',
  preloader_text: 'Menyiapkan Portal...',
  hero_slide_interval_ms: '5000',
};

export default function Settings() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<'umum' | 'header' | 'sidebar' | 'beranda'>('umum');
  const [edits, setEdits] = useState<Partial<SettingsData>>({});

  const [showSuccess, setShowSuccess] = useState(false);
  const [isMediaSelectorOpen, setIsMediaSelectorOpen] = useState(false);
  const [activePhilosophyMediaIdx, setActivePhilosophyMediaIdx] = useState<number | null>(null);
  const [activeMediaField, setActiveMediaField] = useState<
    'site_logo' | 'site_favicon' | 'sidebar_banner_image' | 'site_logo_landscape' | 'login_bg_image' | null
  >(null);

  const navigate = useNavigate();
  const { isAdmin } = useAuthStore();

  const { data: initialSettings, isLoading } = useQuery<SettingsData>({
    queryKey: ['admin-settings'],
    queryFn: async () => {
      const response = await api.get('/settings');
      return response.data;
    },
    enabled: isAdmin(),
  });

  useEffect(() => {
    if (!isAdmin()) {
      navigate('/admin/dashboard');
    }
  }, [isAdmin, navigate]);

  const settings: SettingsData = {
    ...DEFAULT_SETTINGS,
    ...initialSettings,
    ...edits,
  };

  const saveMutation = useMutation({
    mutationFn: (data: SettingsData) => api.post('/settings', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-settings'] });
      queryClient.invalidateQueries({ queryKey: ['home-data'] });
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    },
    onError: () => {
      alert('Gagal menyimpan pengaturan.');
    },
  });

  const handleSave = (e?: React.FormEvent) => {
    e?.preventDefault();
    saveMutation.mutate(settings);
  };

  const isSaving = saveMutation.isPending;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const target = e.target;
    const finalValue =
      target instanceof HTMLInputElement && target.type === 'checkbox'
        ? target.checked.toString()
        : target.value;
    setEdits((prev) => ({ ...prev, [target.name]: finalValue }));
  };

  const openMediaSelector = (
    field: 'site_logo' | 'site_favicon' | 'sidebar_banner_image' | 'site_logo_landscape' | 'login_bg_image'
  ) => {
    setActivePhilosophyMediaIdx(null);
    setActiveMediaField(field);
    setIsMediaSelectorOpen(true);
  };

  const openPhilosophyMediaSelector = (index: number) => {
    setActiveMediaField(null);
    setActivePhilosophyMediaIdx(index);
    setIsMediaSelectorOpen(true);
  };

  const onMediaSelect = (media: MediaLibraryItem) => {
    if (activePhilosophyMediaIdx !== null) {
      const cards = parsePhilosophyCards(settings.home_philosophy_cards);
      const next = cards.map((c, i) => (i === activePhilosophyMediaIdx ? { ...c, image_path: media.file_path } : c));
      setEdits((prev) => ({ ...prev, home_philosophy_cards: JSON.stringify(next) }));
    } else if (activeMediaField) {
      setEdits((prev) => ({ ...prev, [activeMediaField]: media.file_path }));
    }
    setIsMediaSelectorOpen(false);
    setActiveMediaField(null);
    setActivePhilosophyMediaIdx(null);
  };

  const clearImage = (
    field: 'site_logo' | 'site_favicon' | 'sidebar_banner_image' | 'site_logo_landscape' | 'login_bg_image'
  ) => {
    setEdits((prev) => ({ ...prev, [field]: '' }));
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-40 gap-4">
        <Loader2 className="w-12 h-12 animate-spin text-primary" />
        <span className="text-gray-500 font-medium tracking-widest uppercase text-xs">Menyelaraskan Konfigurasi...</span>
      </div>
    );
  }

  return (
    <div className="max-w-7xl space-y-8 animate-in fade-in duration-1000">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 border-b border-slate-200 pb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Pengaturan Sistem</h1>
          <p className="text-sm text-slate-500 mt-1">Konfigurasi identitas, kontak, dan tampilan utama website pesantren</p>
        </div>

        <div className="flex items-center gap-3">
          {showSuccess && (
            <div className="flex items-center gap-2 text-green-600 bg-green-50 px-4 py-2 rounded-lg border border-green-100 animate-in fade-in slide-in-from-right-4">
              <CheckCircle2 className="w-4 h-4" />
              <span className="text-xs font-bold">Tersimpan</span>
            </div>
          )}
          <button 
            type="button" 
            onClick={handleSave}
            disabled={isSaving}
            className="flex items-center gap-2 px-6 py-3 bg-primary text-white rounded-lg text-sm font-semibold hover:opacity-90 transition-all shadow-md shadow-primary/10 disabled:opacity-50"
          >
            {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            {isSaving ? 'Menyimpan...' : 'Simpan Perubahan'}
          </button>
        </div>
      </div>

      {/* Tabs Nav */}
      <div className="flex gap-1 bg-slate-100/50 p-1 rounded-xl w-fit">
        <button
          type="button"
          onClick={() => setActiveTab('umum')}
          className={`px-6 py-2.5 rounded-lg text-xs font-bold transition-all ${activeTab === 'umum' ? 'bg-white text-primary shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
        >
          Umum & Kontak
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('header')}
          className={`px-6 py-2.5 rounded-lg text-xs font-bold transition-all ${activeTab === 'header' ? 'bg-white text-primary shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
        >
          Identitas & Header
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('sidebar')}
          className={`px-6 py-2.5 rounded-lg text-xs font-bold transition-all ${activeTab === 'sidebar' ? 'bg-white text-primary shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
        >
          Banner Sidebar
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('beranda')}
          className={`px-6 py-2.5 rounded-lg text-xs font-bold transition-all ${activeTab === 'beranda' ? 'bg-white text-primary shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
        >
          Konten Beranda
        </button>
      </div>

      <form onSubmit={handleSave} className="space-y-8">
        
        {/* TAB UMUM */}
        <div className={activeTab === 'umum' ? 'block space-y-8' : 'hidden'}>
            {/* Tema & Skema Warna */}
            <div className="bg-white border border-slate-200 shadow-sm rounded-xl overflow-hidden">
                <div className="bg-slate-50/50 border-b border-slate-100 px-8 py-5">
                    <h2 className="text-sm font-bold text-slate-800">Tema & Skema Warna</h2>
                </div>
                <div className="p-8">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-12">
                        <div className="space-y-4">
                            <div>
                                <label className="text-sm font-bold text-slate-700">Warna Utama (Primary)</label>
                                <p className="text-xs text-slate-400 mt-0.5">Warna untuk navigasi dan elemen utama.</p>
                            </div>
                            <div className="flex items-center gap-4">
                                <input type="color" name="primary_color" value={settings.primary_color} onChange={handleChange} className="w-12 h-12 rounded-lg cursor-pointer border border-slate-200 p-1" />
                                <input type="text" name="primary_color" value={settings.primary_color} onChange={handleChange} className="w-32 border border-slate-200 bg-slate-50 rounded-lg px-4 py-2 text-xs font-mono font-bold" />
                            </div>
                        </div>
                        <div className="space-y-4">
                            <div>
                                <label className="text-sm font-bold text-slate-700">Warna Aksen (Secondary)</label>
                                <p className="text-xs text-slate-400 mt-0.5">Warna untuk tombol dan sorotan.</p>
                            </div>
                            <div className="flex items-center gap-4">
                                <input type="color" name="secondary_color" value={settings.secondary_color} onChange={handleChange} className="w-12 h-12 rounded-lg cursor-pointer border border-slate-200 p-1" />
                                <input type="text" name="secondary_color" value={settings.secondary_color} onChange={handleChange} className="w-32 border border-slate-200 bg-slate-50 rounded-lg px-4 py-2 text-xs font-mono font-bold" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Informasi Kontak & Lokasi */}
            <div className="bg-white border border-slate-200 shadow-sm rounded-xl overflow-hidden">
                <div className="bg-slate-50/50 border-b border-slate-100 px-8 py-5">
                    <h2 className="text-sm font-bold text-slate-800">Informasi Kontak & Lokasi</h2>
                </div>
                <div className="p-8 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="md:col-span-1">
                            <label className="text-sm font-bold text-slate-700">Alamat Lengkap</label>
                            <p className="text-xs text-slate-400 mt-1">Alamat fisik kantor atau kampus pesantren.</p>
                        </div>
                        <div className="md:col-span-2">
                            <textarea rows={3} name="site_address" value={settings.site_address || ''} onChange={handleChange} className="w-full border border-slate-200 bg-slate-50/50 rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-primary/10 transition-all resize-none" placeholder="Masukkan alamat lengkap..."></textarea>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6 border-t border-slate-100">
                        <div className="md:col-span-1">
                            <label className="text-sm font-bold text-slate-700">Kontak Resmi</label>
                            <p className="text-xs text-slate-400 mt-1">Informasi komunikasi publik.</p>
                        </div>
                        <div className="md:col-span-2 space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Email</label>
                                    <input type="email" name="contact_email" value={settings.contact_email} onChange={handleChange} className="w-full border border-slate-200 bg-slate-50/50 rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-primary/10 transition-all" placeholder="info@lembaga.ac.id" />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Telepon / WhatsApp</label>
                                    <input type="text" name="contact_phone" value={settings.contact_phone} onChange={handleChange} className="w-full border border-slate-200 bg-slate-50/50 rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-primary/10 transition-all" placeholder="+62 8123 ..." />
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6 border-t border-slate-100">
                        <div className="md:col-span-1">
                            <label className="text-sm font-bold text-slate-700">Media Sosial</label>
                            <p className="text-xs text-slate-400 mt-1">Tautan profil lembaga di berbagai platform.</p>
                        </div>
                        <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="space-y-1.5">
                                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Instagram</label>
                                <input type="text" name="instagram_url" value={settings.instagram_url || ''} onChange={handleChange} className="w-full border border-slate-200 bg-slate-50/50 rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-primary/10 transition-all" placeholder="https://instagram.com/..." />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Facebook</label>
                                <input type="text" name="facebook_url" value={settings.facebook_url || ''} onChange={handleChange} className="w-full border border-slate-200 bg-slate-50/50 rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-primary/10 transition-all" placeholder="https://facebook.com/..." />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">YouTube</label>
                                <input type="text" name="youtube_url" value={settings.youtube_url || ''} onChange={handleChange} className="w-full border border-slate-200 bg-slate-50/50 rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-primary/10 transition-all" placeholder="https://youtube.com/..." />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Twitter / X</label>
                                <input type="text" name="twitter_url" value={settings.twitter_url || ''} onChange={handleChange} className="w-full border border-slate-200 bg-slate-50/50 rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-primary/10 transition-all" placeholder="https://twitter.com/..." />
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6 border-t border-slate-100">
                        <div className="md:col-span-1">
                            <label className="text-sm font-bold text-slate-700">Google Maps Embed</label>
                            <p className="text-xs text-slate-400 mt-1">Sematkan peta lokasi pesantren.</p>
                        </div>
                        <div className="md:col-span-2">
                            <textarea rows={3} name="site_google_maps" value={settings.site_google_maps || ''} onChange={handleChange} className="w-full border border-slate-200 bg-slate-50/50 rounded-lg px-4 py-3 text-[10px] font-mono focus:ring-2 focus:ring-primary/10 transition-all resize-none" placeholder='Contoh: <iframe src="https://www.google.com/maps/embed?..." ...></iframe>'></textarea>
                            <p className="text-[10px] text-slate-400 mt-2 italic text-right">Tips: Cari lokasi di Google Maps &rarr; Bagikan &rarr; Sematkan Peta &rarr; Salin HTML</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Statistik Dampak */}
            <div className="bg-white border border-slate-200 shadow-sm rounded-xl overflow-hidden">
                <div className="bg-slate-50/50 border-b border-slate-100 px-8 py-5">
                    <h2 className="text-sm font-bold text-slate-800">Statistik Pencapaian</h2>
                </div>
                <div className="p-8">
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
                        <div className="space-y-1.5">
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Santri Aktif</label>
                            <input type="text" name="stats_santri" value={settings.stats_santri || ''} onChange={handleChange} className="w-full border border-slate-200 bg-slate-50/50 rounded-lg px-4 py-2.5 text-sm font-bold text-primary" />
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Asatidz/ah</label>
                            <input type="text" name="stats_asatidz" value={settings.stats_asatidz || ''} onChange={handleChange} className="w-full border border-slate-200 bg-slate-50/50 rounded-lg px-4 py-2.5 text-sm font-bold text-primary" />
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Total Alumni</label>
                            <input type="text" name="stats_alumni" value={settings.stats_alumni || ''} onChange={handleChange} className="w-full border border-slate-200 bg-slate-50/50 rounded-lg px-4 py-2.5 text-sm font-bold text-primary" />
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Institusi</label>
                            <input type="text" name="stats_institusi" value={settings.stats_institusi || ''} onChange={handleChange} className="w-full border border-slate-200 bg-slate-50/50 rounded-lg px-4 py-2.5 text-sm font-bold text-primary" />
                        </div>
                    </div>
                </div>
            </div>
        </div>

        {/* TAB HEADER & IDENTITAS */}
        <div className={activeTab === 'header' ? 'block space-y-8' : 'hidden'}>
            <div className="bg-white border border-slate-200 shadow-sm rounded-xl overflow-hidden">
                <div className="bg-slate-50/50 border-b border-slate-100 px-8 py-5">
                    <h2 className="text-sm font-bold text-slate-800">Logo & Visual</h2>
                </div>
                <div className="p-8 space-y-8">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <div className="md:col-span-1">
                            <label className="text-sm font-bold text-slate-700">Logo Utama</label>
                            <p className="text-xs text-slate-400 mt-1">Muncul pada navigasi utama website.</p>
                        </div>
                        <div className="md:col-span-2 flex items-center gap-6">
                            <div className="w-20 h-20 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-center p-2 relative group overflow-hidden cursor-pointer" onClick={() => openMediaSelector('site_logo')}>
                                {settings.site_logo ? (
                                    <img src={getImageUrl(settings.site_logo)} alt="Logo" className="w-full h-full object-contain" />
                                ) : (
                                    <ImageIcon className="w-8 h-8 text-slate-200" />
                                )}
                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                    <Plus className="w-5 h-5 text-white" />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <button type="button" onClick={() => openMediaSelector('site_logo')} className="px-4 py-2 bg-white border border-slate-200 rounded-lg text-xs font-bold text-slate-600 hover:bg-slate-50 transition-colors">Pilih Logo</button>
                                <p className="text-[9px] text-slate-400 italic">Rekomendasi: Kotak (1:1), min. 512x512px</p>
                                {settings.site_logo && <button type="button" onClick={() => clearImage('site_logo')} className="block text-[10px] font-bold text-red-500 hover:underline">Hapus Logo</button>}
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-8 border-t border-slate-100">
                        <div className="md:col-span-1">
                            <label className="text-sm font-bold text-slate-700">Logo Landscape (Opsi 2)</label>
                            <p className="text-xs text-slate-400 mt-1">Digunakan jika memilih gaya logo penuh.</p>
                        </div>
                        <div className="md:col-span-2 flex items-center gap-6">
                            <div className="w-48 h-20 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-center p-2 relative group overflow-hidden cursor-pointer" onClick={() => openMediaSelector('site_logo_landscape')}>
                                {settings.site_logo_landscape ? (
                                    <img src={getImageUrl(settings.site_logo_landscape)} alt="Logo Landscape" className="w-full h-full object-contain" />
                                ) : (
                                    <ImageIcon className="w-8 h-8 text-slate-200" />
                                )}
                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                    <Plus className="w-5 h-5 text-white" />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <button type="button" onClick={() => openMediaSelector('site_logo_landscape')} className="px-4 py-2 bg-white border border-slate-200 rounded-lg text-xs font-bold text-slate-600 hover:bg-slate-50 transition-colors">Pilih Gambar</button>
                                <p className="text-[9px] text-slate-400 italic">Rekomendasi: Lanskap (3:1), min. 1200x400px</p>
                                {settings.site_logo_landscape && <button type="button" onClick={() => clearImage('site_logo_landscape')} className="block text-[10px] font-bold text-red-500 hover:underline">Hapus Gambar</button>}
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-8 border-t border-slate-100">
                        <div className="md:col-span-1">
                            <label className="text-sm font-bold text-slate-700">Ikon Situs (Favicon)</label>
                            <p className="text-xs text-slate-400 mt-1">Muncul pada tab browser.</p>
                        </div>
                        <div className="md:col-span-2 flex items-center gap-6">
                            <div className="w-12 h-12 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-center p-2 relative group overflow-hidden cursor-pointer" onClick={() => openMediaSelector('site_favicon')}>
                                {settings.site_favicon ? (
                                    <img src={getImageUrl(settings.site_favicon)} alt="Favicon" className="w-full h-full object-contain" />
                                ) : (
                                    <ImageIcon className="w-5 h-5 text-slate-200" />
                                )}
                            </div>
                            <div className="space-y-2">
                                <button type="button" onClick={() => openMediaSelector('site_favicon')} className="px-4 py-2 bg-white border border-slate-200 rounded-lg text-xs font-bold text-slate-600 hover:bg-slate-50 transition-colors">Ganti Ikon</button>
                                <p className="text-[9px] text-slate-400 italic">Rekomendasi: 128x128px (SVG/PNG)</p>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-8 border-t border-slate-100">
                        <div className="md:col-span-1">
                            <label className="text-sm font-bold text-slate-700">Background Halaman Login</label>
                            <p className="text-xs text-slate-400 mt-1">Gambar latar belakang saat mengakses halaman login.</p>
                        </div>
                        <div className="md:col-span-2 flex items-center gap-6">
                            <div className="w-32 h-20 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-center p-2 relative group overflow-hidden cursor-pointer" onClick={() => openMediaSelector('login_bg_image')}>
                                {settings.login_bg_image ? (
                                    <img src={getImageUrl(settings.login_bg_image)} alt="Login BG" className="w-full h-full object-cover rounded" />
                                ) : (
                                    <ImageIcon className="w-8 h-8 text-slate-200" />
                                )}
                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                    <Plus className="w-5 h-5 text-white" />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <button type="button" onClick={() => openMediaSelector('login_bg_image')} className="px-4 py-2 bg-white border border-slate-200 rounded-lg text-xs font-bold text-slate-600 hover:bg-slate-50 transition-colors">Pilih Gambar</button>
                                <p className="text-[9px] text-slate-400 italic">Rekomendasi: Full HD (16:9), 1920x1080px</p>
                                {settings.login_bg_image && <button type="button" onClick={() => clearImage('login_bg_image')} className="block text-[10px] font-bold text-red-500 hover:underline">Hapus Gambar</button>}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="bg-white border border-slate-200 shadow-sm rounded-xl overflow-hidden">
                <div className="bg-slate-50/50 border-b border-slate-100 px-8 py-5">
                    <h2 className="text-sm font-bold text-slate-800">Gaya & Tampilan Header</h2>
                </div>
                <div className="p-8 space-y-8">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="md:col-span-1">
                            <label className="text-sm font-bold text-slate-700">Gaya Logo Header</label>
                            <p className="text-xs text-slate-400 mt-1">Pilih cara identitas ditampilkan.</p>
                        </div>
                        <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <label className={`relative flex flex-col p-4 border-2 rounded-xl cursor-pointer transition-all ${settings.header_logo_style === 'logo_name' ? 'border-primary bg-primary/5' : 'border-slate-100 hover:border-slate-200'}`}>
                                <input type="radio" name="header_logo_style" value="logo_name" checked={settings.header_logo_style === 'logo_name'} onChange={handleChange} className="sr-only" />
                                <span className="text-sm font-bold text-slate-800 mb-1">Opsi 1: Logo & Nama</span>
                                <span className="text-[10px] text-slate-500">Logo kecil disandingkan dengan teks nama situs.</span>
                            </label>
                            <label className={`relative flex flex-col p-4 border-2 rounded-xl cursor-pointer transition-all ${settings.header_logo_style === 'landscape' ? 'border-primary bg-primary/5' : 'border-slate-100 hover:border-slate-200'}`}>
                                <input type="radio" name="header_logo_style" value="landscape" checked={settings.header_logo_style === 'landscape'} onChange={handleChange} className="sr-only" />
                                <span className="text-sm font-bold text-slate-800 mb-1">Opsi 2: Logo Landscape</span>
                                <span className="text-[10px] text-slate-500">Hanya menampilkan satu gambar logo memanjang.</span>
                            </label>
                        </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="md:col-span-1">
                            <label className="text-sm font-bold text-slate-700">Nama Situs (Singkatan)</label>
                        </div>
                        <div className="md:col-span-2">
                            <input type="text" name="site_name" value={settings.site_name || ''} onChange={handleChange} className="w-full border border-slate-200 bg-slate-50/50 rounded-lg px-4 py-2.5 text-sm font-bold text-slate-800" placeholder="Contoh: CMS PESANTREN" />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6 border-t border-slate-100">
                        <div className="md:col-span-1">
                            <label className="text-sm font-bold text-slate-700">Nama Lengkap Institusi</label>
                        </div>
                        <div className="md:col-span-2 space-y-4">
                            <textarea rows={2} name="site_full_name" value={settings.site_full_name || ''} onChange={handleChange} className="w-full border border-slate-200 bg-slate-50/50 rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-primary/10 transition-all resize-none" placeholder="Masukkan nama lengkap lembaga..."></textarea>
                            
                            <div className="space-y-1.5">
                                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Slogan / Tagline</label>
                                <input type="text" name="site_tagline" value={settings.site_tagline} onChange={handleChange} className="w-full border border-slate-200 bg-slate-50/50 rounded-lg px-4 py-2.5 text-sm" placeholder="Deskripsi singkat layanan" />
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6 border-t border-slate-100">
                        <div className="md:col-span-1">
                            <label className="text-sm font-bold text-slate-700">Deskripsi Footer</label>
                            <p className="text-xs text-slate-400 mt-1">Informasi singkat tentang kami di bagian bawah website.</p>
                        </div>
                        <div className="md:col-span-2">
                            <textarea name="site_description" value={settings.site_description || ''} onChange={handleChange} rows={3} className="w-full border border-slate-200 bg-slate-50/50 rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-primary/10 transition-all resize-none" placeholder="Deskripsi singkat yang tampil di bagian bawah website" />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6 border-t border-slate-100">
                        <div className="md:col-span-1">
                            <label className="text-sm font-bold text-slate-700">Bilah Atas (Top Bar)</label>
                        </div>
                        <div className="md:col-span-2">
                            <label className="flex items-center gap-3 cursor-pointer group">
                                <div className="relative">
                                    <input type="checkbox" name="hide_top_bar" checked={settings.hide_top_bar === 'true'} onChange={handleChange} className="sr-only" />
                                    <div className={`block w-10 h-6 rounded-full transition-colors ${settings.hide_top_bar === 'true' ? 'bg-primary' : 'bg-slate-300'}`}></div>
                                    <div className={`absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform ${settings.hide_top_bar === 'true' ? 'translate-x-4' : ''}`}></div>
                                </div>
                                <span className="text-sm font-semibold text-slate-700">Sembunyikan bilah atas putih (Mode Minimalis)</span>
                            </label>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6 border-t border-slate-100">
                        <div className="md:col-span-1">
                            <label className="text-sm font-bold text-slate-700">Tombol Aksi Utama</label>
                            <p className="text-xs text-slate-400 mt-1">Atur teks dan tujuan tombol di header.</p>
                        </div>
                        <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="space-y-1.5">
                                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Label Tombol</label>
                                <input type="text" name="header_button_label" value={settings.header_button_label || ''} onChange={handleChange} className="w-full border border-slate-200 bg-slate-50/50 rounded-lg px-4 py-2.5 text-sm font-bold" placeholder="Portal Admin" />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Link Tujuan (URL)</label>
                                <input type="text" name="header_button_url" value={settings.header_button_url || ''} onChange={handleChange} className="w-full border border-slate-200 bg-slate-50/50 rounded-lg px-4 py-2.5 text-sm" placeholder="/login atau https://..." />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        {/* TAB SIDEBAR BANNER */}
        <div className={activeTab === 'sidebar' ? 'block space-y-8' : 'hidden'}>
            <div className="bg-white border border-slate-200 shadow-sm rounded-xl overflow-hidden">
                <div className="bg-slate-50/50 border-b border-slate-100 px-8 py-5">
                    <h2 className="text-sm font-bold text-slate-800">Visual & Konten Banner Sidebar</h2>
                </div>
                <div className="p-8 space-y-8">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <div className="md:col-span-1">
                            <label className="text-sm font-bold text-slate-700">Gambar Banner</label>
                            <p className="text-xs text-slate-400 mt-1">Gunakan orientasi potret untuk hasil maksimal.</p>
                        </div>
                        <div className="md:col-span-2 flex items-center gap-8">
                            <div className="w-32 h-44 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-center p-2 relative group overflow-hidden cursor-pointer" onClick={() => openMediaSelector('sidebar_banner_image')}>
                                {settings.sidebar_banner_image ? (
                                    <img src={getImageUrl(settings.sidebar_banner_image)} alt="Banner" className="w-full h-full object-cover rounded" />
                                ) : (
                                    <ImageIcon className="w-8 h-8 text-slate-200" />
                                )}
                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                    <Plus className="w-6 h-6 text-white" />
                                </div>
                            </div>
                            <div className="space-y-3">
                                <button type="button" onClick={() => openMediaSelector('sidebar_banner_image')} className="px-4 py-2 bg-white border border-slate-200 rounded-lg text-xs font-bold text-slate-600 hover:bg-slate-50 transition-colors">Pilih Gambar</button>
                                <p className="text-[9px] text-slate-400 italic">Rekomendasi: Potret (2:3), min. 800x1200px</p>
                                {settings.sidebar_banner_image && <button type="button" onClick={() => clearImage('sidebar_banner_image')} className="block text-[10px] font-bold text-red-500 hover:underline">Hapus Gambar</button>}
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-8 border-t border-slate-100">
                        <div className="md:col-span-1">
                            <label className="text-sm font-bold text-slate-700">Konten Teks Banner</label>
                        </div>
                        <div className="md:col-span-2 space-y-5">
                            <div className="space-y-1.5">
                                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Label Aksen</label>
                                <input type="text" name="sidebar_banner_label" value={settings.sidebar_banner_label || ''} onChange={handleChange} className="w-full border border-slate-200 bg-slate-50/50 rounded-lg px-4 py-2.5 text-sm font-semibold" placeholder="Misal: Info Pendaftaran" />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Judul Utama</label>
                                <textarea name="sidebar_banner_title" value={settings.sidebar_banner_title || ''} onChange={handleChange} rows={3} className="w-full border border-slate-200 bg-slate-50/50 rounded-lg px-4 py-3 text-sm font-bold focus:ring-2 focus:ring-primary/10 transition-all resize-none" placeholder="Masukkan kalimat promosi..." />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        {/* TAB KONTEN BERANDA */}
        <div className={activeTab === 'beranda' ? 'block space-y-8' : 'hidden'}>
          <HomeContentTab
            settings={settings}
            onChangeField={(name, value) => setEdits((prev) => ({ ...prev, [name]: value }))}
            onSelectPhilosophyImage={openPhilosophyMediaSelector}
          />
        </div>

      </form>

      <MediaSelector 
         isOpen={isMediaSelectorOpen}
         onClose={() => setIsMediaSelectorOpen(false)}
         onSelect={onMediaSelect}
      />
    </div>
  );
}
