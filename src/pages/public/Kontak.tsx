import { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  Globe,
  Loader2,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Send,
} from 'lucide-react';
import api from '../../lib/api';
import { useSeoMeta } from '../../hooks/useSeoMeta';
import { useSettingsStore } from '../../store/settingsStore';
import EditorialPageHeader from '../../components/ui/EditorialPageHeader';
import { BentoReveal, BentoSpotlightCard } from '../../components/motion/ScrollEffects';

const SEEDED_PLACEHOLDER_EMAILS = ['info@pesantren.ac.id', 'info@lembaga.ac.id'];
const SEEDED_PLACEHOLDER_PHONES = ['+62 812 3456 789', '0812-3456-7890', '081234567890'];
const SEEDED_PLACEHOLDER_ADDRESSES = [
  'Jl. Pendidikan No. 123, Pamekasan, Jawa Timur',
  'Jl. PP. Miftahul Ulum Bettet Pamekasan, Jawa Timur',
];

export default function Kontak() {
  const { settings, fetchSettings, isLoading: settingsLoading } = useSettingsStore();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [form, setForm] = useState({ name: '', email: '', subject: 'Informasi Pendaftaran', message: '' });
  const siteName = settings?.site_name || 'PP. Miftahul Ulum Panyeppen';

  useSeoMeta({
    title: `Hubungi Kami — ${siteName}`,
    description: `Punya pertanyaan atau ingin konsultasi pendaftaran? Hubungi tim ${siteName} secara langsung.`,
    type: 'website',
    siteName,
    keywords: `kontak pesantren, hubungi kami, pendaftaran, ${siteName}`,
  });

  useEffect(() => {
    if (!settings) {
      fetchSettings();
    }
    window.scrollTo(0, 0);
  }, [settings, fetchSettings]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg(null);
    try {
      await api.post('/public/contact', form);
      setIsSuccess(true);
      setForm({ name: '', email: '', subject: 'Informasi Pendaftaran', message: '' });
    } catch (err: unknown) {
      const responseErr = err as { response?: { data?: { errors?: Record<string, string[]> } } };
      const errors = responseErr?.response?.data?.errors;
      if (errors) {
        const firstError = Object.values(errors).flat()[0];
        setErrorMsg(firstError || 'Gagal mengirim pesan.');
      } else {
        setErrorMsg('Gagal mengirim pesan. Silakan coba lagi.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const contactAddress =
    settings?.site_address && !SEEDED_PLACEHOLDER_ADDRESSES.includes(settings.site_address)
      ? settings.site_address
      : 'Jl. Raya Palengaan KM. 11';
  const contactPhone =
    settings?.contact_phone && !SEEDED_PLACEHOLDER_PHONES.includes(settings.contact_phone)
      ? settings.contact_phone
      : '+6281232060353';
  const contactEmail =
    settings?.contact_email && !SEEDED_PLACEHOLDER_EMAILS.includes(settings.contact_email)
      ? settings.contact_email
      : 'mediapanyeppen@gmail.com';

  return (
    <div className="bg-surface-canvas min-h-screen pb-section">
      <EditorialPageHeader
        eyebrow="Hubungi Kami"
        title="Silaturahmi & Layanan Informasi"
        subtitle="Punya pertanyaan mengenai pendaftaran santri baru atau layanan pesantren? Tim kami siap melayani Anda."
        breadcrumbs={[{ label: 'Kontak' }]}
      />

      <section className="max-w-[1200px] mx-auto px-md sm:px-xl pt-2xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-xl items-start">
          {/* Left Column: Contact Info */}
          <div className="lg:col-span-5 lg:sticky lg:top-24 flex flex-col gap-md">
            <BentoReveal>
              <div className="flex flex-col gap-xs mb-sm">
                <h2 className="font-headline text-[24px] leading-[30px] tracking-[-0.02em] font-semibold text-on-surface">
                  Informasi Resmi
                </h2>
                <span className="font-label text-[12px] text-on-surface-muted">Sekretariat Pusat Pesantren</span>
              </div>
            </BentoReveal>

            <BentoReveal delay={60}>
              <BentoSpotlightCard className="rounded-xl bg-surface border border-outline-subtle p-lg shadow-[0_8px_24px_-12px_rgba(29,29,31,0.05)] flex items-center gap-md">
                <div className="w-10 h-10 rounded-full bg-primary-tint border border-primary-border flex items-center justify-center text-primary shrink-0">
                  <MapPin className="w-4 h-4" strokeWidth={1.5} />
                </div>
                <div>
                  <span className="font-label text-[12px] text-on-surface-muted block">Alamat Pusat</span>
                  <span className="font-title text-[15px] font-semibold text-on-surface">{contactAddress}</span>
                </div>
              </BentoSpotlightCard>
            </BentoReveal>

            <BentoReveal delay={110}>
              <BentoSpotlightCard className="rounded-xl bg-surface border border-outline-subtle p-lg shadow-[0_8px_24px_-12px_rgba(29,29,31,0.05)] flex items-center gap-md">
                <div className="w-10 h-10 rounded-full bg-primary-tint border border-primary-border flex items-center justify-center text-primary shrink-0">
                  <Phone className="w-4 h-4" strokeWidth={1.5} />
                </div>
                <div>
                  <span className="font-label text-[12px] text-on-surface-muted block">Telepon / WhatsApp</span>
                  <span className="font-title text-[15px] font-semibold text-on-surface tabular-nums">
                    {contactPhone}
                  </span>
                </div>
              </BentoSpotlightCard>
            </BentoReveal>

            <BentoReveal delay={160}>
              <BentoSpotlightCard className="rounded-xl bg-surface border border-outline-subtle p-lg shadow-[0_8px_24px_-12px_rgba(29,29,31,0.05)] flex items-center gap-md">
                <div className="w-10 h-10 rounded-full bg-primary-tint border border-primary-border flex items-center justify-center text-primary shrink-0">
                  <Mail className="w-4 h-4" strokeWidth={1.5} />
                </div>
                <div className="min-w-0">
                  <span className="font-label text-[12px] text-on-surface-muted block">Email Resmi</span>
                  <span className="font-title text-[15px] font-semibold text-on-surface truncate block">
                    {contactEmail}
                  </span>
                </div>
              </BentoSpotlightCard>
            </BentoReveal>

            {(settings?.instagram_url || settings?.facebook_url || settings?.youtube_url || settings?.twitter_url) && (
              <BentoReveal delay={200} className="pt-sm flex items-center gap-sm">
                {settings?.facebook_url && (
                  <a
                    href={settings.facebook_url}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Website"
                    className="w-9 h-9 rounded-full bg-surface border border-outline-subtle flex items-center justify-center text-on-surface-muted hover:text-primary transition-colors"
                  >
                    <Globe className="w-4 h-4" strokeWidth={1.5} />
                  </a>
                )}
                {settings?.twitter_url && (
                  <a
                    href={settings.twitter_url}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Telegram"
                    className="w-9 h-9 rounded-full bg-surface border border-outline-subtle flex items-center justify-center text-on-surface-muted hover:text-primary transition-colors"
                  >
                    <Send className="w-4 h-4" strokeWidth={1.5} />
                  </a>
                )}
              </BentoReveal>
            )}
          </div>

          {/* Right Column: Contact Form */}
          <div className="lg:col-span-7">
            <BentoReveal delay={80}>
              <div className="rounded-2xl bg-surface border border-outline-subtle p-lg sm:p-2xl shadow-[0_12px_40px_-12px_rgba(29,29,31,0.06)]">
                <div className="mb-xl">
                  <span className="inline-flex items-center gap-xs font-label text-[12px] font-medium text-primary mb-xs">
                    <MessageSquare className="w-3.5 h-3.5 text-champagne-gold" strokeWidth={1.5} />
                    <span>Pesan Langsung</span>
                  </span>
                  <h2 className="font-headline text-[24px] sm:text-[28px] leading-[34px] tracking-[-0.02em] font-semibold text-on-surface">
                    Kirim Pesan Cepat
                  </h2>
                  <p className="font-body text-[14px] text-on-surface-muted mt-xs">
                    Pertanyaan Anda akan direspons oleh tim sekretariat maksimal dalam 24 jam kerja.
                  </p>
                </div>

                {settingsLoading ? (
                  <div className="py-2xl flex items-center justify-center">
                    <Loader2 className="w-7 h-7 animate-spin text-primary" />
                  </div>
                ) : isSuccess ? (
                  <div className="py-2xl flex flex-col items-center text-center gap-md">
                    <div className="w-16 h-16 rounded-full bg-primary-tint border border-primary-border flex items-center justify-center text-primary">
                      <CheckCircle2 className="w-8 h-8" strokeWidth={1.5} />
                    </div>
                    <h3 className="font-headline text-[22px] font-semibold text-on-surface">Pesan Terkirim</h3>
                    <p className="font-body text-[14px] text-on-surface-muted max-w-sm">
                      Jazakumullah khairan. Pesan Anda telah masuk dan akan segera ditindaklanjuti oleh admin.
                    </p>
                    <button
                      type="button"
                      onClick={() => setIsSuccess(false)}
                      className="rounded-full bg-surface-subtle border border-outline px-lg py-2 font-label text-[13px] font-medium text-on-surface hover:bg-primary-tint hover:text-primary transition-colors"
                    >
                      Kirim Pesan Lainnya
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-lg">
                    {errorMsg && (
                      <div className="flex items-center gap-sm rounded-xl bg-error/5 border border-error/20 text-error px-md py-sm font-body text-[13px]">
                        <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={1.5} />
                        <span>{errorMsg}</span>
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-md">
                      <div className="flex flex-col gap-xs">
                        <label htmlFor="contact-name" className="font-label text-[12px] font-medium text-on-surface">
                          Nama Lengkap
                        </label>
                        <input
                          id="contact-name"
                          required
                          type="text"
                          name="name"
                          value={form.name}
                          onChange={handleChange}
                          placeholder="Contoh: Ahmad Fauzi"
                          className="w-full rounded-xl bg-surface-canvas border border-outline px-md py-3 text-[14px] text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/15 transition-colors"
                        />
                      </div>

                      <div className="flex flex-col gap-xs">
                        <label htmlFor="contact-email" className="font-label text-[12px] font-medium text-on-surface">
                          Email Aktif
                        </label>
                        <input
                          id="contact-email"
                          required
                          type="email"
                          name="email"
                          value={form.email}
                          onChange={handleChange}
                          placeholder="nama@email.com"
                          className="w-full rounded-xl bg-surface-canvas border border-outline px-md py-3 text-[14px] text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/15 transition-colors"
                        />
                      </div>
                    </div>

                    <div className="flex flex-col gap-xs">
                      <label htmlFor="contact-subject" className="font-label text-[12px] font-medium text-on-surface">
                        Perihal Pesan
                      </label>
                      <select
                        id="contact-subject"
                        name="subject"
                        value={form.subject}
                        onChange={handleChange}
                        className="w-full rounded-xl bg-surface-canvas border border-outline px-md py-3 text-[14px] text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/15 transition-colors"
                      >
                        <option>Informasi Pendaftaran</option>
                        <option>Kemitraan &amp; Donasi</option>
                        <option>Keluhan &amp; Saran</option>
                        <option>Kerja Sama Media</option>
                      </select>
                    </div>

                    <div className="flex flex-col gap-xs">
                      <label htmlFor="contact-message" className="font-label text-[12px] font-medium text-on-surface">
                        Isi Pesan / Pertanyaan
                      </label>
                      <textarea
                        id="contact-message"
                        required
                        name="message"
                        value={form.message}
                        onChange={handleChange}
                        rows={5}
                        placeholder="Tuliskan pesan Anda secara lengkap di sini..."
                        className="w-full rounded-xl bg-surface-canvas border border-outline px-md py-3 text-[14px] text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/15 transition-colors resize-none"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-xs rounded-full bg-primary text-on-primary px-xl py-3 font-label text-[14px] font-medium hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 transition-all disabled:opacity-50 active:scale-[0.98]"
                    >
                      {isSubmitting ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <>
                          <span>Kirim Pesan Sekarang</span>
                          <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
                        </>
                      )}
                    </button>
                  </form>
                )}
              </div>
            </BentoReveal>
          </div>
        </div>

        {/* Map Card */}
        <BentoReveal delay={120} className="mt-2xl">
          <div className="rounded-2xl overflow-hidden border border-outline-subtle bg-surface shadow-[0_12px_40px_-12px_rgba(29,29,31,0.06)]">
            {settings?.site_google_maps ? (
              <div
                className="w-full h-[300px] sm:h-[380px] [&>iframe]:w-full [&>iframe]:h-full [&>iframe]:border-0"
                dangerouslySetInnerHTML={{ __html: settings.site_google_maps }}
              />
            ) : (
              <img
                src="/panyeppen-map.png"
                alt="Peta lokasi Pondok Pesantren Miftahul Ulum Panyeppen"
                loading="lazy"
                className="w-full h-[280px] sm:h-[380px] object-cover block"
              />
            )}
            <div className="p-lg bg-surface/90 backdrop-blur-xl border-t border-outline-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-md">
              <div>
                <h3 className="font-title text-[16px] font-semibold text-on-surface">
                  Pon Pes Miftahul Ulum Panyeppen
                </h3>
                <p className="font-body text-[13px] text-on-surface-muted">
                  Palengaan, Potoan Laok, Pamekasan, Jawa Timur 69362
                </p>
              </div>
              <a
                href={`https://maps.google.com/?q=${encodeURIComponent(
                  'Pondok Pesantren Miftahul Ulum Panyeppen Palengaan Pamekasan'
                )}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-xs rounded-full bg-surface-subtle border border-outline text-on-surface px-md py-xs font-label text-[13px] font-medium hover:bg-primary-tint hover:border-primary-border hover:text-primary w-fit transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>Buka di Maps</span>
              </a>
            </div>
          </div>
        </BentoReveal>
      </section>
    </div>
  );
}
