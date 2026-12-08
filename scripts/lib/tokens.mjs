// Tokeny marki — JEDYNE źródło kolorów i fontów strony.
// Plik źródłowy: 01_identyfikacja/tokens/design-tokens.json w repozytorium marki (BRAND_DIR, util.mjs).
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { BRAND_DIR } from './util.mjs';

export const TOKENS_FILE = path.join(BRAND_DIR, '01_identyfikacja/tokens/design-tokens.json');
const raw = JSON.parse(readFileSync(TOKENS_FILE, 'utf8'));

/** Wartość tokenu po ścieżce, z rozwinięciem referencji {color.brand.navy} */
export function token(p) {
  const node = p.split('.').reduce((o, k) => o?.[k], raw);
  if (!node || node.value === undefined) throw new Error(`Brak tokenu: ${p}`);
  return String(node.value).replace(/\{([^}]+)\}/g, (_, ref) => token(ref));
}

// Nazwy klas Tailwind używane na stronie → tokeny
export const COLOR_MAP = {
  navy: 'color.brand.navy',
  'navy-deep': 'color.brand.navy-deep',
  brand: 'color.brand.sky',
  teak: 'color.brand.teak',
  white: 'color.neutral.white',
  paper: 'color.neutral.paper',
  muted: 'color.neutral.muted',
  subtle: 'color.neutral.subtle',
  line: 'color.neutral.line',
  'line-strong': 'color.neutral.line-strong',
  error: 'color.status.error',
  'error-bg': 'color.status.error-bg',
  success: 'color.status.success',
  'success-bg': 'color.status.success-bg',
  warning: 'color.status.warning',
  'warning-bg': 'color.status.warning-bg',
};

/** Kolory jako obiekt { navy: '#0F3452', … } — do skryptów (OG, favicon, manifest) */
export const colors = Object.fromEntries(Object.entries(COLOR_MAP).map(([k, p]) => [k, token(p)]));

export const fontSans = token('font.family.sans');
export const easeOutSoft = token('motion.ease-out-soft');

/** Promienie zaokrągleń { sm: '8px', … } */
export const radius = Object.fromEntries(Object.keys(raw.radius).map((k) => [k, token(`radius.${k}`)]));

/** Role typograficzne → klasy text-nav, text-lead, text-headline, text-title, text-step, text-display.
 *  Skala Tailwinda (text-sm…text-4xl) zostaje bez zmian, dokładamy tylko nazwane role z tokenów. */
export const TYPE_ROLES = ['display', 'nav', 'lead', 'headline', 'title', 'step', 'step-sm'];
export const fontSizes = Object.fromEntries(TYPE_ROLES.map((k) => [k, token(`font.size.${k}`)]));
export const tracking = Object.fromEntries(Object.keys(raw.font.tracking).map((k) => [k, token(`font.tracking.${k}`)]));
export const leading = Object.fromEntries(Object.keys(raw.font.leading).map((k) => [k, token(`font.leading.${k}`)]));

/** Blok @theme Tailwinda z tokenów — używany przez theme.mjs (strona) i export-fabostore.mjs (fabostore) */
export function themeCss(header) {
  return [
    `/* ${header} */`,
    '@theme {',
    '  --color-*: initial;',
    ...Object.entries(colors).map(([k, v]) => `  --color-${k}: ${v};`),
    '  --radius-*: initial;',
    ...Object.entries(radius).filter(([k]) => k !== 'full').map(([k, v]) => `  --radius-${k}: ${v};`),
    `  --font-sans: ${fontSans};`,
    ...Object.entries(fontSizes).map(([k, v]) => `  --text-${k}: ${v};`),
    ...Object.entries(tracking).map(([k, v]) => `  --tracking-${k}: ${v};`),
    ...Object.entries(leading).map(([k, v]) => `  --leading-${k}: ${v};`),
    `  --ease-out-soft: ${easeOutSoft};`,
    '}',
    '',
  ].join('\n');
}
