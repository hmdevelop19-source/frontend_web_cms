import type { Settings } from '../types';

// Nilai bawaan seeder dianggap "belum diatur" agar desain asli tetap dipakai.
const SEEDED_COLORS = ['#0b5c3b', '#f4c41b'];

const pickColor = (value?: string | null) =>
  value && /^#[0-9a-f]{6}$/i.test(value) && !SEEDED_COLORS.includes(value.toLowerCase()) ? value : null;

const mix = (color: string, percent: number, other: string) => `color-mix(in srgb, ${color} ${percent}%, ${other})`;

/** Menerapkan warna dari Pengaturan Umum ke token desain di index.css. */
export function applyTheme(settings?: Partial<Settings> | null) {
  const primary = pickColor(settings?.primary_color);
  const secondary = pickColor(settings?.secondary_color);

  const tokens: Record<string, string | null> = {
    '--color-primary': primary,
    '--color-on-primary-tint': primary,
    '--color-primary-hover': primary && mix(primary, 75, 'black'),
    '--color-primary-dark': primary && mix(primary, 85, 'black'),
    '--color-primary-deep': primary && mix(primary, 72, 'black'),
    '--color-primary-night': primary && mix(primary, 55, 'black'),
    '--color-primary-ink': primary && mix(primary, 38, 'black'),
    '--color-primary-light': primary && mix(primary, 80, 'white'),
    '--color-primary-tint': primary && mix(primary, 5, 'white'),
    '--color-primary-border': primary && mix(primary, 16, 'white'),
    '--color-champagne-gold': secondary,
    '--color-secondary': secondary,
    '--color-accent': secondary,
  };

  for (const [name, value] of Object.entries(tokens)) {
    if (value) document.documentElement.style.setProperty(name, value);
    else document.documentElement.style.removeProperty(name);
  }
}
