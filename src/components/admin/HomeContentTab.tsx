import { Award, Image as ImageIcon, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  DEFAULT_PHILOSOPHY_CARDS,
  DEFAULT_QUICK_LINKS,
  HOME_ICON_OPTIONS,
  parsePhilosophyCards,
  parseQuickLinks,
  type PhilosophyCardConfig,
  type QuickLaunchItemConfig,
} from '../../lib/homeDefaults';
import { getImageUrl } from '../../lib/utils';

interface HomeContentTabProps {
  settings: {
    home_why_eyebrow?: string;
    home_why_title?: string;
    home_why_subtitle?: string;
    home_stat_santri_desc?: string;
    home_stat_asatidz_desc?: string;
    home_stat_alumni_desc?: string;
    home_stat_institusi_desc?: string;
    home_philosophy_eyebrow?: string;
    home_philosophy_title?: string;
    home_philosophy_subtitle?: string;
    home_philosophy_cards?: string;
    home_quick_eyebrow?: string;
    home_quick_title?: string;
    home_quick_links?: string;
    home_recognition_eyebrow?: string;
    home_recognition_title?: string;
    home_recognition_subtitle?: string;
    preloader_enabled?: string;
    preloader_min_ms?: string;
    preloader_max_ms?: string;
    preloader_text?: string;
    hero_slide_interval_ms?: string;
  };
  onChangeField: (name: string, value: string) => void;
  onSelectPhilosophyImage: (index: number) => void;
}

export default function HomeContentTab({
  settings,
  onChangeField,
  onSelectPhilosophyImage,
}: HomeContentTabProps) {
  const philosophyCards = parsePhilosophyCards(settings.home_philosophy_cards);
  const quickLinks = parseQuickLinks(settings.home_quick_links);

  const updatePhilosophyCard = (index: number, patch: Partial<PhilosophyCardConfig>) => {
    const next = philosophyCards.map((c, i) => (i === index ? { ...c, ...patch } : c));
    onChangeField('home_philosophy_cards', JSON.stringify(next));
  };

  const addPhilosophyCard = () => {
    const next = [
      ...philosophyCards,
      { title: 'Pilar Baru', subtitle: 'Deskripsi singkat pilar pendidikan.', to: '/profil', image_path: '', icon: 'BookOpen' },
    ];
    onChangeField('home_philosophy_cards', JSON.stringify(next));
  };

  const removePhilosophyCard = (index: number) => {
    const next = philosophyCards.filter((_, i) => i !== index);
    onChangeField('home_philosophy_cards', JSON.stringify(next));
  };

  const updateQuickLink = (index: number, patch: Partial<QuickLaunchItemConfig>) => {
    const next = quickLinks.map((q, i) => (i === index ? { ...q, ...patch } : q));
    onChangeField('home_quick_links', JSON.stringify(next));
  };

  const addQuickLink = () => {
    const next = [...quickLinks, { label: 'Layanan Baru', desc: 'Keterangan singkat', to: '/kontak', icon: 'Sparkles' }];
    onChangeField('home_quick_links', JSON.stringify(next));
  };

  const removeQuickLink = (index: number) => {
    const next = quickLinks.filter((_, i) => i !== index);
    onChangeField('home_quick_links', JSON.stringify(next));
  };

  return (
    <div className="space-y-8">
      {/* 1. Mengapa Memilih Kami */}
      <div className="bg-white border border-slate-200 shadow-sm rounded-xl overflow-hidden">
        <div className="bg-slate-50/50 border-b border-slate-100 px-8 py-5">
          <h2 className="text-sm font-bold text-slate-800">Section: Mengapa Memilih Kami (Panyeppen Dalam Angka)</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Angka statistik diambil dari Tab "Umum &amp; Kontak" &rarr; Statistik Pencapaian. Di sini Anda mengatur judul dan deskripsi kartunya.
          </p>
        </div>
        <div className="p-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Eyebrow Label</label>
              <input
                type="text"
                value={settings.home_why_eyebrow || ''}
                onChange={(e) => onChangeField('home_why_eyebrow', e.target.value)}
                placeholder="Panyeppen Dalam Angka"
                className="w-full border border-slate-200 bg-slate-50/50 rounded-lg px-4 py-2.5 text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Judul Utama Section</label>
              <input
                type="text"
                value={settings.home_why_title || ''}
                onChange={(e) => onChangeField('home_why_title', e.target.value)}
                placeholder="Mengapa Memilih Kami"
                className="w-full border border-slate-200 bg-slate-50/50 rounded-lg px-4 py-2.5 text-sm font-semibold"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Subjudul / Pengantar</label>
            <textarea
              rows={2}
              value={settings.home_why_subtitle || ''}
              onChange={(e) => onChangeField('home_why_subtitle', e.target.value)}
              className="w-full border border-slate-200 bg-slate-50/50 rounded-lg px-4 py-2.5 text-sm resize-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-100">
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Deskripsi Kartu Santri</label>
              <input
                type="text"
                value={settings.home_stat_santri_desc || ''}
                onChange={(e) => onChangeField('home_stat_santri_desc', e.target.value)}
                className="w-full border border-slate-200 bg-slate-50/50 rounded-lg px-4 py-2 text-xs"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Deskripsi Kartu Asatidz</label>
              <input
                type="text"
                value={settings.home_stat_asatidz_desc || ''}
                onChange={(e) => onChangeField('home_stat_asatidz_desc', e.target.value)}
                className="w-full border border-slate-200 bg-slate-50/50 rounded-lg px-4 py-2 text-xs"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Deskripsi Kartu Alumni</label>
              <input
                type="text"
                value={settings.home_stat_alumni_desc || ''}
                onChange={(e) => onChangeField('home_stat_alumni_desc', e.target.value)}
                className="w-full border border-slate-200 bg-slate-50/50 rounded-lg px-4 py-2 text-xs"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Deskripsi Kartu Institusi</label>
              <input
                type="text"
                value={settings.home_stat_institusi_desc || ''}
                onChange={(e) => onChangeField('home_stat_institusi_desc', e.target.value)}
                className="w-full border border-slate-200 bg-slate-50/50 rounded-lg px-4 py-2 text-xs"
              />
            </div>
          </div>
        </div>
      </div>

      {/* 2. Filosofi Pesantren & Fondasi Keunggulan */}
      <div className="bg-white border border-slate-200 shadow-sm rounded-xl overflow-hidden">
        <div className="bg-slate-50/50 border-b border-slate-100 px-8 py-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold text-slate-800">Section: Filosofi Pesantren &amp; Fondasi Keunggulan &amp; Adab</h2>
            <p className="text-xs text-slate-400 mt-0.5">Atur judul section serta kartu potret pilar pendidikan di beranda.</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onChangeField('home_philosophy_cards', JSON.stringify(DEFAULT_PHILOSOPHY_CARDS))}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset Default
            </button>
            <button
              type="button"
              onClick={addPhilosophyCard}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-primary text-white rounded-lg text-xs font-semibold hover:opacity-90"
            >
              <Plus className="w-3.5 h-3.5" /> Tambah Kartu
            </button>
          </div>
        </div>

        <div className="p-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Eyebrow Label</label>
              <input
                type="text"
                value={settings.home_philosophy_eyebrow || ''}
                onChange={(e) => onChangeField('home_philosophy_eyebrow', e.target.value)}
                className="w-full border border-slate-200 bg-slate-50/50 rounded-lg px-4 py-2.5 text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Judul Section</label>
              <input
                type="text"
                value={settings.home_philosophy_title || ''}
                onChange={(e) => onChangeField('home_philosophy_title', e.target.value)}
                className="w-full border border-slate-200 bg-slate-50/50 rounded-lg px-4 py-2.5 text-sm font-semibold"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Subjudul / Pengantar</label>
            <textarea
              rows={2}
              value={settings.home_philosophy_subtitle || ''}
              onChange={(e) => onChangeField('home_philosophy_subtitle', e.target.value)}
              className="w-full border border-slate-200 bg-slate-50/50 rounded-lg px-4 py-2.5 text-sm resize-none"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-4 border-t border-slate-100">
            {philosophyCards.map((card, idx) => (
              <div key={idx} className="rounded-xl border border-slate-200 p-4 bg-slate-50/40 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-primary">Kartu #{idx + 1}</span>
                  {philosophyCards.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removePhilosophyCard(idx)}
                      className="text-red-500 hover:text-red-700 p-1"
                      title="Hapus kartu"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  <div
                    onClick={() => onSelectPhilosophyImage(idx)}
                    className="w-16 h-16 rounded-lg border border-slate-200 bg-white flex items-center justify-center overflow-hidden shrink-0 cursor-pointer"
                  >
                    {card.image_path ? (
                      <img src={getImageUrl(card.image_path)} alt={card.title} className="w-full h-full object-cover" />
                    ) : (
                      <ImageIcon className="w-5 h-5 text-slate-300" />
                    )}
                  </div>
                  <div className="space-y-1 flex-1">
                    <button
                      type="button"
                      onClick={() => onSelectPhilosophyImage(idx)}
                      className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-[11px] font-bold text-slate-700 hover:bg-slate-50"
                    >
                      Pilih Gambar
                    </button>
                    {card.image_path && (
                      <button
                        type="button"
                        onClick={() => updatePhilosophyCard(idx, { image_path: '' })}
                        className="block text-[10px] text-red-500 hover:underline"
                      >
                        Reset ke Gambar Default
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    placeholder="Judul Kartu"
                    value={card.title}
                    onChange={(e) => updatePhilosophyCard(idx, { title: e.target.value })}
                    className="border border-slate-200 bg-white rounded-lg px-3 py-2 text-xs font-semibold"
                  />
                  <select
                    value={card.icon || 'BookOpen'}
                    onChange={(e) => updatePhilosophyCard(idx, { icon: e.target.value })}
                    className="border border-slate-200 bg-white rounded-lg px-3 py-2 text-xs"
                  >
                    {HOME_ICON_OPTIONS.map((iconName) => (
                      <option key={iconName} value={iconName}>
                        Ikon: {iconName}
                      </option>
                    ))}
                  </select>
                </div>

                <input
                  type="text"
                  placeholder="Link Tujuan (mis. /profil/sejarah)"
                  value={card.to}
                  onChange={(e) => updatePhilosophyCard(idx, { to: e.target.value })}
                  className="w-full border border-slate-200 bg-white rounded-lg px-3 py-2 text-xs font-mono"
                />

                <input
                  type="text"
                  placeholder="Subjudul singkat..."
                  value={card.subtitle}
                  onChange={(e) => updatePhilosophyCard(idx, { subtitle: e.target.value })}
                  className="w-full border border-slate-200 bg-white rounded-lg px-3 py-2 text-xs"
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 3. Ekosistem Informasi & Akses Cepat Portal */}
      <div className="bg-white border border-slate-200 shadow-sm rounded-xl overflow-hidden">
        <div className="bg-slate-50/50 border-b border-slate-100 px-8 py-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold text-slate-800">Section: Ekosistem Informasi &amp; Akses Cepat Portal</h2>
            <p className="text-xs text-slate-400 mt-0.5">Kelola ubin pintasan cepat layanan portal di beranda.</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onChangeField('home_quick_links', JSON.stringify(DEFAULT_QUICK_LINKS))}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset Default
            </button>
            <button
              type="button"
              onClick={addQuickLink}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-primary text-white rounded-lg text-xs font-semibold hover:opacity-90"
            >
              <Plus className="w-3.5 h-3.5" /> Tambah Pintasan
            </button>
          </div>
        </div>

        <div className="p-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Eyebrow Label</label>
              <input
                type="text"
                value={settings.home_quick_eyebrow || ''}
                onChange={(e) => onChangeField('home_quick_eyebrow', e.target.value)}
                className="w-full border border-slate-200 bg-slate-50/50 rounded-lg px-4 py-2.5 text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Judul Section</label>
              <input
                type="text"
                value={settings.home_quick_title || ''}
                onChange={(e) => onChangeField('home_quick_title', e.target.value)}
                className="w-full border border-slate-200 bg-slate-50/50 rounded-lg px-4 py-2.5 text-sm font-semibold"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-4 border-t border-slate-100">
            {quickLinks.map((item, idx) => (
              <div key={idx} className="rounded-xl border border-slate-200 p-4 bg-slate-50/40 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-primary">Ubin #{idx + 1}</span>
                  {quickLinks.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeQuickLink(idx)}
                      className="text-red-500 hover:text-red-700 p-1"
                      title="Hapus ubin"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  placeholder="Label Ubin"
                  value={item.label}
                  onChange={(e) => updateQuickLink(idx, { label: e.target.value })}
                  className="w-full border border-slate-200 bg-white rounded-lg px-3 py-1.5 text-xs font-semibold"
                />
                <input
                  type="text"
                  placeholder="Subjudul singkat"
                  value={item.desc}
                  onChange={(e) => updateQuickLink(idx, { desc: e.target.value })}
                  className="w-full border border-slate-200 bg-white rounded-lg px-3 py-1.5 text-xs"
                />
                <input
                  type="text"
                  placeholder="/rute atau https://..."
                  value={item.to}
                  onChange={(e) => updateQuickLink(idx, { to: e.target.value })}
                  className="w-full border border-slate-200 bg-white rounded-lg px-3 py-1.5 text-xs font-mono"
                />
                <select
                  value={item.icon || 'Newspaper'}
                  onChange={(e) => updateQuickLink(idx, { icon: e.target.value })}
                  className="w-full border border-slate-200 bg-white rounded-lg px-3 py-1.5 text-xs"
                >
                  {HOME_ICON_OPTIONS.map((iconName) => (
                    <option key={iconName} value={iconName}>
                      Ikon: {iconName}
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 4. Recognition Pondok Header */}
      <div className="bg-white border border-slate-200 shadow-sm rounded-xl overflow-hidden">
        <div className="bg-slate-50/50 border-b border-slate-100 px-8 py-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold text-slate-800">Section: Recognition Pondok (Akreditasi &amp; Pengakuan)</h2>
            <p className="text-xs text-slate-400 mt-0.5">Atur judul section di sini, sedangkan daftar logo &amp; lembaganya dikelola di menu Recognition Pondok.</p>
          </div>
          <Link
            to="/admin/recognitions"
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-primary text-white rounded-lg text-xs font-semibold hover:opacity-90"
          >
            <Award className="w-3.5 h-3.5" /> Kelola Daftar Recognition
          </Link>
        </div>

        <div className="p-8 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Eyebrow Label</label>
              <input
                type="text"
                value={settings.home_recognition_eyebrow || ''}
                onChange={(e) => onChangeField('home_recognition_eyebrow', e.target.value)}
                className="w-full border border-slate-200 bg-slate-50/50 rounded-lg px-4 py-2.5 text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Judul Section</label>
              <input
                type="text"
                value={settings.home_recognition_title || ''}
                onChange={(e) => onChangeField('home_recognition_title', e.target.value)}
                className="w-full border border-slate-200 bg-slate-50/50 rounded-lg px-4 py-2.5 text-sm font-semibold"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Subjudul / Pengantar</label>
            <textarea
              rows={2}
              value={settings.home_recognition_subtitle || ''}
              onChange={(e) => onChangeField('home_recognition_subtitle', e.target.value)}
              className="w-full border border-slate-200 bg-slate-50/50 rounded-lg px-4 py-2.5 text-sm resize-none"
            />
          </div>
        </div>
      </div>

      {/* 5. Waktu Tunggu Preloader & Interval Slider */}
      <div className="bg-white border border-slate-200 shadow-sm rounded-xl overflow-hidden">
        <div className="bg-slate-50/50 border-b border-slate-100 px-8 py-5">
          <h2 className="text-sm font-bold text-slate-800">Layar Tunggu (Preloader) &amp; Waktu Pergantian Hero</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Atur durasi tampilan layar loading berlogo saat pengunjung pertama membuka portal (1000 ms = 1 detik). Logo default memakai /logo.png atau Logo Utama di Tab Identitas.
          </p>
        </div>

        <div className="p-8 space-y-6">
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={settings.preloader_enabled !== 'false'}
              onChange={(e) => onChangeField('preloader_enabled', e.target.checked ? 'true' : 'false')}
              className="rounded border-slate-300 text-primary focus:ring-primary w-4 h-4"
            />
            <span className="text-sm font-semibold text-slate-700">
              Aktifkan Layar Preloader Berlogo Saat Membuka Website
            </span>
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                Waktu Tunggu Minimum (ms)
              </label>
              <input
                type="number"
                min={0}
                max={15000}
                step={100}
                value={settings.preloader_min_ms ?? '400'}
                onChange={(e) => onChangeField('preloader_min_ms', e.target.value)}
                className="w-full border border-slate-200 bg-slate-50/50 rounded-lg px-4 py-2.5 text-sm font-semibold tabular-nums"
              />
              <p className="text-[11px] text-slate-400">Default: 400 ms (0,4 detik). Isi 1500–2000 jika ingin lebih lama.</p>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                Batas Maksimal Tunggu (ms)
              </label>
              <input
                type="number"
                min={500}
                max={30000}
                step={100}
                value={settings.preloader_max_ms ?? '3200'}
                onChange={(e) => onChangeField('preloader_max_ms', e.target.value)}
                className="w-full border border-slate-200 bg-slate-50/50 rounded-lg px-4 py-2.5 text-sm font-semibold tabular-nums"
              />
              <p className="text-[11px] text-slate-400">Default: 3200 ms. Layar otomatis terbuka walau aset belum selesai.</p>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                Interval Slider Hero (ms)
              </label>
              <input
                type="number"
                min={1500}
                max={60000}
                step={500}
                value={settings.hero_slide_interval_ms ?? '5000'}
                onChange={(e) => onChangeField('hero_slide_interval_ms', e.target.value)}
                className="w-full border border-slate-200 bg-slate-50/50 rounded-lg px-4 py-2.5 text-sm font-semibold tabular-nums"
              />
              <p className="text-[11px] text-slate-400">Default: 5000 ms (5 detik per slide banner).</p>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Teks Status Preloader</label>
            <input
              type="text"
              value={settings.preloader_text ?? 'Menyiapkan Portal...'}
              onChange={(e) => onChangeField('preloader_text', e.target.value)}
              placeholder="Menyiapkan Portal..."
              className="w-full border border-slate-200 bg-slate-50/50 rounded-lg px-4 py-2.5 text-sm"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
